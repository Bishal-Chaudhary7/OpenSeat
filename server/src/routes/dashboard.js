import { Router } from 'express';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { protect, requireRole } from '../middleware/auth.js';
import { enrichJobs } from '../utils/jobs.js';
import { recommendJobs } from '../utils/recommend.js';

const router = Router();

function profileCompleteness(user) {
  const checks = [
    { key: 'headline', label: 'Add a short headline', weight: 15, done: Boolean(user.headline) },
    { key: 'bio', label: 'Write a short bio', weight: 15, done: Boolean(user.bio) },
    { key: 'location', label: 'Add your location', weight: 10, done: Boolean(user.location) },
    { key: 'skills', label: 'Add at least 3 skills', weight: 25, done: (user.skills || []).length >= 3 },
    { key: 'resumeUrl', label: 'Link your resume', weight: 15, done: Boolean(user.resumeUrl) },
    { key: 'website', label: 'Add a portfolio or website', weight: 10, done: Boolean(user.website) },
    { key: 'phone', label: 'Add a phone number', weight: 10, done: Boolean(user.phone) },
  ];

  const percent = checks.reduce((total, check) => total + (check.done ? check.weight : 0), 0);
  return {
    percent,
    missing: checks.filter((check) => !check.done).map((check) => check.label),
  };
}

/** GET /api/dashboard/seeker */
router.get('/seeker', protect, requireRole('seeker'), async (req, res, next) => {
  try {
    const user = req.user;
    const [applications, jobs] = await Promise.all([
      Application.find({ applicant: user._id })
        .populate('job', 'title company location type remote salaryMin salaryMax currency status createdAt')
        .populate('employer', 'name companyName')
        .sort({ createdAt: -1 }),
      Job.find({ status: 'open' }),
    ]);

    const byStatus = (status) => applications.filter((app) => app.status === status).length;
    const active = applications.filter((app) =>
      ['pending', 'reviewing', 'shortlisted'].includes(app.status)
    ).length;

    const appliedIds = applications.map((app) => app.job?._id).filter(Boolean);
    const picked = recommendJobs(user, jobs, { limit: 3, excludeIds: appliedIds });
    const recommendations = await enrichJobs(
      picked.map((item) => item.job),
      user
    );

    res.json({
      stats: {
        applications: applications.length,
        active,
        shortlisted: byStatus('shortlisted'),
        offers: byStatus('hired'),
        saved: (user.savedJobs || []).length,
        profilePercent: profileCompleteness(user).percent,
      },
      profile: profileCompleteness(user),
      recentApplications: applications.slice(0, 4),
      recommendations,
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/dashboard/employer */
router.get('/employer', protect, requireRole('employer'), async (req, res, next) => {
  try {
    const [jobs, applications] = await Promise.all([
      Job.find({ employer: req.user._id }).sort({ createdAt: -1 }),
      Application.find({ employer: req.user._id })
        .populate('applicant', 'name email headline location skills experienceYears resumeUrl')
        .populate('job', 'title company status')
        .sort({ createdAt: -1 }),
    ]);

    const totalsByJob = new Map();
    const pendingByJob = new Map();
    for (const app of applications) {
      const jobId = String(app.job?._id || app.job);
      totalsByJob.set(jobId, (totalsByJob.get(jobId) || 0) + 1);
      if (app.status === 'pending') pendingByJob.set(jobId, (pendingByJob.get(jobId) || 0) + 1);
    }

    const shapedJobs = jobs.map((job) => ({
      ...job.toObject(),
      applicantsCount: totalsByJob.get(String(job._id)) || 0,
      pendingCount: pendingByJob.get(String(job._id)) || 0,
    }));

    const countStatus = (status) => applications.filter((app) => app.status === status).length;

    res.json({
      stats: {
        jobs: jobs.length,
        activeJobs: jobs.filter((job) => job.status === 'open').length,
        applicants: applications.length,
        pending: countStatus('pending'),
        shortlisted: countStatus('shortlisted'),
        hired: countStatus('hired'),
      },
      jobs: shapedJobs,
      recentApplications: applications.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
