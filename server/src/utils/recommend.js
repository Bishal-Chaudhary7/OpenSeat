/**
 * Content-based job matching.
 *
 * Every job is scored out of 100 using a seeker's profile:
 *   - Skills overlap ............ 55 pts
 *   - Role / title alignment .... 15 pts
 *   - Location & remote fit ..... 12 pts
 *   - Experience fit ............ 10 pts
 *   - Freshness .................  8 pts
 *
 * The result is explainable: it returns a score, the skills that matched and
 * human-readable reasons, which the UI surfaces on every recommendation.
 */

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he', 'her', 'his',
  'in', 'is', 'it', 'its', 'job', 'of', 'on', 'or', 'our', 'she', 'that', 'the', 'their',
  'them', 'they', 'this', 'to', 'was', 'we', 'were', 'will', 'with', 'you', 'your', 'who',
  'work', 'working', 'role', 'team', 'teams', 'looking', 'join', 'great', 'help', 'across',
]);

const SKILL_ALIASES = new Map([
  ['js', 'javascript'],
  ['ts', 'typescript'],
  ['reactjs', 'react'],
  ['react.js', 'react'],
  ['node', 'node.js'],
  ['nodejs', 'node.js'],
  ['node js', 'node.js'],
  ['nextjs', 'next.js'],
  ['next js', 'next.js'],
  ['vuejs', 'vue'],
  ['vue.js', 'vue'],
  ['postgres', 'postgresql'],
  ['mongo', 'mongodb'],
  ['aws', 'amazon web services'],
  ['gcp', 'google cloud'],
  ['k8s', 'kubernetes'],
  ['ui/ux', 'ux'],
  ['figma', 'figma'],
  ['ml', 'machine learning'],
  ['ai', 'artificial intelligence'],
  ['golang', 'go'],
  ['tailwindcss', 'tailwind css'],
]);

export function normalizeSkill(value = '') {
  const cleaned = String(value).toLowerCase().trim().replace(/\s+/g, ' ');
  return SKILL_ALIASES.get(cleaned) || cleaned;
}

export function tokenize(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/[\s/-]+/)
    .map((word) => word.replace(/^\.|\.$/g, ''))
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function skillsMatch(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length > 2 && b.length > 2 && (a.includes(b) || b.includes(a))) return true;
  return false;
}

function daysSince(date) {
  const then = new Date(date || Date.now()).getTime();
  return Math.max(0, (Date.now() - then) / 86_400_000);
}

export function scoreJob(user, job) {
  const userSkills = [...new Set((user.skills || []).map(normalizeSkill).filter(Boolean))];
  const jobSkills = (job.skills || []).filter(Boolean);
  const matchedSkills = jobSkills.filter((skill) =>
    userSkills.some((userSkill) => skillsMatch(userSkill, normalizeSkill(skill)))
  );

  // 1. Skills (55)
  const denominator = Math.max(1, Math.min(jobSkills.length || 1, 4));
  const skillRatio = matchedSkills.length / denominator;
  const skillsScore = Math.round(Math.min(1, skillRatio) * 55);

  // 2. Role alignment (15)
  const profileText = [user.headline, user.bio, userSkills.join(' ')]
    .filter(Boolean)
    .join(' ');
  const profileTokens = new Set(tokenize(profileText));
  const titleTokens = [...new Set(tokenize(`${job.title} ${jobSkills.join(' ')}`))];
  const titleOverlap = titleTokens.filter((token) => profileTokens.has(token));
  const titleRatio = titleTokens.length ? titleOverlap.length / Math.min(titleTokens.length, 6) : 0;
  const titleScore = Math.round(Math.min(1, titleRatio) * 15);

  // 3. Location (12)
  const userLocation = String(user.location || '').toLowerCase().trim();
  const jobLocation = String(job.location || '').toLowerCase().trim();
  const locationMatch =
    Boolean(userLocation) &&
    Boolean(jobLocation) &&
    (userLocation === jobLocation || jobLocation.includes(userLocation) || userLocation.includes(jobLocation));
  let locationScore = 0;
  if (job.remote) locationScore = 11;
  else if (locationMatch) locationScore = 12;
  else if (
    userLocation &&
    jobLocation &&
    (jobLocation.includes('remote') || jobLocation.includes('anywhere'))
  ) {
    locationScore = 9;
  }

  // 4. Experience (10)
  const years = Number(user.experienceYears || 0);
  const minYears = Number(job.minExperience || 0);
  const maxYears = Number(job.maxExperience || minYears + 5);
  let experienceScore = 0;
  if (years >= minYears && years <= maxYears + 2) experienceScore = 10;
  else if (years > maxYears) experienceScore = Math.max(2, 10 - (years - maxYears) * 2);
  else experienceScore = Math.max(2, 10 - (minYears - years) * 3);

  // 5. Freshness (8)
  const age = daysSince(job.createdAt);
  const freshnessScore = age <= 7 ? 8 : age <= 14 ? 6 : age <= 30 ? 3 : 1;

  const score = Math.min(99, skillsScore + titleScore + locationScore + experienceScore + freshnessScore);

  const reasons = [];
  if (matchedSkills.length) {
    reasons.push(`Matches your skills in ${matchedSkills.slice(0, 3).join(', ')}`);
  }
  if (locationScore >= 9) {
    reasons.push(job.remote ? 'Remote-friendly role' : `Based in ${job.location}`);
  }
  if (experienceScore >= 8) reasons.push('Aligned with your experience level');
  if (freshnessScore >= 6) reasons.push('Recently posted');
  if (!userSkills.length) reasons.push('Add skills to your profile for sharper matches');

  return {
    score,
    matchedSkills: matchedSkills.slice(0, 6),
    reasons: reasons.slice(0, 4),
    breakdown: {
      skills: skillsScore,
      role: titleScore,
      location: locationScore,
      experience: experienceScore,
      freshness: freshnessScore,
    },
  };
}

/** Similarity between two jobs, used for the "Similar roles" section. */
export function scoreSimilarity(baseJob, job) {
  const baseSkills = new Set((baseJob.skills || []).map(normalizeSkill));
  const jobSkills = (job.skills || []).map(normalizeSkill);
  const matched = jobSkills.filter((skill) =>
    [...baseSkills].some((baseSkill) => skillsMatch(baseSkill, skill))
  );
  const skillScore = baseSkills.size
    ? (matched.length / Math.max(1, Math.min(jobSkills.length, 4))) * 60
    : 0;

  const baseTokens = new Set(tokenize(baseJob.title));
  const titleTokens = [...new Set(tokenize(job.title))];
  const titleScore = titleTokens.length
    ? (titleTokens.filter((token) => baseTokens.has(token)).length / titleTokens.length) * 25
    : 0;

  const sameLocation =
    baseJob.location && job.location && baseJob.location.toLowerCase() === job.location.toLowerCase();
  const locationScore = sameLocation ? 10 : job.remote && baseJob.remote ? 8 : 0;
  const typeScore = baseJob.type === job.type ? 5 : 0;

  return Math.round(skillScore + titleScore + locationScore + typeScore);
}

export function recommendJobs(user, jobs, { limit = 6, excludeIds = [] } = {}) {
  const excluded = new Set(excludeIds.map(String));
  return jobs
    .filter((job) => !excluded.has(String(job._id)))
    .map((job) => ({ job, match: scoreJob(user, job) }))
    .sort(
      (a, b) =>
        b.match.score - a.match.score ||
        new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime()
    )
    .slice(0, limit);
}
