import { Router } from 'express';
import Job from '../models/Job.js';
import User from '../models/User.js';
import Application from '../models/Application.js';
import { CATEGORIES } from '../utils/categories.js';

const router = Router();

/** GET /api/meta/stats — public numbers used on the landing page */
router.get('/stats', async (req, res, next) => {
  try {
    const [openJobs, employers, seekers, applications] = await Promise.all([
      Job.countDocuments({ status: 'open' }),
      Job.distinct('employer', { status: 'open' }),
      User.countDocuments({ role: 'seeker' }),
      Application.countDocuments(),
    ]);

    res.json({
      openJobs,
      companies: employers.length,
      seekers,
      applications,
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/meta/categories — open role counts by category */
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Promise.all(
      CATEGORIES.map(async (category) => ({
        slug: category.slug,
        name: category.name,
        description: category.description,
        count: await Job.countDocuments({
          status: 'open',
          $or: [
            { title: category.matcher },
            { skills: category.matcher },
            { description: category.matcher },
          ],
        }),
      }))
    );

    const remote = await Job.countDocuments({ status: 'open', remote: true });
    res.json({ categories, remote });
  } catch (err) {
    next(err);
  }
});

export default router;
