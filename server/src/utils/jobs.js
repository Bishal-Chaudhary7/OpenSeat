import Application from '../models/Application.js';
import { scoreJob } from './recommend.js';

/**
 * Adds viewer-specific fields to jobs: saved, applied, application status
 * and — for job seekers — a personalized match score with reasons.
 */
export async function enrichJobs(jobs, viewer, { withMatch = true } = {}) {
  const list = jobs.map((job) => (job.toObject ? job.toObject() : job));

  let savedIds = new Set();
  let appliedMap = new Map();

  if (viewer) {
    savedIds = new Set((viewer.savedJobs || []).map(String));

    if (list.length) {
      const applications = await Application.find({
        applicant: viewer._id,
        job: { $in: list.map((job) => job._id) },
      }).select('job status');

      appliedMap = new Map(applications.map((app) => [String(app.job), app.status]));
    }
  }

  return list.map((job) => {
    const enriched = {
      ...job,
      saved: savedIds.has(String(job._id)),
      applied: appliedMap.has(String(job._id)),
      applicationStatus: appliedMap.get(String(job._id)) || null,
      match: null,
    };

    if (withMatch && viewer?.role === 'seeker') {
      enriched.match = scoreJob(viewer, job);
    }

    return enriched;
  });
}

export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
