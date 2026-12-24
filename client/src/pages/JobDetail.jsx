import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Briefcase,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  Info,
  MapPin,
  Send,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  MatchRing,
  Modal,
  PageLoader,
  StatusPill,
  Textarea,
  matchLabel,
} from '../components/ui';
import { formatSalary, timeAgo, yearLabel } from '../lib/utils';

function DetailRow({ label, value }) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function BulletList({ items, variant = 'check' }) {
  if (!items?.length) return null;
  return (
    <ul className="bullet-list">
      {items.map((item) => (
        <li key={item}>
          {variant === 'check' ? (
            <CheckCircle2 size={16} strokeWidth={1.8} />
          ) : (
            <span className="dot" />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ApplyModal({ open, onClose, job, defaultResume, onApplied }) {
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState(defaultResume || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setResumeUrl(defaultResume || '');
    setError('');
  }, [open, defaultResume]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post(`/jobs/${job._id}/apply`, { coverLetter, resumeUrl });
      onApplied(data.application);
      onClose();
      setCoverLetter('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send your application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Apply with intent"
      description={`Your application goes to ${job.company}.`}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="apply-form" size="sm" loading={submitting} leftIcon={Send}>
            Send application
          </Button>
        </>
      }
    >
      <form id="apply-form" onSubmit={handleSubmit} className="stack">
        {error ? (
          <div className="form-error" style={{ marginTop: 0 }}>
            <XCircle size={15} />
            {error}
          </div>
        ) : null}

        <Field
          label="Cover note"
          htmlFor="cover-letter"
          hint="Optional, but it helps. Three to five thoughtful sentences is plenty."
        >
          <Textarea
            id="cover-letter"
            rows={6}
            maxLength={5000}
            value={coverLetter}
            onChange={(event) => setCoverLetter(event.target.value)}
            placeholder={`Why are you a good fit for ${job.title}? Share a project or a detail from your experience.`}
          />
        </Field>

        <Field label="Resume link" htmlFor="resume-url" hint="A link to your resume, portfolio or LinkedIn profile.">
          <Input
            id="resume-url"
            type="url"
            value={resumeUrl}
            onChange={(event) => setResumeUrl(event.target.value)}
            placeholder="https://…"
          />
        </Field>

        <div className="alert alert--info">
          <Info size={14} />
          Your name, headline, skills and resume link are shared with this employer. You can update them from your
          profile.
        </div>
      </form>
    </Modal>
  );
}

function SimilarJobs({ jobs }) {
  if (!jobs?.length) return null;
  return (
    <div className="card detail-panel">
      <h2 className="small strong">Similar roles</h2>
      <div className="similar-list">
        {jobs.map((job) => (
          <Link key={job._id} to={`/jobs/${job._id}`} className="similar-row">
            <Avatar name={job.company} size="sm" shape="square" />
            <div className="grow">
              <strong>{job.title}</strong>
              <small>{job.company}</small>
            </div>
            {job.match ? <span className="score">{job.match.score}%</span> : <ArrowUpRight size={14} className="faint" />}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [job, setJob] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    window.scrollTo({ top: 0 });

    api
      .get(`/jobs/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setJob(data.job);
        setSimilar(data.similar || []);
        setSaved(Boolean(data.job.saved));
      })
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load this role.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, user?._id]);

  if (loading) return <PageLoader label="Opening role…" />;

  if (error || !job) {
    return (
      <div className="container page">
        <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <EmptyState
            icon={XCircle}
            title="This role isn’t available"
            description={error || 'It may have been closed or removed by the employer.'}
            action={
              <Link to="/jobs">
                <Button variant="secondary" size="sm" leftIcon={ArrowLeft}>
                  Browse all jobs
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const employerId = job.employer?._id || job.employer;
  const isOwner = user?._id === String(employerId);
  const isClosed = job.status === 'closed';

  const toggleSave = async () => {
    if (!user) {
      toast.info('Log in to save roles to your list.');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (user.role !== 'seeker') return;

    setSaving(true);
    try {
      const { data } = await api.post(`/jobs/${job._id}/save`);
      setSaved(data.saved);
      toast.success(data.saved ? 'Saved to your list.' : 'Removed from saved jobs.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleApply = () => {
    if (!user) {
      toast.info('Log in to apply for this role.');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setApplyOpen(true);
  };

  const handleApplied = (application) => {
    setJob((previous) => ({
      ...previous,
      applied: true,
      applicationStatus: application?.status || 'pending',
    }));
    toast.success(`Application sent to ${job.company}.`);
  };

  const match = job.match;
  const salary = formatSalary(job.salaryMin, job.salaryMax, job.currency);

  return (
    <div className="container page">
      <Link to="/jobs" className="back-link">
        <ArrowLeft size={14} /> All jobs
      </Link>

      <div className="detail-layout">
        <div className="detail-main">
          {/* Header */}
          <div className="card detail-header">
            <div className="detail-header-top">
              <div className="detail-title-block">
                <Avatar name={job.company} size="lg" shape="square" />
                <div className="grow">
                  <div className="row wrap gap-2">
                    <Badge tone="brand">{job.type}</Badge>
                    {job.remote ? <Badge tone="neutral">Remote</Badge> : null}
                    {isClosed ? <Badge tone="red">Closed</Badge> : null}
                    <span className="tiny faint">Posted {timeAgo(job.createdAt)}</span>
                  </div>
                  <h1>{job.title}</h1>
                  <div className="detail-company-row">
                    {employerId ? (
                      <Link to={`/company/${employerId}`}>{job.company}</Link>
                    ) : (
                      <span className="strong" style={{ color: 'var(--ink)' }}>
                        {job.company}
                      </span>
                    )}
                    <span className="dot" style={{ width: 2, height: 2, borderRadius: 999, background: 'var(--ink-faint)' }} />
                    <span className="row gap-1">
                      <MapPin size={13} className="faint" /> {job.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="detail-actions">
                {user?.role === 'seeker' || !user ? (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={toggleSave}
                    loading={saving}
                    leftIcon={Bookmark}
                    aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
                  >
                    {saved ? 'Saved' : 'Save'}
                  </Button>
                ) : null}

                {isOwner ? (
                  <Link to="/employer">
                    <Button variant="primary" size="md">
                      Manage job
                    </Button>
                  </Link>
                ) : job.applied ? (
                  <div className="applied-pill">
                    <Check size={15} />
                    <StatusPill status={job.applicationStatus || 'pending'} />
                  </div>
                ) : (
                  <Button size="md" onClick={handleApply} disabled={isClosed || user?.role === 'employer'}>
                    {isClosed ? 'No longer accepting' : 'Apply now'}
                  </Button>
                )}
              </div>
            </div>

            <div className="detail-facts">
              {[
                { icon: CircleDollarSign, label: 'Salary', value: salary },
                { icon: Clock, label: 'Job type', value: job.type },
                { icon: Briefcase, label: 'Experience', value: yearLabel(job.minExperience) },
                { icon: Users, label: 'Applicants', value: `${job.applicantsCount || 0}` },
              ].map((item) => (
                <div key={item.label} className="fact">
                  <span>
                    <item.icon size={12} strokeWidth={1.8} /> {item.label}
                  </span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>

            {isClosed ? (
              <div className="alert alert--warn mt-4">
                <Info size={14} />
                This role is closed and no longer accepting applications. You can still save it or browse similar
                open roles below.
              </div>
            ) : null}
          </div>

          {/* Description */}
          <div className="card detail-section">
            <h2>About the role</h2>
            <p>{job.description}</p>

            {job.responsibilities?.length ? (
              <div className="detail-sub">
                <h3>What you’ll do</h3>
                <BulletList items={job.responsibilities} variant="dot" />
              </div>
            ) : null}

            {job.requirements?.length ? (
              <div className="detail-sub">
                <h3>What we’re looking for</h3>
                <BulletList items={job.requirements} />
              </div>
            ) : null}

            {job.skills?.length ? (
              <div className="detail-sub" style={{ borderTop: '1px solid var(--line)', paddingTop: 22 }}>
                <h3>Skills</h3>
                <div className="detail-skills">
                  {job.skills.map((skill) => (
                    <span key={skill} className="chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Company */}
          <div className="card detail-section">
            <div className="detail-company">
              <Avatar name={job.company} size="md" shape="square" />
              <div className="grow">
                <h2>{job.company}</h2>
                <p>
                  {[job.employer?.companyIndustry, job.employer?.companySize].filter(Boolean).join(' · ') ||
                    'Hiring on OpenSeat'}
                </p>
              </div>
              {employerId ? (
                <Link to={`/company/${employerId}`}>
                  View company <ArrowUpRight size={12} />
                </Link>
              ) : null}
            </div>
            <p style={{ marginTop: 16 }}>
              {job.employer?.companyAbout ||
                `${job.company} is hiring through OpenSeat. Reach out through your application to learn more about the team.`}
            </p>
          </div>

          <div className="apply-hint">
            <div className="apply-hint-copy">
              <Sparkles size={17} />
              <p>
                <strong>A thoughtful application beats a quick one.</strong> Mention one project that maps to this
                role.
              </p>
            </div>
            {!job.applied && !isClosed && user?.role !== 'employer' ? (
              <Button size="sm" onClick={handleApply}>
                Apply now
              </Button>
            ) : null}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="detail-sidebar">
          {match ? (
            <div className="card detail-panel">
              <div className="match-head">
                <div>
                  <p className="eyebrow">Your match</p>
                  <strong>{matchLabel(match.score)}</strong>
                </div>
                <MatchRing score={match.score} size={58} stroke={4} />
              </div>

              {match.matchedSkills?.length ? (
                <div className="match-skills">
                  {match.matchedSkills.map((skill) => (
                    <span key={skill} className="match-skill">
                      <Check size={10} strokeWidth={3} /> {skill}
                    </span>
                  ))}
                </div>
              ) : null}

              <ul className="match-reasons">
                {match.reasons?.map((reason) => (
                  <li key={reason}>
                    <span className="dot" />
                    {reason}
                  </li>
                ))}
              </ul>

              <Link to="/profile" className="match-improve">
                Improve your match <ArrowUpRight size={12} />
              </Link>
            </div>
          ) : user?.role === 'seeker' ? null : (
            <div className="panel-dark">
              <Sparkles size={18} />
              <h2>See how you match</h2>
              <p>
                Sign in as a job seeker to see a personalized match score, the skills you share, and why this role
                appeared.
              </p>
              <Link to="/login" state={{ from: location.pathname }} className="btn btn--white btn--sm">
                Log in to see match
              </Link>
            </div>
          )}

          <div className="card detail-panel">
            <h2 className="small strong">Role details</h2>
            <div className="detail-rows">
              <DetailRow label="Salary" value={`${salary} / year`} />
              <DetailRow label="Job type" value={job.type} />
              <DetailRow label="Experience" value={yearLabel(job.minExperience)} />
              <DetailRow label="Level" value={job.level} />
              <DetailRow label="Location" value={job.location} />
              <DetailRow label="Posted" value={timeAgo(job.createdAt)} />
            </div>
          </div>

          {job.employer?.name ? (
            <div className="card detail-panel">
              <h2 className="small strong">Hiring contact</h2>
              <div className="contact-row">
                <Avatar name={job.employer.name} size="sm" />
                <div className="grow">
                  <strong>{job.employer.name}</strong>
                  <small>{job.employer.headline || `Hiring at ${job.company}`}</small>
                </div>
              </div>
            </div>
          ) : null}

          <SimilarJobs jobs={similar} />
        </aside>
      </div>

      <ApplyModal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        job={job}
        defaultResume={user?.resumeUrl || ''}
        onApplied={handleApplied}
      />
    </div>
  );
}
