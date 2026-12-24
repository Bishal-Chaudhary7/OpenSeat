import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Briefcase, CheckCircle2, Info, Save, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, Field, Input, PageLoader, Select, TagInput, Textarea, Toggle, buttonClasses } from '../components/ui';
import { JOB_LEVELS, JOB_TYPES } from '../lib/constants';
import { yearLabel } from '../lib/utils';

const EMPTY = {
  title: '',
  location: '',
  remote: false,
  type: 'Full-time',
  level: 'Mid level',
  minExperience: '0',
  salaryMin: '',
  salaryMax: '',
  currency: 'USD',
  description: '',
  responsibilities: '',
  requirements: '',
  skills: [],
  status: 'open',
};

export default function JobForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) {
      setForm(EMPTY);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/jobs/${id}`)
      .then(({ data }) => {
        if (!active) return;
        const job = data.job;
        const employerId = job.employer?._id || job.employer;
        if (String(employerId) !== String(user?._id)) {
          setError('You can only edit your own job posts.');
          return;
        }
        setForm({
          title: job.title || '',
          location: job.location || '',
          remote: Boolean(job.remote),
          type: job.type || 'Full-time',
          level: job.level || 'Mid level',
          minExperience: String(job.minExperience ?? 0),
          salaryMin: job.salaryMin ? String(job.salaryMin) : '',
          salaryMax: job.salaryMax ? String(job.salaryMax) : '',
          currency: job.currency || 'USD',
          description: job.description || '',
          responsibilities: (job.responsibilities || []).join('\n'),
          requirements: (job.requirements || []).join('\n'),
          skills: job.skills || [],
          status: job.status || 'open',
        });
      })
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load this job.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, editing, user?._id]);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.title.trim() || !form.location.trim() || !form.description.trim()) {
      setError('Add a title, location and description before publishing.');
      return;
    }
    if (form.salaryMin && form.salaryMax && Number(form.salaryMax) < Number(form.salaryMin)) {
      setError('The maximum salary should be greater than the minimum.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        minExperience: Number(form.minExperience) || 0,
        salaryMin: Number(form.salaryMin) || 0,
        salaryMax: Number(form.salaryMax) || 0,
        responsibilities: form.responsibilities,
        requirements: form.requirements,
        skills: form.skills,
      };
      const { data } = editing ? await api.patch(`/jobs/${id}`, payload) : await api.post('/jobs', payload);
      toast.success(editing ? 'Job updated.' : 'Job published.');
      navigate(editing ? `/jobs/${data.job._id}` : '/employer');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save this job.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Opening the job editor…" />;

  return (
    <div className="container page">
      <Link to="/employer" className="back-link">
        <ArrowLeft size={14} /> Back to dashboard
      </Link>

      <div className="page-head" style={{ marginTop: 16 }}>
        <div>
          <p className="eyebrow">{editing ? 'Edit role' : 'New role'}</p>
          <h1 className="page-title">{editing ? 'Update this role' : 'Post a new role'}</h1>
          <p className="page-sub">
            Clear, specific roles attract people who actually fit — and save everyone time.
          </p>
        </div>
        <Link to="/employer" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Cancel
        </Link>
      </div>

      {error ? (
        <div className="form-error">
          <AlertCircle size={15} />
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="form-layout">
        <div className="form-main">
          <section className="card form-section">
            <h2>The basics</h2>
            <p>Give candidates the essentials at a glance.</p>
            <div className="form-grid">
              <Field label="Job title" htmlFor="job-title" required>
                <Input
                  id="job-title"
                  value={form.title}
                  onChange={update('title')}
                  placeholder="Senior Frontend Engineer"
                  maxLength={140}
                />
              </Field>

              <div className="form-grid--2" style={{ marginTop: 0 }}>
                <Field label="Location" htmlFor="job-location" required>
                  <Input
                    id="job-location"
                    value={form.location}
                    onChange={update('location')}
                    placeholder="Remote · New York, NY"
                    maxLength={120}
                  />
                </Field>
                <Field label="Currency" htmlFor="job-currency">
                  <Select id="job-currency" value={form.currency} onChange={update('currency')}>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD ($)</option>
                  </Select>
                </Field>
              </div>

              <div style={{ marginTop: 4 }}>
                <Toggle
                  id="job-remote"
                  label="Remote friendly"
                  description="Candidates can work from anywhere"
                  checked={form.remote}
                  onChange={(checked) => setForm((prev) => ({ ...prev, remote: checked }))}
                />
              </div>

              <div className="form-grid--2" style={{ marginTop: 0 }}>
                <Field label="Job type" htmlFor="job-type">
                  <Select id="job-type" value={form.type} onChange={update('type')}>
                    {JOB_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Experience level" htmlFor="job-level">
                  <Select id="job-level" value={form.level} onChange={update('level')}>
                    {JOB_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label="Years of experience" htmlFor="job-experience" hint="Minimum years you’d like candidates to have.">
                <Input
                  id="job-experience"
                  type="number"
                  min="0"
                  max="40"
                  value={form.minExperience}
                  onChange={update('minExperience')}
                />
              </Field>
            </div>
          </section>

          <section className="card form-section">
            <h2>The description</h2>
            <p>What will this person actually do?</p>
            <div className="form-grid">
              <Field label="About the role" htmlFor="job-description" required>
                <Textarea
                  id="job-description"
                  rows={7}
                  value={form.description}
                  onChange={update('description')}
                  placeholder="Describe the team, the product, and why this role matters right now."
                  maxLength={12000}
                />
              </Field>

              <Field
                label="Responsibilities"
                htmlFor="job-responsibilities"
                hint="One per line. These become a clean bulleted list."
              >
                <Textarea
                  id="job-responsibilities"
                  rows={4}
                  value={form.responsibilities}
                  onChange={update('responsibilities')}
                  placeholder={'Build and ship customer-facing features\nPartner with design and product\nImprove performance and accessibility'}
                />
              </Field>

              <Field
                label="Requirements"
                htmlFor="job-requirements"
                hint="One per line. Keep it to what truly matters."
              >
                <Textarea
                  id="job-requirements"
                  rows={4}
                  value={form.requirements}
                  onChange={update('requirements')}
                  placeholder={'4+ years with React\nStrong CSS and accessibility fundamentals\nCare for clean, tested code'}
                />
              </Field>
            </div>
          </section>

          <section className="card form-section">
            <h2>Skills & compensation</h2>
            <p>Skills power the matching engine. Salary builds trust.</p>
            <div className="form-grid">
              <Field label="Skills" htmlFor="job-skills" hint="Press Enter after each skill. Up to 40.">
                <TagInput
                  value={form.skills}
                  onChange={(skills) => setForm((prev) => ({ ...prev, skills }))}
                  placeholder="React, TypeScript, CSS…"
                  max={40}
                  ariaLabel="Job skills"
                />
              </Field>

              <div className="split-fields">
                <Field label="Minimum salary" htmlFor="job-salary-min">
                  <Input
                    id="job-salary-min"
                    type="number"
                    min="0"
                    value={form.salaryMin}
                    onChange={update('salaryMin')}
                    placeholder="90000"
                  />
                </Field>
                <Field label="Maximum salary" htmlFor="job-salary-max">
                  <Input
                    id="job-salary-max"
                    type="number"
                    min="0"
                    value={form.salaryMax}
                    onChange={update('salaryMax')}
                    placeholder="130000"
                  />
                </Field>
              </div>

              {form.status === 'closed' ? (
                <div className="alert alert--warn">
                  <Info size={14} />
                  This role is closed. It stays visible to you but won’t accept new applications.
                </div>
              ) : null}
            </div>
          </section>

          <div className="form-actions">
            <p className="tiny faint">You can edit or close this role at any time.</p>
            <div className="row gap-2">
              <Link to="/employer" className={buttonClasses({ variant: 'secondary', size: 'md' })}>
                Cancel
              </Link>
              <Button type="submit" loading={saving} leftIcon={Save}>
                {editing ? 'Save changes' : 'Publish role'}
              </Button>
            </div>
          </div>
        </div>

        <aside className="form-side">
          <div className="card aside-panel">
            <span className="cat-icon" style={{ background: 'var(--brand-50)', color: 'var(--brand-700)' }}>
              <Briefcase size={17} strokeWidth={1.7} />
            </span>
            <h2 className="mt-3" style={{ fontSize: 14 }}>Live preview</h2>
            <p className="small strong mt-2">{form.title || 'Your job title'}</p>
            <p className="tiny faint">{form.location || 'Location'}</p>
            <div className="row wrap gap-2 mt-3">
              <span className="chip">{form.type}</span>
              <span className="chip">{form.level}</span>
              {form.remote ? <span className="chip chip--brand">Remote</span> : null}
            </div>
            <p className="tiny muted mt-3">{yearLabel(Number(form.minExperience) || 0)}</p>
            {form.skills.length ? (
              <div className="row wrap gap-2 mt-3">
                {form.skills.slice(0, 6).map((skill) => (
                  <span key={skill} className="chip">
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="card aside-panel">
            <div className="row gap-2">
              <Sparkles size={16} style={{ color: 'var(--brand-600)' }} />
              <h2 style={{ marginTop: 0 }}>A better post</h2>
            </div>
            <ul className="checklist" style={{ marginTop: 12 }}>
              {[
                'Specific responsibilities beat vague titles',
                'A salary range nearly doubles applications',
                'List skills candidates can actually self-check',
                'Say whether remote is truly flexible',
              ].map((tip) => (
                <CheckCircle2Row key={tip} text={tip} />
              ))}
            </ul>
          </div>

          <div className="card aside-panel">
            <p className="eyebrow">Posting as</p>
            <p className="small strong mt-2">{user?.companyName || user?.name}</p>
            <p className="tiny faint">{user?.companyIndustry || 'Hiring on OpenSeat'}</p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function CheckCircle2Row({ text }) {
  return (
    <li className="done">
      <CheckCircle2 size={14} />
      <span>{text}</span>
    </li>
  );
}
