import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Eye,
  Inbox,
  Pause,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Avatar,
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  PageLoader,
  StatCard,
  StatusPill,
  buttonClasses,
} from '../components/ui';
import { firstName, timeAgo } from '../lib/utils';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyJob, setBusyJob] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    api
      .get('/dashboard/employer')
      .then(({ data: payload }) => setData(payload))
      .catch((err) => setError(getErrorMessage(err, 'Could not load your dashboard.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/dashboard/employer')
      .then(({ data: payload }) => active && setData(payload))
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load your dashboard.')))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user?._id]);

  const toggleStatus = async (job) => {
    setBusyJob(job._id);
    try {
      const nextStatus = job.status === 'open' ? 'closed' : 'open';
      await api.patch(`/jobs/${job._id}`, { status: nextStatus });
      setData((previous) => ({
        ...previous,
        jobs: previous.jobs.map((item) => (item._id === job._id ? { ...item, status: nextStatus } : item)),
        stats: {
          ...previous.stats,
          activeJobs: previous.jobs.filter((item) =>
            item._id === job._id ? nextStatus === 'open' : item.status === 'open'
          ).length,
        },
      }));
      toast.success(nextStatus === 'open' ? 'Role reopened.' : 'Role closed to new applications.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyJob('');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/jobs/${deleteTarget._id}`);
      toast.success('Job deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Opening your dashboard…" />;

  if (error || !data) {
    return (
      <div className="container page">
        <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <EmptyState
            icon={Briefcase}
            title="Couldn’t load your dashboard"
            description={error}
            action={
              <Button size="sm" onClick={load}>
                Try again
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const { stats, jobs, recentApplications } = data;

  const statCards = [
    { label: 'Active roles', value: stats.activeJobs, icon: Briefcase, hint: `${stats.jobs} total posted` },
    { label: 'Applicants', value: stats.applicants, icon: Users, hint: 'Across all roles' },
    { label: 'Awaiting review', value: stats.pending, icon: Inbox, hint: 'New applications' },
    { label: 'Hired', value: stats.hired, icon: CheckCircle2, hint: 'Roles filled' },
  ];

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Employer</p>
          <h1 className="page-title">{user?.companyName || 'Your hiring dashboard'}</h1>
          <p className="page-sub">
            Welcome back, {firstName(user?.name)}. Here’s your pipeline at a glance.
          </p>
        </div>
        <Link to="/employer/jobs/new" className={buttonClasses({ variant: 'primary', size: 'md' })}>
          <Plus size={15} /> Post a job
        </Link>
      </div>

      <div className="stat-grid">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="dash-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Your roles</h2>
              <p>Manage postings and move candidates forward.</p>
            </div>
            <span className="tiny faint">{jobs.length} total</span>
          </div>

          {jobs.length ? (
            <div>
              {jobs.map((job) => (
                <div key={job._id} className="employer-row">
                  <div className="employer-row-main">
                    <Avatar name={job.company} size="md" shape="square" />
                    <div className="grow">
                      <div className="employer-row-title">
                        <Link to={`/jobs/${job._id}`}>{job.title}</Link>
                        {job.status === 'open' ? (
                          <Badge tone="green" dot="#059669">
                            Open
                          </Badge>
                        ) : (
                          <Badge tone="neutral">Closed</Badge>
                        )}
                        {job.pendingCount > 0 ? <Badge tone="amber">{job.pendingCount} new</Badge> : null}
                      </div>
                      <p className="employer-row-meta">
                        {job.location} · {job.type} · Posted {timeAgo(job.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="employer-row-actions">
                    <Link
                      to={`/employer/jobs/${job._id}/applicants`}
                      className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                    >
                      <Users size={13} />
                      {job.applicantsCount} {job.applicantsCount === 1 ? 'applicant' : 'applicants'}
                    </Link>
                    <div className="row gap-1">
                      <Link to={`/jobs/${job._id}`} aria-label="View job" title="View job" className="icon-btn">
                        <Eye size={14} />
                      </Link>
                      <Link
                        to={`/employer/jobs/${job._id}/edit`}
                        aria-label="Edit job"
                        title="Edit job"
                        className="icon-btn"
                      >
                        <Pencil size={14} />
                      </Link>
                      <button
                        type="button"
                        aria-label={job.status === 'open' ? 'Close job' : 'Reopen job'}
                        title={job.status === 'open' ? 'Close job' : 'Reopen job'}
                        onClick={() => toggleStatus(job)}
                        className="icon-btn"
                        style={{ opacity: busyJob === job._id ? 0.5 : 1 }}
                      >
                        {job.status === 'open' ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete job"
                        title="Delete job"
                        onClick={() => setDeleteTarget(job)}
                        className="icon-btn danger"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Briefcase}
              title="No roles posted yet"
              description="Post your first role and start meeting candidates whose skills actually line up."
              action={
                <Link to="/employer/jobs/new" className={buttonClasses({ size: 'sm' })}>
                  <Plus size={14} /> Post a job
                </Link>
              }
            />
          )}
        </section>

        <aside className="dash-side">
          <section className="card">
            <div className="card-head">
              <h2>Recent candidates</h2>
              <span className="tiny faint">Latest</span>
            </div>
            {recentApplications.length ? (
              <div className="panel-list">
                {recentApplications.map((application) => (
                  <Link
                    key={application._id}
                    to={
                      application.job?._id ? `/employer/jobs/${application.job._id}/applicants` : '/employer'
                    }
                    className="list-row"
                  >
                    <Avatar name={application.applicant?.name || 'Candidate'} size="sm" />
                    <div className="grow">
                      <strong>{application.applicant?.name || 'Candidate'}</strong>
                      <small>
                        {application.job?.title || 'Role'} · {timeAgo(application.createdAt)}
                      </small>
                    </div>
                    <StatusPill status={application.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="small faint" style={{ padding: '28px 20px', textAlign: 'center' }}>
                New applications will appear here.
              </p>
            )}
          </section>

          <div className="panel-dark">
            <Sparkles size={17} />
            <h2>Write a role people can picture</h2>
            <p>
              Specific responsibilities and a salary range get more thoughtful applicants — and fewer conversations
              that go nowhere.
            </p>
            <Link to="/employer/jobs/new" className="row gap-1" style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--brand-200)' }}>
              Post a role <ArrowUpRight size={12} />
            </Link>
          </div>

          <div className="card mini-avatars" style={{ justifyContent: 'space-between' }}>
            <div>
              <p className="small strong" style={{ color: 'var(--ink)' }}>View your company page</p>
              <p className="tiny faint" style={{ marginTop: 2 }}>See what candidates see.</p>
            </div>
            <Link to={`/company/${user?._id}`} className="icon-btn" aria-label="View company page">
              <ArrowRight size={14} />
            </Link>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        danger
        title="Delete this job post?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and all of its applications will be permanently removed.`
            : undefined
        }
        confirmLabel="Delete job"
      />
    </div>
  );
}
