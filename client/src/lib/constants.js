export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];

export const JOB_LEVELS = ['Entry level', 'Mid level', 'Senior', 'Lead'];

export const APPLICATION_STATUS = {
  pending: { label: 'Applied', tone: 'blue', dot: '#0284c7' },
  reviewing: { label: 'In review', tone: 'amber', dot: '#d97706' },
  shortlisted: { label: 'Shortlisted', tone: 'brand', dot: '#45705c' },
  hired: { label: 'Offer', tone: 'green', dot: '#059669' },
  rejected: { label: 'Not selected', tone: 'neutral', dot: '#a8a29e' },
};

export const APPLICATION_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'In progress' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'hired', label: 'Offers' },
  { key: 'rejected', label: 'Not selected' },
];

export const SALARY_OPTIONS = [
  { value: '', label: 'Any salary' },
  { value: '60000', label: '$60k+' },
  { value: '80000', label: '$80k+' },
  { value: '100000', label: '$100k+' },
  { value: '120000', label: '$120k+' },
  { value: '150000', label: '$150k+' },
];
