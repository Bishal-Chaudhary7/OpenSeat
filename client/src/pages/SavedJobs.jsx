import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Search } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import JobCard, { JobCardSkeleton } from '../components/JobCard';
import { buttonClasses, EmptyState } from '../components/ui';

export default function SavedJobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get('/jobs/saved')
      .then(({ data }) => active && setJobs(data.jobs || []))
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load saved jobs.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [user?._id]);

  const handleSaveChange = (jobId, saved) => {
    if (!saved) setJobs((list) => list.filter((job) => job._id !== jobId));
  };

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Saved</p>
          <h1 className="page-title">Roles to come back to</h1>
          <p className="page-sub">Keep a short list of roles worth a second look.</p>
        </div>
        <Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Browse jobs <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="job-grid mt-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <JobCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="card mt-6">
          <EmptyState
            icon={Bookmark}
            title="Couldn’t load saved roles"
            description={error}
            action={
              <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                Browse jobs
              </Link>
            }
          />
        </div>
      ) : jobs.length ? (
        <>
          <p className="tiny faint mt-6">
            {jobs.length} saved {jobs.length === 1 ? 'role' : 'roles'}
          </p>
          <div className="job-grid mt-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} onSaveChange={(saved) => handleSaveChange(job._id, saved)} />
            ))}
          </div>
        </>
      ) : (
        <div className="card mt-6">
          <EmptyState
            icon={Search}
            title="Nothing saved yet"
            description="Tap the bookmark on any role to keep it here for later. No pressure, no notifications."
            action={
              <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>
                Explore roles
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
