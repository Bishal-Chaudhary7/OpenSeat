import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, FileText, MapPin, Trash2, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Avatar,
  Button,
  ConfirmDialog,
  EmptyState,
  PageLoader,
  StatusPill,
  buttonClasses,
} from '../components/ui';
import { APPLICATION_FILTERS } from '../lib/constants';
import { cn, formatDate, formatSalary, timeAgo } from '../lib/utils';

const ACTIVE_STATUSES = ['pending', 'reviewing', 'shortlisted'];

export default function Applications() {
  const { user } = useAuth();
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get('/applications/mine')
      .then(({ data }) => active && setApplications(data.applications || []))
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load applications.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [user?._id]);

  const counts = useMemo(
    () => ({
      all: applications.length,
      active: applications.filter((app) => ACTIVE_STATUSES.includes(app.status)).length,
      shortlisted: applications.filter((app) => app.status === 'shortlisted').length,
      hired: applications.filter((app) => app.status === 'hired').length,
      rejected: applications.filter((app) => app.status === 'rejected').length,
    }),
    [applications]
  );

  const filtered = useMemo(() => {
    if (tab === 'all') return applications;
    if (tab === 'active') return applications.filter((app) => ACTIVE_STATUSES.includes(app.status));
    return applications.filter((app) => app.status === tab);
  }, [applications, tab]);

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      await api.delete(`/applications/${withdrawTarget._id}`);
      setApplications((list) => list.filter((app) => app._id !== withdrawTarget._id));
      toast.success('Application withdrawn.');
      setWithdrawTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not withdraw your application.'));
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) return <PageLoader label="Gathering your applications…" />;

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Applications</p>
          <h1 className="page-title">Every application, in one place</h1>
          <p className="page-sub">Follow each conversation from applied to offer.</p>
        </div>
        <Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Find more roles <ArrowRight size={14} />
        </Link>
      </div>

      <div className="tabs">
        {APPLICATION_FILTERS.map((item) => {
          const active = tab === item.key;
          const count = counts[item.key] ?? 0;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn('tab', active && 'active')}
            >
              {item.label}
              <span className="count">{count}</span>
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="card mt-6">
          <EmptyState
            icon={XCircle}
            title="Couldn’t load applications"
            description={error}
            action={
              <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                Browse jobs
              </Link>
            }
          />
        </div>
      ) : filtered.length ? (
        <div className="app-list">
          {filtered.map((application) => {
            const job = application.job;
            return (
              <article key={application._id} className="card app-card">
                <div className="app-head">
                  <div className="app-title-block">
                    <Avatar name={job?.company || 'Role'} size="md" shape="square" />
                    <div className="grow">
                      <h2>
                        {job ? (
                          <Link to={`/jobs/${job._id}`}>{job.title}</Link>
                        ) : (
                          'Role no longer available'
                        )}
                      </h2>
                      <div className="app-meta">
                        <span>{job?.company || '—'}</span>
                        {job?.location ? (
                          <>
                            <span className="dot" />
                            <span>
                              <MapPin size={11} /> {job.location}
                            </span>
                          </>
                        ) : null}
                        {job?.type ? (
                          <>
                            <span className="dot" />
                            <span>{job.type}</span>
                          </>
                        ) : null}
                        {job?.salaryMin || job?.salaryMax ? (
                          <>
                            <span className="dot" />
                            <span>{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <StatusPill status={application.status} />
                </div>

                {application.coverLetter ? (
                  <details className="cover-note">
                    <summary>
                      Your cover note
                      <ChevronDown size={14} />
                    </summary>
                    <p>{application.coverLetter}</p>
                  </details>
                ) : null}

                <div className="app-foot">
                  <p className="dates">
                    Applied {formatDate(application.createdAt)} · Updated {timeAgo(application.updatedAt)}
                  </p>
                  <div className="actions">
                    {job ? (
                      <Link to={`/jobs/${job._id}`} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                        View role
                      </Link>
                    ) : null}
                    {application.status !== 'hired' ? (
                      <Button
                        variant="dangerSoft"
                        size="sm"
                        leftIcon={Trash2}
                        onClick={() => setWithdrawTarget(application)}
                      >
                        Withdraw
                      </Button>
                    ) : (
                      <span className="offer-pill">Offer received</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card mt-6">
          <EmptyState
            icon={FileText}
            title={tab === 'all' ? 'No applications yet' : 'Nothing in this view'}
            description={
              tab === 'all'
                ? 'Find a role that fits and apply with a short, specific note. It will show up here.'
                : 'Try another filter, or explore a few more roles.'
            }
            action={
              <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                Browse jobs
              </Link>
            }
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={handleWithdraw}
        loading={withdrawing}
        danger
        title="Withdraw this application?"
        description={
          withdrawTarget?.job
            ? `Your application for ${withdrawTarget.job.title} at ${withdrawTarget.job.company} will be removed.`
            : undefined
        }
        confirmLabel="Withdraw application"
      />
    </div>
  );
}
