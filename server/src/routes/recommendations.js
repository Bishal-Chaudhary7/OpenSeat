import { Router } from 'express';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { optionalAuth } from '../middleware/auth.js';
import { enrichJobs } from '../utils/jobs.js';
import { recommendJobs } from '../utils/recommend.js';

const router = Router();

/** GET /api/recommendations — personalized for seekers, popular for everyone else */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 6));
    const user = req.user;

    if (!user || user.role !== 'seeker') {
      const jobs = await Job.find({ status: 'open' }).sort({ createdAt: -1 }).limit(80);
      const counts = await Application.aggregate([
        { $match: { job: { $in: jobs.map((job) => job._id) } } },
        { $group: { _id: '$job', count: { $sum: 1 } } },
      ]);
      const countMap = new Map(counts.map((item) => [String(item._id), item.count]));

      const popular = [...jobs]
        .sort((a, b) => {
          const scoreA = (countMap.get(String(a._id)) || 0) * 10 + (a.featured ? 3 : 0);
          const scoreB = (countMap.get(String(b._id)) || 0) * 10 + (b.featured ? 3 : 0);
          if (scoreA !== scoreB) return scoreB - scoreA;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        })
        .slice(0, limit);

      const enriched = await enrichJobs(popular, user);
      return res.json({
        jobs: enriched,
        personalized: false,
        title: 'Popular right now',
        note: 'Sign in as a job seeker to get roles picked for your skills.',
      });
    }

    const [jobs, applications] = await Promise.all([
      Job.find({ status: 'open' }),
      Application.find({ applicant: user._id }).select('job'),
    ]);

    const appliedIds = applications.map((app) => app.job);
    const picked = recommendJobs(user, jobs, { limit, excludeIds: appliedIds });
    const enriched = await enrichJobs(
      picked.map((item) => item.job),
      user
    );

    const personalized = Boolean((user.skills || []).length || user.headline || user.bio);

    return res.json({
      jobs: enriched,
      personalized,
      title: personalized ? 'Picked for you' : 'Roles to get you started',
      note: personalized
        ? 'Ranked by your skills, experience and location.'
        : 'Add skills to your profile to sharpen these recommendations.',
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
