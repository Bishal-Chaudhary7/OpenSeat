import { Router } from 'express';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import User from '../models/User.js';
import { protect, optionalAuth, requireRole } from '../middleware/auth.js';
import { enrichJobs, escapeRegex } from '../utils/jobs.js';
import { categoryFilter } from '../utils/categories.js';
import { scoreSimilarity } from '../utils/recommend.js';

const router = Router();

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
const JOB_LEVELS = ['Entry level', 'Mid level', 'Senior', 'Lead'];
const JOB_STATUSES = ['open', 'closed'];

const toArray = (value) => {
  const raw = Array.isArray(value) ? value : String(value || '').split(/[\n,]/);
  return [...new Set(raw.map((item) => String(item).trim()).filter(Boolean))].slice(0, 40);
};

const toNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : fallback;
};

function buildJobPayload(body) {
  const payload = {};

  if (body.title !== undefined) payload.title = String(body.title).trim().slice(0, 140);
  if (body.location !== undefined) payload.location = String(body.location).trim().slice(0, 120);
  if (body.description !== undefined) payload.description = String(body.description).trim().slice(0, 12000);
  if (body.remote !== undefined) payload.remote = body.remote === true || body.remote === 'true';
  if (body.type !== undefined && JOB_TYPES.includes(body.type)) payload.type = body.type;
  if (body.level !== undefined && JOB_LEVELS.includes(body.level)) payload.level = body.level;
  if (body.status !== undefined && JOB_STATUSES.includes(body.status)) payload.status = body.status;
  if (body.minExperience !== undefined) payload.minExperience = Math.min(40, toNumber(body.minExperience));
  if (body.salaryMin !== undefined) payload.salaryMin = toNumber(body.salaryMin);
  if (body.salaryMax !== undefined) payload.salaryMax = toNumber(body.salaryMax);
  if (body.currency !== undefined) payload.currency = String(body.currency).toUpperCase().slice(0, 6);
  if (body.skills !== undefined) payload.skills = toArray(body.skills);
  if (body.responsibilities !== undefined) payload.responsibilities = toArray(body.responsibilities);
  if (body.requirements !== undefined) payload.requirements = toArray(body.requirements);
  if (body.featured !== undefined) payload.featured = Boolean(body.featured);

  if (payload.minExperience === undefined) payload.minExperience = 0;
  if (payload.currency === undefined) payload.currency = 'USD';

  if (payload.salaryMin && payload.salaryMax && payload.salaryMax < payload.salaryMin) {
    [payload.salaryMin, payload.salaryMax] = [payload.salaryMax, payload.salaryMin];
  }

  return payload;
}

/** GET /api/jobs — public, filterable job board */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      search = '',
      location = '',
      type = '',
      level = '',
      remote = '',
      minSalary = '',
      category = '',
      sort = 'newest',
      page = '1',
      limit = '9',
    } = req.query;

    const query = { status: 'open' };
    const and = [];

    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      and.push({ $or: [{ title: regex }, { company: regex }, { skills: regex }, { description: regex }] });
    }

    if (String(location).trim()) {
      query.location = new RegExp(escapeRegex(String(location).trim()), 'i');
    }

    if (type) query.type = { $in: String(type).split(',').filter((item) => JOB_TYPES.includes(item)) };
    if (level) query.level = { $in: String(level).split(',').filter((item) => JOB_LEVELS.includes(item)) };
    if (remote === 'true' || remote === '1') query.remote = true;
    if (minSalary) query.salaryMax = { $gte: toNumber(minSalary) };

    if (category) {
      const filter = categoryFilter(String(category));
      if (filter) and.push(filter);
    }

    if (and.length) query.$and = and;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(24, Math.max(1, Number(limit) || 9));

    const sortOptions =
      sort === 'oldest'
        ? { createdAt: 1 }
        : sort === 'salary'
          ? { salaryMax: -1, createdAt: -1 }
          : { featured: -1, createdAt: -1 };

    const [total, jobs] = await Promise.all([
      Job.countDocuments(query),
      Job.find(query)
        .sort(sortOptions)
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),
    ]);

    const enriched = await enrichJobs(jobs, req.user);

    res.json({
      jobs: enriched,
      total,
      page: pageNumber,
      pages: Math.max(1, Math.ceil(total / pageSize)),
      pageSize,
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/jobs/mine — jobs owned by the signed-in employer */
router.get('/mine', protect, requireRole('employer'), async (req, res, next) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

/** GET /api/jobs/saved — the signed-in seeker's saved jobs */
router.get('/saved', protect, requireRole('seeker'), async (req, res, next) => {
  try {
    const savedIds = req.user.savedJobs || [];
    const jobs = await Job.find({ _id: { $in: savedIds } }).sort({ createdAt: -1 });
    const enriched = await enrichJobs(jobs, req.user);
    res.json({ jobs: enriched });
  } catch (err) {
    next(err);
  }
});

/** GET /api/jobs/:id — full job detail + similar roles */
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'employer',
      'name email headline location website companyName companyWebsite companySize companyIndustry companyAbout'
    );
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    const [applicantsCount, candidates] = await Promise.all([
      Application.countDocuments({ job: job._id }),
      Job.find({ _id: { $ne: job._id }, status: 'open' }).limit(120),
    ]);

    const similar = candidates
      .map((candidate) => ({ candidate, score: scoreSimilarity(job, candidate) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.candidate);

    const enriched = await enrichJobs([job, ...similar], req.user);

    return res.json({
      job: { ...enriched[0], applicantsCount },
      similar: enriched.slice(1),
    });
  } catch (err) {
    return next(err);
  }
});

/** POST /api/jobs — create a job (employer) */
router.post('/', protect, requireRole('employer'), async (req, res, next) => {
  try {
    const payload = buildJobPayload(req.body);
    if (!payload.title || !payload.description || !payload.location) {
      return res.status(400).json({ message: 'Title, description and location are required.' });
    }

    const job = await Job.create({
      ...payload,
      employer: req.user._id,
      company: req.user.companyName || req.user.name,
    });

    return res.status(201).json({ job });
  } catch (err) {
    return next(err);
  }
});

/** PATCH /api/jobs/:id — edit or close a job (owner only) */
router.patch('/:id', protect, requireRole('employer'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    if (String(job.employer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only edit your own job posts.' });
    }

    const payload = buildJobPayload(req.body);
    if (payload.title !== undefined && !payload.title) {
      return res.status(400).json({ message: 'Title cannot be empty.' });
    }
    if (payload.description !== undefined && !payload.description) {
      return res.status(400).json({ message: 'Description cannot be empty.' });
    }
    if (payload.location !== undefined && !payload.location) {
      return res.status(400).json({ message: 'Location cannot be empty.' });
    }

    Object.assign(job, payload);
    job.company = req.user.companyName || req.user.name;
    await job.save();

    return res.json({ job });
  } catch (err) {
    return next(err);
  }
});

/** DELETE /api/jobs/:id — delete a job and its applications (owner only) */
router.delete('/:id', protect, requireRole('employer'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    if (String(job.employer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own job posts.' });
    }

    await Promise.all([
      Job.deleteOne({ _id: job._id }),
      Application.deleteMany({ job: job._id }),
      User.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } }),
    ]);

    return res.json({ message: 'Job deleted.' });
  } catch (err) {
    return next(err);
  }
});

/** POST /api/jobs/:id/save — toggle saved (seeker) */
router.post('/:id/save', protect, requireRole('seeker'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    const savedIds = new Set((req.user.savedJobs || []).map(String));
    const isSaved = savedIds.has(String(job._id));

    if (isSaved) {
      req.user.savedJobs.pull(job._id);
    } else {
      req.user.savedJobs.push(job._id);
    }
    await req.user.save();

    return res.json({ saved: !isSaved });
  } catch (err) {
    return next(err);
  }
});

/** POST /api/jobs/:id/apply — apply with a cover letter (seeker) */
router.post('/:id/apply', protect, requireRole('seeker'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    if (job.status !== 'open') {
      return res.status(400).json({ message: 'This role is no longer accepting applications.' });
    }
    if (String(job.employer) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot apply to your own job.' });
    }

    const existing = await Application.findOne({ job: job._id, applicant: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied to this role.' });
    }

    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      employer: job.employer,
      coverLetter: String(req.body.coverLetter || '').trim().slice(0, 5000),
      resumeUrl: String(req.body.resumeUrl || req.user.resumeUrl || '').trim().slice(0, 500),
    });

    return res.status(201).json({ application, message: 'Application sent.' });
  } catch (err) {
    return next(err);
  }
});

/** GET /api/jobs/:id/applicants — candidate list for a job (owner only) */
router.get('/:id/applicants', protect, requireRole('employer'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    if (String(job.employer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only view applicants for your own jobs.' });
    }

    const applications = await Application.find({ job: job._id })
      .populate('applicant', 'name email headline location skills experienceYears resumeUrl website')
      .sort({ createdAt: -1 });

    return res.json({ job, applications });
  } catch (err) {
    return next(err);
  }
});

export default router;
