/** Mirrors the server's profile completeness scoring so the UI updates live. */
export function profileCompleteness(user = {}) {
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
    checks,
  };
}
