import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, ExternalLink, FileText, Mail, MapPin, UserRound } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Avatar,
  Badge,
  EmptyState,
  PageLoader,
  Select,
  StatusPill,
  buttonClasses,
} from '../components/ui';
import { APPLICATION_STATUS } from '../lib/constants';
import { cn, formatDate, timeAgo } from '../lib/utils';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Applied' },
  { value: 'reviewing', label: 'In review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'hired', label: 'Offer' },
  { value: 'rejected', label: 'Not selected' },
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'New' },
  { key: 'reviewing', label: 'In review' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'hired', label: 'Hired' },
];

export default function Applicants() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/jobs/${id}/applicants`)
      .then(({ data: payload }) => active && setData(payload))
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load applicants.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, user?._id]);

  const applications = data?.applications || [];

  const counts = useMemo(() => {
    const base = { all: applications.length };
    for (const app of applications) base[app.status] = (base[app.status] || 0) + 1;
    return base;
  }, [applications]);

  const filtered = tab === 'all' ? applications : applications.filter((app) => app.status === tab);

  const updateStatus = async (application, status) => {
    setBusy(application._id);
    try {
      const { data: payload } = await api.patch(`/applications/${application._id}/status`, { status });
      setData((previous) => ({
        ...previous,
        applications: previous.applications.map((item) =>
          item._id === application._id ? { ...item, status: payload.application.status } : item
        ),
      }));
      toast.success(`Moved ${application.applicant?.name || 'candidate'} to ${APPLICATION_STATUS[status]?.label || status}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update this application.'));
    } finally {
      setBusy('');
    }
  };

  if (loading) return <PageLoader label="Loading applicants…" />;

  if (error || !data) {
    return (
      <div className="container page">
        <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <EmptyState
            icon={UserRound}
            title="Couldn’t load applicants"
            description={error}
            action={
              <Link to="/employer" className={buttonClasses({ size: 'sm' })}>
                Back to dashboard
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const { job } = data;

  return (
    <div className="container page">
      <Link to="/employer" className="back-link">
        <ArrowLeft size={14} /> Back to dashboard
      </Link>

      <div className="page-head" style={{ marginTop: 16 }}>
        <div>
          <p className="eyebrow">Applicants</p>
          <h1 className="page-title">{job.title}</h1>
          <p className="page-sub">
            {job.company} · {job.location} · {applications.length}{' '}
            {applications.length === 1 ? 'application' : 'applications'}
          </p>
        </div>
        <div className="head-actions">
          <Link to={`/jobs/${job._id}`} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            View posting
          </Link>
          <Link to={`/employer/jobs/${job._id}/edit`} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            Edit role
          </Link>
        </div>
      </div>

      <div className="tabs">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn('tab', tab === item.key && 'active')}
          >
            {item.label}
            <span className="count">{counts[item.key] || 0}</span>
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="applicant-list">
          {filtered.map((application) => {
            const applicant = application.applicant || {};
            return (
              <article key={application._id} className="card applicant-card">
                <div className="applicant-head">
                  <div className="applicant-person">
                    <Avatar name={applicant.name || 'Candidate'} size="lg" />
                    <div className="grow">
                      <h2>
                        {applicant.name || 'Candidate'}
                        <StatusPill status={application.status} />
                      </h2>
                      <p>{applicant.headline || 'OpenSeat candidate'}</p>
                      <div className="applicant-links">
                        {applicant.email ? (
                          <a href={`mailto:${applicant.email}`}>
                            <Mail size={12} /> {applicant.email}
                          </a>
                        ) : null}
                        {applicant.location ? (
                          <span className="row gap-1 faint">
                            <MapPin size={12} /> {applicant.location}
                          </span>
                        ) : null}
                        {applicant.experienceYears ? (
                          <span className="faint">
                            {applicant.experienceYears}+ {applicant.experienceYears === 1 ? 'year' : 'years'}
                          </span>
                        ) : null}
                        {applicant.resumeUrl ? (
                          <a href={applicant.resumeUrl} target="_blank" rel="noreferrer">
                            <FileText size={12} /> Resume
                          </a>
                        ) : null}
                        {applicant.website ? (
                          <a href={applicant.website} target="_blank" rel="noreferrer">
                            <ExternalLink size={12} /> Portfolio
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="status-control">
                    <label htmlFor={`status-${application._id}`}>Move to</label>
                    <Select
                      id={`status-${application._id}`}
                      value={application.status}
                      disabled={busy === application._id}
                      onChange={(event) => updateStatus(application, event.target.value)}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                {applicant.skills?.length ? (
                  <div className="applicant-skills">
                    {applicant.skills.slice(0, 12).map((skill) => (
                      <span key={skill} className="chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : null}

                {application.coverLetter ? (
                  <div className="applicant-cover">{application.coverLetter}</div>
                ) : (
                  <p className="tiny faint mt-3">No cover note was included.</p>
                )}

                <div className="app-foot">
                  <p className="dates">
                    Applied {formatDate(application.createdAt)} · Updated {timeAgo(application.updatedAt)}
                  </p>
                  <Badge tone="neutral">Application</Badge>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card mt-6">
          <EmptyState
            icon={Briefcase}
            title={tab === 'all' ? 'No applications yet' : 'Nothing in this view'}
            description={
              tab === 'all'
                ? 'Share the role to start meeting candidates. New applications will appear here.'
                : 'Try another status filter to see the rest of your pipeline.'
            }
            action={
              <Link to={`/jobs/${job._id}`} className={buttonClasses({ size: 'sm' })}>
                View the posting
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
