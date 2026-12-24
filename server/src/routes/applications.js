import { Router } from 'express';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

/** GET /api/applications/mine — seeker's applications */
router.get('/mine', protect, requireRole('seeker'), async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location type remote salaryMin salaryMax currency status createdAt')
      .populate('employer', 'name companyName')
      .sort({ createdAt: -1 });

    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

/** PATCH /api/applications/:id/status — employer updates candidate status */
router.patch('/:id/status', protect, requireRole('employer'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    const application = await Application.findById(req.params.id).populate(
      'applicant',
      'name email headline'
    );
    if (!application) return res.status(404).json({ message: 'Application not found.' });
    if (String(application.employer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only update applications to your jobs.' });
    }

    application.status = status;
    await application.save();

    return res.json({ application });
  } catch (err) {
    return next(err);
  }
});

/** DELETE /api/applications/:id — seeker withdraws an application */
router.delete('/:id', protect, requireRole('seeker'), async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, applicant: req.user._id });
    if (!application) return res.status(404).json({ message: 'Application not found.' });
    if (application.status === 'hired') {
      return res.status(400).json({ message: 'You cannot withdraw an offer you have accepted.' });
    }

    await Application.deleteOne({ _id: application._id });
    return res.json({ message: 'Application withdrawn.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
