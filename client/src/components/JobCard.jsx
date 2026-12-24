import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bookmark, MapPin } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatSalary, timeAgo } from '../lib/utils';
import { Avatar, Badge, MatchBadge, StatusPill } from './ui';

export default function JobCard({ job, onSaveChange, className = '' }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(Boolean(job.saved));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSaved(Boolean(job.saved));
  }, [job.saved, job._id]);

  const matchScore = job.match?.score;
  const jobPath = `/jobs/${job._id}`;

  const toggleSave = async (event) => {
    event.stopPropagation();
    if (!user) {
      toast.info('Log in to save roles to your list.');
      navigate('/login', { state: { from: jobPath } });
      return;
    }
    if (user.role !== 'seeker' || saving) return;

    setSaving(true);
    try {
      const { data } = await api.post(`/jobs/${job._id}/save`);
      setSaved(data.saved);
      onSaveChange?.(data.saved);
      toast.success(data.saved ? 'Saved to your list.' : 'Removed from saved jobs.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className={`job-card ${className}`} onClick={() => navigate(jobPath)}>
      <div className="job-card-head">
        <Avatar name={job.company} size="md" shape="square" />

        <div className="job-card-titles">
          <h3>
            <Link to={jobPath} onClick={(event) => event.stopPropagation()}>
              {job.title}
            </Link>
          </h3>
          <p>{job.company}</p>
        </div>

        {user?.role === 'seeker' ? (
          <button
            type="button"
            onClick={toggleSave}
            disabled={saving}
            aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
            className={`save-btn ${saved ? 'saved' : ''}`}
          >
            <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} strokeWidth={1.8} />
          </button>
        ) : null}
      </div>

      <div className="job-card-meta">
        <span>
          <MapPin size={12.5} strokeWidth={1.8} />
          {job.location}
        </span>
        <span className="dot" />
        <span>{job.type}</span>
        {job.remote ? <Badge tone="brand">{'Remote'}</Badge> : null}
      </div>

      <p className="job-card-salary">
        {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
        <span> / year</span>
      </p>

      {job.skills?.length ? (
        <div className="job-card-skills">
          {job.skills.slice(0, 3).map((skill) => (
            <span key={skill} className="chip">
              {skill}
            </span>
          ))}
          {job.skills.length > 3 ? <span className="chip chip--plain">+{job.skills.length - 3}</span> : null}
        </div>
      ) : null}

      <div className="job-card-foot">
        <span className="posted">{timeAgo(job.createdAt)}</span>

        <div className="row gap-2">
          {job.applied ? (
            <StatusPill status={job.applicationStatus || 'pending'} />
          ) : matchScore != null ? (
            <MatchBadge score={matchScore} />
          ) : (
            <span className="job-card-link">
              View role <ArrowUpRight size={13} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="job-card" style={{ cursor: 'default' }}>
      <div className="job-card-head">
        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 12 }} />
        <div className="job-card-titles">
          <div className="skeleton" style={{ height: 14, width: '75%' }} />
          <div className="skeleton mt-2" style={{ height: 12, width: '33%' }} />
        </div>
      </div>
      <div className="row gap-3 mt-4">
        <div className="skeleton" style={{ height: 12, width: 80 }} />
        <div className="skeleton" style={{ height: 12, width: 56 }} />
      </div>
      <div className="skeleton mt-4" style={{ height: 14, width: 112 }} />
      <div className="row gap-2 mt-4">
        <div className="skeleton" style={{ height: 22, width: 64, borderRadius: 999 }} />
        <div className="skeleton" style={{ height: 22, width: 80, borderRadius: 999 }} />
        <div className="skeleton" style={{ height: 22, width: 56, borderRadius: 999 }} />
      </div>
      <div className="job-card-foot" style={{ marginTop: 20 }}>
        <div className="skeleton" style={{ height: 12, width: 56 }} />
        <div className="skeleton" style={{ height: 22, width: 80, borderRadius: 999 }} />
      </div>
    </div>
  );
}
