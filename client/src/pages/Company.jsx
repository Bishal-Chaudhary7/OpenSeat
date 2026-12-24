import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Globe2,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import { Avatar, Badge, EmptyState, PageLoader, buttonClasses } from '../components/ui';

export default function Company() {
  const { id } = useParams();
  const { user } = useAuth();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    window.scrollTo({ top: 0 });

    api
      .get(`/users/${id}/public`)
      .then(({ data }) => {
        if (!active) return;
        setCompany(data.company);
        setJobs(data.jobs || []);
      })
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load this company.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, user?._id]);

  if (loading) return <PageLoader label="Opening company…" />;

  if (error || !company) {
    return (
      <div className="container page">
        <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
          <EmptyState
            icon={Building2}
            title="Company not found"
            description={error || 'This company page may have moved or no longer exists.'}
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

  const isEmployer = company.role === 'employer';
  const name = company.companyName || company.name;
  const isOwn = user?._id === String(company._id);

  return (
    <div className="container page">
      <Link to="/jobs" className="back-link">
        <ArrowLeft size={14} /> All jobs
      </Link>

      <div className="company-hero mt-4">
        <div className="company-head">
          <div className="company-head-main">
            <Avatar name={name} size="xl" shape="square" />
            <div className="grow">
              <p className="eyebrow">{isEmployer ? 'Company' : 'Candidate'}</p>
              <h1>{name}</h1>
              <div className="company-tags">
                {company.companyIndustry ? <Badge tone="brand">{company.companyIndustry}</Badge> : null}
                {company.companySize ? (
                  <Badge tone="neutral" dot="#a8a29e">
                    <Users size={11} /> {company.companySize}
                  </Badge>
                ) : null}
                {company.location ? (
                  <span className="tiny faint row gap-1">
                    <MapPin size={12} /> {company.location}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="head-actions">
              {isOwn ? (
                <Link to="/profile" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                  Edit profile
                </Link>
              ) : null}
              {company.companyWebsite ? (
                <a
                  href={company.companyWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                >
                  <Globe2 size={13} /> Website <ArrowUpRight size={12} />
                </a>
              ) : null}
            </div>
          </div>

          <div
            className="row wrap gap-5"
            style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}
          >
            <div>
              <p className="tiny faint">Open roles</p>
              <p className="small strong">{jobs.length}</p>
            </div>
            {company.createdAt ? (
              <div>
                <p className="tiny faint">On OpenSeat since</p>
                <p className="small strong">
                  {new Date(company.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            ) : null}
            {company.headline ? (
              <div>
                <p className="tiny faint">Focus</p>
                <p className="small strong">{company.headline}</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {company.companyAbout || company.bio ? (
        <section className="company-about card" style={{ padding: 24 }}>
          <div className="row gap-2" style={{ marginBottom: 10 }}>
            <Sparkles size={15} style={{ color: 'var(--brand-600)' }} />
            <h2 className="small strong">About {name}</h2>
          </div>
          <p style={{ whiteSpace: 'pre-line' }}>{company.companyAbout || company.bio}</p>
        </section>
      ) : null}

      {isEmployer ? (
        <section className="company-jobs">
          <div className="row between wrap gap-3">
            <h2>Open roles</h2>
            {jobs.length ? (
              <Link to="/jobs" className="link-arrow">
                Browse all jobs <ArrowUpRight size={12} />
              </Link>
            ) : null}
          </div>

          {jobs.length ? (
            <div className="job-grid">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <div className="card mt-4">
              <EmptyState
                icon={Building2}
                title="No open roles right now"
                description={`${name} isn’t hiring at the moment. Check back soon, or browse other teams on OpenSeat.`}
                action={
                  <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                    Browse jobs
                  </Link>
                }
              />
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
