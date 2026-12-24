import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Code2,
  Compass,
  MapPin,
  Megaphone,
  Monitor,
  PenTool,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import JobCard, { JobCardSkeleton } from '../components/JobCard';
import { Avatar, buttonClasses, EmptyState, MatchRing, Skeleton } from '../components/ui';

const CATEGORY_ICONS = {
  engineering: Code2,
  design: PenTool,
  data: BarChart3,
  product: Compass,
  marketing: Megaphone,
};

const POPULAR_SEARCHES = [
  { label: 'Remote', to: '/jobs?remote=true' },
  { label: 'Frontend', to: '/jobs?search=frontend' },
  { label: 'Design', to: '/jobs?category=design' },
  { label: 'Data & AI', to: '/jobs?category=data' },
  { label: 'Product', to: '/jobs?category=product' },
];

const STEPS = [
  {
    number: '01',
    title: 'Build a profile worth sharing',
    text: 'Add your skills, experience and the kind of work that energizes you. One thoughtful profile does the heavy lifting.',
  },
  {
    number: '02',
    title: 'Get matched, not flooded',
    text: 'Our matching engine scores every open role against your profile — skills, role fit, location, experience and freshness.',
  },
  {
    number: '03',
    title: 'Apply with intent',
    text: 'See why a role fits, save the ones worth a second look, and track every application in one quiet place.',
  },
];

export default function Home() {
  const { user, isSeeker } = useAuth();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationInfo, setRecommendationInfo] = useState({ title: '', note: '', personalized: false });
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.allSettled([api.get('/recommendations?limit=3'), api.get('/meta/stats'), api.get('/meta/categories')]).then(
      ([recs, statsResult, categoriesResult]) => {
        if (!active) return;
        if (recs.status === 'fulfilled') {
          setRecommendations(recs.value.data.jobs || []);
          setRecommendationInfo({
            title: recs.value.data.title || '',
            note: recs.value.data.note || '',
            personalized: recs.value.data.personalized,
          });
        }
        if (statsResult.status === 'fulfilled') setStats(statsResult.value.data);
        if (categoriesResult.status === 'fulfilled') setCategories(categoriesResult.value.data.categories || []);
      }
    ).finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [user?._id]);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('search', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const statsItems = [
    { value: stats?.openJobs ?? '—', label: 'open roles' },
    { value: stats?.companies ?? '—', label: 'hiring teams' },
    { value: stats?.seekers ?? '—', label: 'candidates' },
    { value: stats?.applications ?? '—', label: 'applications sent' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <span className="hero-glow hero-glow--one" aria-hidden="true" />
        <span className="hero-glow hero-glow--two" aria-hidden="true" />

        <div className="container hero-inner">
          <div className="animate-fade-up">
            <span className="hero-pill">
              <Sparkles size={13} />
              {isSeeker ? 'Personalized for your skills' : 'A job portal that actually matches'}
            </span>

            <h1 className="hero-title">
              Find work that <em>fits</em> your life.
            </h1>

            <p className="hero-sub">
              OpenSeat learns what you’re good at, then brings the right roles to you. Less scrolling, fewer shots
              in the dark — more applying with intent.
            </p>

            <form onSubmit={handleSearch} className="search-bar">
              <div className="search-field">
                <Search size={17} strokeWidth={1.8} />
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Role, skill or company"
                  aria-label="Search roles"
                />
              </div>
              <div className="search-split" />
              <div className="search-field">
                <MapPin size={17} strokeWidth={1.8} />
                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="City or remote"
                  aria-label="Location"
                />
              </div>
              <button type="submit" className={buttonClasses({ variant: 'primary', size: 'md' })}>
                Search jobs
              </button>
            </form>

            <div className="popular">
              <span>Popular:</span>
              {POPULAR_SEARCHES.map((item) => (
                <Link key={item.label} to={item.to}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="hero-visual">
            <div className="hero-frame" aria-hidden="true" />
            <div className="hero-card">
              <div className="hero-card-head">
                <div>
                  <p className="eyebrow">{isSeeker ? 'Matched for you' : 'Popular right now'}</p>
                  <p>{isSeeker ? 'Based on your profile' : 'What candidates are looking at'}</p>
                </div>
                <span className="hero-card-icon">
                  <Sparkles size={16} strokeWidth={1.8} />
                </span>
              </div>

              <div className="hero-list">
                {loading ? (
                  [0, 1, 2].map((index) => (
                    <div key={index} className="hero-job">
                      <Skeleton style={{ width: 32, height: 32, borderRadius: 9 }} />
                      <div className="hero-job-text">
                        <Skeleton style={{ height: 12, width: '66%' }} />
                        <Skeleton style={{ height: 10, width: '33%', marginTop: 6 }} />
                      </div>
                    </div>
                  ))
                ) : recommendations.length ? (
                  recommendations.slice(0, 3).map((job) => (
                    <Link key={job._id} to={`/jobs/${job._id}`} className="hero-job">
                      <Avatar name={job.company} size="sm" shape="square" />
                      <div className="hero-job-text">
                        <strong>{job.title}</strong>
                        <small>
                          {job.company} · {job.location}
                        </small>
                      </div>
                      {job.match?.score != null ? (
                        <MatchRing score={job.match.score} size={38} stroke={3} />
                      ) : (
                        <ArrowUpRight size={15} className="faint" />
                      )}
                    </Link>
                  ))
                ) : (
                  <p className="faint small" style={{ padding: 16, textAlign: 'center' }}>
                    Fresh roles are on their way.
                  </p>
                )}
              </div>

              <Link to="/recommended" className="hero-cta">
                See all matches <ArrowRight size={13} />
              </Link>
            </div>

            <div className="hero-note">
              <span>
                <CheckCircle2 size={14} />
              </span>
              <p>Only roles that fit your profile — no noise.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-strip">
        <div className="container stats-grid">
          {statsItems.map((item) => (
            <div key={item.label} className="stat-item">
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      <section className="container section">
        <div className="section-head">
          <div>
            <p className="eyebrow">{isSeeker ? 'Picked for you' : 'Fresh on OpenSeat'}</p>
            <h2 className="section-title">Roles worth a closer look</h2>
            <p className="section-sub">
              {recommendationInfo.note ||
                'A shortlist shaped by skills, experience and location — updated as roles are posted.'}
            </p>
          </div>
          <Link
            to="/jobs"
            className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'hide-mobile' })}
          >
            Browse all jobs <ArrowRight size={14} />
          </Link>
        </div>

        <div className="job-grid home-job-grid mt-8">
          {loading
            ? [0, 1, 2].map((index) => <JobCardSkeleton key={index} />)
            : recommendations.map((job) => <JobCard key={job._id} job={job} />)}
        </div>

        {!loading && !recommendations.length ? (
          <div className="card mt-8">
            <EmptyState
              icon={Sparkles}
              title="No matches yet"
              description="Add a few skills to your profile and we’ll start surfacing roles that fit."
              action={
                <Link to={user ? '/profile' : '/register'} className={buttonClasses({ size: 'sm' })}>
                  {user ? 'Complete your profile' : 'Create an account'}
                </Link>
              }
            />
          </div>
        ) : null}
      </section>

      {/* Categories */}
      <section className="section section--cream">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Explore</p>
              <h2 className="section-title">
                Find your kind of <em>work.</em>
              </h2>
            </div>
            <Link to="/jobs?remote=true" className="cat-pill">
              <Monitor size={14} /> Remote-friendly roles <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className="cat-grid home-cat-grid">
            {categories.length
              ? categories.map((category) => {
                  const Icon = CATEGORY_ICONS[category.slug] || Compass;
                  return (
                    <Link key={category.slug} to={`/jobs?category=${category.slug}`} className="cat-card">
                      <span className="cat-icon">
                        <Icon size={17} strokeWidth={1.7} />
                      </span>
                      <strong>{category.name}</strong>
                      <small>{category.description}</small>
                      <span className="cat-meta">
                        {category.count} open {category.count === 1 ? 'role' : 'roles'}
                        <ArrowUpRight size={13} />
                      </span>
                    </Link>
                  );
                })
              : [0, 1, 2, 3, 4].map((index) => (
                  <div key={index} className="cat-card">
                    <Skeleton style={{ width: 36, height: 36, borderRadius: 12 }} />
                    <Skeleton style={{ height: 14, width: '66%', marginTop: 16 }} />
                    <Skeleton style={{ height: 10, width: '100%', marginTop: 8 }} />
                    <Skeleton style={{ height: 10, width: '50%', marginTop: 6 }} />
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container section">
        <div style={{ maxWidth: 560 }}>
          <p className="eyebrow">How it works</p>
          <h2 className="section-title">
            A calmer way to <em>job hunt.</em>
          </h2>
          <p className="section-sub">
            No black-box algorithms. Every recommendation shows you why it appeared — and what to do next.
          </p>
        </div>

        <div className="steps">
          {STEPS.map((step) => (
            <div key={step.number} className="step">
              <p className="step-num">{step.number}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Employer CTA */}
      <section className="container" style={{ paddingBottom: 16 }}>
        <div className="employer-cta">
          <div className="cta-inner">
            <div>
              <p className="cta-kicker">For employers</p>
              <h2 className="cta-title">
                Hiring? Meet someone who <em>fits.</em>
              </h2>
              <p className="cta-text">
                Post a role in minutes and reach candidates whose skills actually line up. Review applications,
                shortlist, and move people forward — all in one place.
              </p>
              <div className="cta-actions">
                <Link to="/register?role=employer" className={buttonClasses({ variant: 'white', size: 'md' })}>
                  Start hiring <ArrowRight size={15} />
                </Link>
                <Link to="/login" className={buttonClasses({ variant: 'outlineLight', size: 'md' })}>
                  Log in
                </Link>
              </div>
            </div>

            <div className="cta-perks">
              {[
                { icon: Users, text: 'Reach candidates with matching skills' },
                { icon: CheckCircle2, text: 'A clear pipeline from applied to hired' },
                { icon: Sparkles, text: 'No recruiter fees, no noise' },
              ].map((item) => (
                <div key={item.text} className="perk">
                  <item.icon size={15} strokeWidth={1.7} />
                  {item.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
