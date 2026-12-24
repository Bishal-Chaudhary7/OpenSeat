import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Clock3,
  FileText,
  Sparkles,
  Star,
  UserRound,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  EmptyState,
  MatchRing,
  PageLoader,
  ProgressBar,
  StatCard,
  StatusPill,
  buttonClasses,
} from '../components/ui';
import { firstName, timeAgo } from '../lib/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get('/dashboard/seeker')
      .then(({ data: payload }) => active && setData(payload))
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load your dashboard.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [user?._id]);

  if (loading) return <PageLoader label="Opening your dashboard…" />;

  if (error || !data) {
    return (
      <div className="container page">
        <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <EmptyState
            icon={FileText}
            title="Couldn’t load your dashboard"
            description={error}
            action={
              <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                Browse jobs
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const { stats, profile, recommendations, recentApplications } = data;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const statCards = [
    { label: 'Applications', value: stats.applications, icon: FileText, hint: 'Roles you’ve applied to' },
    { label: 'In progress', value: stats.active, icon: Clock3, hint: 'Awaiting a response' },
    { label: 'Shortlisted', value: stats.shortlisted, icon: Star, hint: 'Conversations started' },
    { label: 'Saved roles', value: stats.saved, icon: Bookmark, hint: 'Worth a second look' },
  ];

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Your space</p>
          <h1 className="page-title">
            {greeting}, {firstName(user?.name)}
          </h1>
          <p className="page-sub">Here’s your search at a glance — and what to do next.</p>
        </div>
        <Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Browse jobs <ArrowRight size={14} />
        </Link>
      </div>

      <div className="stat-grid">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="dash-grid">
        <div className="dash-main">
          {/* Recommendations */}
          <section className="card">
            <div className="card-head">
              <div>
                <h2 className="row gap-2">
                  <Sparkles size={15} style={{ color: 'var(--brand-600)' }} /> Recommended for you
                </h2>
                <p>Ranked by your skills, experience and location.</p>
              </div>
              <Link to="/recommended" className="link-arrow">
                See all <ArrowRight size={12} />
              </Link>
            </div>

            {recommendations.length ? (
              <div className="panel-list">
                {recommendations.map((job) => (
                  <Link key={job._id} to={`/jobs/${job._id}`} className="list-row">
                    <Avatar name={job.company} size="md" shape="square" />
                    <div className="grow">
                      <strong>{job.title}</strong>
                      <small>
                        {job.company} · {job.location} · {job.type}
                      </small>
                    </div>
                    <div className="row-skills">
                      {job.match?.matchedSkills?.slice(0, 2).map((skill) => (
                        <span key={skill} className="chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                    {job.match ? <MatchRing score={job.match.score} size={40} stroke={3} /> : null}
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Sparkles}
                title="No recommendations yet"
                description="Add a few skills and a headline to your profile so we can find the right roles."
                className="empty--tight"
                action={
                  <Link to="/profile" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                    Complete profile
                  </Link>
                }
              />
            )}
          </section>

          {/* Recent applications */}
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Recent applications</h2>
                <p>Where your latest applications stand.</p>
              </div>
              <Link to="/applications" className="link-arrow">
                View all <ArrowRight size={12} />
              </Link>
            </div>

            {recentApplications.length ? (
              <div className="panel-list">
                {recentApplications.map((application) => (
                  <Link
                    key={application._id}
                    to={application.job ? `/jobs/${application.job._id}` : '/applications'}
                    className="list-row"
                  >
                    <Avatar name={application.job?.company || 'Role'} size="md" shape="square" />
                    <div className="grow">
                      <strong>{application.job?.title || 'Role no longer available'}</strong>
                      <small>
                        {application.job?.company || '—'} · Applied {timeAgo(application.createdAt)}
                      </small>
                    </div>
                    <StatusPill status={application.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Briefcase}
                title="No applications yet"
                description="When you find a role that fits, apply and track it here."
                className="empty--tight"
                action={
                  <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                    Find a role
                  </Link>
                }
              />
            )}
          </section>
        </div>

        <aside className="dash-side">
          {/* Profile strength */}
          <div className="card aside-panel">
            <div className="aside-panel-head">
              <div>
                <p className="eyebrow">Profile</p>
                <h2>Profile strength</h2>
              </div>
              <span className="profile-percent">{profile.percent}%</span>
            </div>
            <ProgressBar value={profile.percent} className="mt-4" />
            <p className="aside-note">
              {profile.percent >= 100
                ? 'Your profile is complete. Nice work.'
                : 'A complete profile leads to sharper matches and better replies.'}
            </p>
            {profile.missing.length ? (
              <ul className="missing-list">
                {profile.missing.slice(0, 3).map((item) => (
                  <li key={item}>
                    <span className="dot" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
            <Link to="/profile" className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'btn--block' })}>
              <UserRound size={13} /> Edit profile
            </Link>
          </div>

          <div className="panel-dark">
            <Sparkles size={17} />
            <h2>Quality over volume</h2>
            <p>
              Three thoughtful applications beat thirty rushed ones. Use the match breakdown to choose where your
              time will land best.
            </p>
            <Link to="/recommended" className="row gap-1" style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--brand-200)' }}>
              Review your matches <ArrowUpRight size={12} />
            </Link>
          </div>

          <div className="card mini-avatars">
            <div className="avatar-group">
              {['Acme Labs', 'Northwind', 'Lumen Health'].map((name) => (
                <Avatar key={name} name={name} size="sm" shape="square" />
              ))}
            </div>
            <p>Teams are actively reviewing applications this week.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
