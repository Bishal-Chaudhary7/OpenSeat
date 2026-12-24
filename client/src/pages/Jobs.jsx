import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, RotateCcw, Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import JobCard, { JobCardSkeleton } from '../components/JobCard';
import JobFilters, { countActiveFilters } from '../components/JobFilters';
import Pagination from '../components/Pagination';
import { Button, EmptyState, Modal, buttonClasses } from '../components/ui';
import { SALARY_OPTIONS } from '../lib/constants';
import { cn } from '../lib/utils';

export default function Jobs() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [keyword, setKeyword] = useState(searchParams.get('search') || '');
  const [locationInput, setLocationInput] = useState(searchParams.get('location') || '');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const paramsKey = searchParams.toString();

  useEffect(() => {
    setKeyword(searchParams.get('search') || '');
    setLocationInput(searchParams.get('location') || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  useEffect(() => {
    let active = true;
    api
      .get('/meta/categories')
      .then(({ data }) => active && setCategories(data.categories || []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    api
      .get(`/jobs?${paramsKey}`)
      .then(({ data }) => {
        if (cancelled) return;
        setJobs(data.jobs || []);
        setMeta({ total: data.total || 0, pages: data.pages || 1, page: data.page || 1 });
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load jobs.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [paramsKey, user?._id, reloadKey]);

  const filters = {
    type: (searchParams.get('type') || '').split(',').filter(Boolean),
    level: (searchParams.get('level') || '').split(',').filter(Boolean),
    remote: searchParams.get('remote') === 'true',
    minSalary: searchParams.get('minSalary') || '',
    category: searchParams.get('category') || '',
  };
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;
  const activeCount = countActiveFilters(filters);

  const updateParams = (updates, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      const empty =
        value === undefined ||
        value === null ||
        value === '' ||
        value === false ||
        (Array.isArray(value) && value.length === 0);
      if (empty) next.delete(key);
      else next.set(key, Array.isArray(value) ? value.join(',') : String(value));
    });
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    updateParams({ search: keyword.trim(), location: locationInput.trim() });
  };

  const handleFilterChange = (key, value) => updateParams({ [key]: value });

  const clearAll = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setKeyword('');
    setLocationInput('');
  };

  const selectCategory = (slug) => {
    updateParams({ category: filters.category === slug ? '' : slug });
  };

  const activeChips = [
    ...filters.type.map((value) => ({
      key: `type-${value}`,
      label: value,
      remove: () => updateParams({ type: filters.type.filter((item) => item !== value) }),
    })),
    ...filters.level.map((value) => ({
      key: `level-${value}`,
      label: value,
      remove: () => updateParams({ level: filters.level.filter((item) => item !== value) }),
    })),
    ...(filters.remote ? [{ key: 'remote', label: 'Remote', remove: () => updateParams({ remote: '' }) }] : []),
    ...(filters.minSalary
      ? [
          {
            key: 'salary',
            label: SALARY_OPTIONS.find((option) => option.value === filters.minSalary)?.label || 'Salary',
            remove: () => updateParams({ minSalary: '' }),
          },
        ]
      : []),
    ...(filters.category
      ? [
          {
            key: 'category',
            label: categories.find((item) => item.slug === filters.category)?.name || filters.category,
            remove: () => updateParams({ category: '' }),
          },
        ]
      : []),
  ];

  const filterPanel = (
    <JobFilters filters={filters} onChange={handleFilterChange} onClear={clearAll} activeCount={activeCount} />
  );

  return (
    <div>
      <section className="jobs-hero">
        <div className="container jobs-hero-inner">
          <p className="eyebrow">Job board</p>
          <h1 className="jobs-title">
            Find your next <em>role.</em>
          </h1>
          <p className="jobs-sub">
            Search open roles, then filter by what actually matters to you. Every job shows a match score when
            you’re signed in.
          </p>

          <form onSubmit={handleSearch} className="search-bar">
            <div className="search-field">
              <Search size={16} />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Role, skill or company"
                aria-label="Search roles"
              />
            </div>
            <div className="search-split" />
            <div className="search-field">
              <MapPin size={16} />
              <input
                value={locationInput}
                onChange={(event) => setLocationInput(event.target.value)}
                placeholder="City or remote"
                aria-label="Location"
              />
            </div>
            <Button type="submit" size="md">
              Search
            </Button>
          </form>

          <div className="category-strip no-scrollbar">
            <button
              type="button"
              onClick={() => updateParams({ category: '' })}
              className={cn('cat-pill', !filters.category && 'active')}
            >
              All roles
            </button>
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => selectCategory(category.slug)}
                className={cn('cat-pill', filters.category === category.slug && 'active')}
              >
                {category.name}
                <span className="count">{category.count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container jobs-layout">
        <aside className="filters-sidebar">
          <div className="filters-card">{filterPanel}</div>
        </aside>

        <div className="jobs-main">
          <div className="jobs-toolbar">
            <p className="jobs-count">
              {loading ? (
                'Looking for roles…'
              ) : (
                <>
                  <strong>{meta.total}</strong> {meta.total === 1 ? 'role' : 'roles'}
                  {searchParams.get('search') ? <> for “{searchParams.get('search')}”</> : null}
                </>
              )}
            </p>

            <div className="toolbar-actions">
              <button type="button" onClick={() => setFiltersOpen(true)} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'filters-trigger' })}>
                <SlidersHorizontal size={14} />
                Filters
                {activeCount > 0 ? <span className="count">{activeCount}</span> : null}
              </button>

              <label className="sort-label">
                <span>Sort</span>
                <select
                  value={sort}
                  onChange={(event) => updateParams({ sort: event.target.value })}
                  className="sort-select"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="salary">Highest salary</option>
                </select>
              </label>
            </div>
          </div>

          {activeChips.length ? (
            <div className="filter-chips">
              {activeChips.map((chip) => (
                <span key={chip.key} className="filter-chip">
                  {chip.label}
                  <button type="button" onClick={chip.remove} aria-label={`Remove ${chip.label} filter`}>
                    <X size={11} />
                  </button>
                </span>
              ))}
              <button type="button" onClick={clearAll} className="clear">
                Clear all
              </button>
            </div>
          ) : null}

          {error ? (
            <div className="card">
              <EmptyState
                icon={SearchX}
                title="Couldn’t load roles"
                description={error}
                action={
                  <Button size="sm" variant="secondary" leftIcon={RotateCcw} onClick={() => setReloadKey((key) => key + 1)}>
                    Try again
                  </Button>
                }
              />
            </div>
          ) : loading ? (
            <div className="job-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <JobCardSkeleton key={index} />
              ))}
            </div>
          ) : jobs.length ? (
            <>
              <div className="job-grid">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>
              <Pagination
                page={page}
                pages={meta.pages}
                onChange={(nextPage) => {
                  updateParams({ page: nextPage === 1 ? '' : String(nextPage) }, { resetPage: false });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          ) : (
            <div className="card">
              <EmptyState
                icon={SearchX}
                title="No roles match those filters"
                description="Try widening your search, removing a filter, or exploring a different category."
                action={
                  <Button variant="secondary" size="sm" leftIcon={X} onClick={clearAll}>
                    Clear filters
                  </Button>
                }
              />
            </div>
          )}
        </div>
      </div>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter roles"
        description="Narrow things down to what fits."
        footer={
          <Button className="btn--block" onClick={() => setFiltersOpen(false)}>
            Show {loading ? '' : meta.total} {meta.total === 1 ? 'role' : 'roles'}
          </Button>
        }
      >
        {filterPanel}
      </Modal>
    </div>
  );
}
