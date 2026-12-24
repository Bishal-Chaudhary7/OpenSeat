import { Router } from 'express';
import User from '../models/User.js';
import Job from '../models/Job.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { enrichJobs } from '../utils/jobs.js';

const router = Router();

const PROFILE_FIELDS = [
  'name',
  'headline',
  'bio',
  'location',
  'phone',
  'website',
  'skills',
  'experienceYears',
  'resumeUrl',
  'companyName',
  'companyWebsite',
  'companySize',
  'companyIndustry',
  'companyAbout',
];

function cleanString(value, max = 3000) {
  return String(value).trim().slice(0, max);
}

function cleanSkills(value) {
  const raw = Array.isArray(value) ? value : String(value || '').split(',');
  const seen = new Set();
  const skills = [];
  for (const item of raw) {
    const skill = cleanString(item, 40).replace(/\s+/g, ' ');
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    skills.push(skill);
    if (skills.length >= 30) break;
  }
  return skills;
}

router.get('/me', protect, (req, res) => {
  res.json({ user: req.user });
});

router.patch('/me', protect, async (req, res, next) => {
  try {
    const updates = {};

    for (const field of PROFILE_FIELDS) {
      if (req.body[field] === undefined) continue;

      if (field === 'skills') {
        updates.skills = cleanSkills(req.body.skills);
      } else if (field === 'experienceYears') {
        const years = Number(req.body.experienceYears);
        updates.experienceYears = Number.isFinite(years) ? Math.min(60, Math.max(0, Math.round(years))) : 0;
      } else if (field === 'name') {
        const name = cleanString(req.body.name, 80);
        if (!name) return res.status(400).json({ message: 'Name cannot be empty.' });
        updates.name = name;
      } else if (field === 'headline') {
        updates.headline = cleanString(req.body.headline, 140);
      } else if (field === 'bio') {
        updates.bio = cleanString(req.body.bio, 2000);
      } else if (field === 'companyAbout') {
        updates.companyAbout = cleanString(req.body.companyAbout, 3000);
      } else {
        updates[field] = cleanString(req.body[field], field === 'resumeUrl' ? 500 : 200);
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/public', optionalAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name role headline bio location website companyName companyWebsite companySize companyIndustry companyAbout createdAt'
    );
    if (!user) return res.status(404).json({ message: 'Profile not found.' });

    let jobs = [];
    if (user.role === 'employer') {
      jobs = await Job.find({ employer: user._id, status: 'open' }).sort({ createdAt: -1 });
    }

    const enriched = await enrichJobs(jobs, req.user);
    return res.json({ company: user, jobs: enriched });
  } catch (err) {
    return next(err);
  }
});

export default router;
