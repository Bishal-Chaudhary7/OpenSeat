import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pencil, Sparkles, UserRound, Wand2 } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import JobCard, { JobCardSkeleton } from '../components/JobCard';
import { buttonClasses, EmptyState, MatchRing } from '../components/ui';

const WEIGHTS = [
  { label: 'Skills', value: '55 pts' },
  { label: 'Role fit', value: '15 pts' },
  { label: 'Location', value: '12 pts' },
  { label: 'Experience', value: '10 pts' },
  { label: 'Freshness', value: '8 pts' },
];

export default function Recommended() {
  const { user, isSeeker } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [info, setInfo] = useState({ title: 'Your matches', note: '', personalized: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get('/recommendations?limit=12')
      .then(({ data }) => {
        if (!active) return;
        setJobs(data.jobs || []);
        setInfo({ title: data.title, note: data.note, personalized: data.personalized });
      })
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load recommendations.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [user?._id]);

  const scores = jobs.map((job) => job.match?.score).filter((score) => typeof score === 'number');
  const average = scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : 0;

  return (
    <div className="container page">
      <div className="recommend-hero">
        <span className="hero-glow hero-glow--one" aria-hidden="true" />
        <div className="recommend-hero-inner">
          <div style={{ maxWidth: 640 }}>
            <p className="eyebrow">{isSeeker ? 'For you' : 'Popular now'}</p>
            <h1 className="page-title" style={{ fontSize: 32 }}>
              {isSeeker ? (
                <>
                  Roles picked for your <em className="display-italic" style={{ color: 'var(--brand-700)' }}>profile.</em>
                </>
              ) : (
                'Roles worth a closer look'
              )}
            </h1>
            <p className="page-sub" style={{ maxWidth: 560 }}>
              {info.note ||
                'Every role is scored against your skills, experience, location and freshness — nothing hidden.'}
            </p>

            {isSeeker ? (
              <div className="row wrap gap-2 mt-5">
                <span className="tiny faint">Matching on:</span>
                {(user?.skills || []).length ? (
                  <>
                    {user.skills.slice(0, 7).map((skill) => (
                      <span key={skill} className="chip" style={{ background: 'var(--white)' }}>
                        {skill}
                      </span>
                    ))}
                    {user.skills.length > 7 ? <span className="tiny faint">+{user.skills.length - 7}</span> : null}
                  </>
                ) : (
                  <span className="small" style={{ color: 'var(--clay-600)' }}>
                    No skills added yet — add a few to sharpen your matches.
                  </span>
                )}
                <Link to="/profile" className="link-arrow">
                  <Pencil size={11} /> Edit
                </Link>
              </div>
            ) : (
              <Link to="/login" className={buttonClasses({ variant: 'primary', size: 'sm', className: 'mt-5' })}>
                Log in as a job seeker <ArrowRight size={13} />
              </Link>
            )}
          </div>

          {isSeeker && scores.length ? (
            <div className="average-match">
              <MatchRing score={average} size={54} stroke={4} />
              <div>
                <p className="small strong">Average match</p>
                <p className="tiny faint">across your top roles</p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="row between wrap gap-3 mt-6">
        <p className="small muted">
          <strong style={{ color: 'var(--ink)' }}>{jobs.length}</strong> {jobs.length === 1 ? 'role' : 'roles'}
          {info.personalized ? ' matched to you' : ''}
        </p>
        <div className="row gap-2">
          <Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            Browse all jobs
          </Link>
          {isSeeker ? (
            <Link to="/profile" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
              <UserRound size={13} /> Update profile
            </Link>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="card mt-6">
          <EmptyState
            icon={Wand2}
            title="Couldn’t load recommendations"
            description={error}
            action={
              <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                Browse all jobs
              </Link>
            }
          />
        </div>
      ) : loading ? (
        <div className="job-grid mt-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <JobCardSkeleton key={index} />
          ))}
        </div>
      ) : jobs.length ? (
        <div className="job-grid mt-5">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      ) : (
        <div className="card mt-6">
          <EmptyState
            icon={Sparkles}
            title="No matches yet"
            description={
              isSeeker
                ? 'Add a few skills and some experience detail to your profile, then check back.'
                : 'Sign in as a job seeker to get roles matched to your profile.'
            }
            action={
              <Link to={isSeeker ? '/profile' : '/login'} className={buttonClasses({ size: 'sm' })}>
                {isSeeker ? 'Complete your profile' : 'Log in'}
              </Link>
            }
          />
        </div>
      )}

      <div className="card mt-8" style={{ padding: 20, background: 'rgba(241,239,232,0.7)' }}>
        <div className="row gap-3" style={{ alignItems: 'flex-start' }}>
          <span className="cat-icon" style={{ background: 'var(--white)' }}>
            <Wand2 size={16} strokeWidth={1.8} />
          </span>
          <div>
            <h2 className="small strong">How ranking works</h2>
            <p className="tiny faint" style={{ marginTop: 4, maxWidth: 620, lineHeight: 1.6 }}>
              Each role gets a score out of 100. We never hide the reasons — open a role to see the skills that
              matched and what lifted it up.
            </p>
            <div className="row wrap gap-2 mt-3">
              {WEIGHTS.map((weight) => (
                <span key={weight.label} className="chip" style={{ background: 'var(--white)' }}>
                  {weight.label} <span className="faint">{weight.value}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
