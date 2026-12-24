import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  Building2,
  Check,
  Globe2,
  MapPin,
  Save,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Avatar,
  Button,
  Field,
  Input,
  ProgressBar,
  Select,
  TagInput,
  Textarea,
  buttonClasses,
} from '../components/ui';
import { profileCompleteness } from '../lib/profile';
import { cn } from '../lib/utils';

const COMPANY_SIZES = ['1–10', '11–50', '51–200', '201–500', '501–1000', '1000+'];

function Checklist({ checks }) {
  return (
    <ul className="checklist">
      {checks.map((check) => (
        <li key={check.key} className={check.done ? 'done' : 'todo'}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 16,
              height: 16,
              flexShrink: 0,
              borderRadius: 999,
              background: check.done ? '#dde9e1' : 'transparent',
              border: check.done ? 'none' : '1px solid #e6e2d9',
              color: check.done ? '#365b4a' : 'transparent',
            }}
          >
            <Check size={11} strokeWidth={3} />
          </span>
          <span>{check.label}</span>
        </li>
      ))}
    </ul>
  );
}

function employerChecks(user = {}) {
  const checks = [
    { key: 'companyName', label: 'Add your company name', weight: 20, done: Boolean(user.companyName) },
    { key: 'companyIndustry', label: 'Add your industry', weight: 20, done: Boolean(user.companyIndustry) },
    { key: 'companySize', label: 'Add your team size', weight: 20, done: Boolean(user.companySize) },
    { key: 'companyAbout', label: 'Write about the company', weight: 25, done: Boolean(user.companyAbout) },
    { key: 'companyWebsite', label: 'Link your website', weight: 15, done: Boolean(user.companyWebsite) },
  ];
  const percent = checks.reduce((total, check) => total + (check.done ? check.weight : 0), 0);
  return { percent, missing: checks.filter((c) => !c.done).map((c) => c.label), checks };
}

export default function Profile() {
  const { user, isEmployer, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    headline: user?.headline || '',
    bio: user?.bio || '',
    location: user?.location || '',
    phone: user?.phone || '',
    website: user?.website || '',
    skills: user?.skills || [],
    experienceYears: user?.experienceYears ?? '',
    resumeUrl: user?.resumeUrl || '',
    companyName: user?.companyName || '',
    companyWebsite: user?.companyWebsite || '',
    companySize: user?.companySize || '',
    companyIndustry: user?.companyIndustry || '',
    companyAbout: user?.companyAbout || '',
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      headline: user.headline || '',
      bio: user.bio || '',
      location: user.location || '',
      phone: user.phone || '',
      website: user.website || '',
      skills: user.skills || [],
      experienceYears: user.experienceYears ?? '',
      resumeUrl: user.resumeUrl || '',
      companyName: user.companyName || '',
      companyWebsite: user.companyWebsite || '',
      companySize: user.companySize || '',
      companyIndustry: user.companyIndustry || '',
      companyAbout: user.companyAbout || '',
    });
  }, [user?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const completeness = useMemo(
    () => (isEmployer ? employerChecks(form) : profileCompleteness(form)),
    [form, isEmployer]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Your name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', {
        ...form,
        experienceYears: Number(form.experienceYears) || 0,
      });
      updateUser(data.user);
      toast.success('Profile saved.');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save your profile.'));
    } finally {
      setSaving(false);
    }
  };

  const displayName = isEmployer ? form.companyName || form.name : form.name;

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{isEmployer ? 'Company profile' : 'Your profile'}</p>
          <h1 className="page-title">{isEmployer ? 'Tell candidates about your team' : 'Make your profile work harder'}</h1>
          <p className="page-sub">
            {isEmployer
              ? 'A clear company story helps the right people picture themselves here.'
              : 'A complete profile sharpens your matches and helps employers reply faster.'}
          </p>
        </div>
        {isEmployer ? (
          <Link to="/employer" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            Back to dashboard
          </Link>
        ) : (
          <Link to="/dashboard" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            Back to dashboard
          </Link>
        )}
      </div>

      {error ? (
        <div className="form-error">
          <AlertCircle size={15} />
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="profile-layout">
        <div className="profile-main">
          <section className="card form-section">
            <h2>The basics</h2>
            <p>{isEmployer ? 'Who you are and where candidates can find you.' : 'A few details so people know who they’re talking to.'}</p>
            <div className="form-grid">
              <div className="form-grid--2" style={{ marginTop: 0 }}>
                <Field label={isEmployer ? 'Your name' : 'Full name'} htmlFor="profile-name" required>
                  <Input id="profile-name" value={form.name} onChange={update('name')} maxLength={80} />
                </Field>
                <Field label="Location" htmlFor="profile-location">
                  <Input
                    id="profile-location"
                    value={form.location}
                    onChange={update('location')}
                    placeholder="City, Country"
                    maxLength={120}
                  />
                </Field>
              </div>

              {isEmployer ? (
                <Field label="Company name" htmlFor="profile-company" required>
                  <Input
                    id="profile-company"
                    value={form.companyName}
                    onChange={update('companyName')}
                    placeholder="Acme Labs"
                    maxLength={120}
                  />
                </Field>
              ) : (
                <Field label="Headline" htmlFor="profile-headline" hint="One line that captures what you do best.">
                  <Input
                    id="profile-headline"
                    value={form.headline}
                    onChange={update('headline')}
                    placeholder="Frontend engineer · React & design systems"
                    maxLength={140}
                  />
                </Field>
              )}

              <div className="form-grid--2" style={{ marginTop: 0 }}>
                <Field label="Phone" htmlFor="profile-phone">
                  <Input
                    id="profile-phone"
                    value={form.phone}
                    onChange={update('phone')}
                    placeholder="Optional"
                    maxLength={40}
                  />
                </Field>
                <Field label="Website" htmlFor="profile-website">
                  <Input
                    id="profile-website"
                    type="url"
                    value={form.website}
                    onChange={update('website')}
                    placeholder="https://…"
                  />
                </Field>
              </div>
            </div>
          </section>

          {isEmployer ? (
            <section className="card form-section">
              <h2>About the company</h2>
              <p>Help candidates understand the mission, the team and how you work.</p>
              <div className="form-grid">
                <div className="form-grid--2" style={{ marginTop: 0 }}>
                  <Field label="Industry" htmlFor="profile-industry">
                    <Input
                      id="profile-industry"
                      value={form.companyIndustry}
                      onChange={update('companyIndustry')}
                      placeholder="Design software"
                      maxLength={120}
                    />
                  </Field>
                  <Field label="Team size" htmlFor="profile-size">
                    <Select id="profile-size" value={form.companySize} onChange={update('companySize')}>
                      <option value="">Select team size</option>
                      {COMPANY_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size} people
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <Field label="Company website" htmlFor="profile-company-website">
                  <Input
                    id="profile-company-website"
                    type="url"
                    value={form.companyWebsite}
                    onChange={update('companyWebsite')}
                    placeholder="https://…"
                  />
                </Field>

                <Field label="About the company" htmlFor="profile-company-about">
                  <Textarea
                    id="profile-company-about"
                    rows={6}
                    value={form.companyAbout}
                    onChange={update('companyAbout')}
                    placeholder="What does your company build? What kind of people thrive there?"
                    maxLength={3000}
                  />
                </Field>
              </div>
            </section>
          ) : (
            <section className="card form-section">
              <h2>About you</h2>
              <p>This is what the matching engine reads most closely.</p>
              <div className="form-grid">
                <Field label="Bio" htmlFor="profile-bio">
                  <Textarea
                    id="profile-bio"
                    rows={6}
                    value={form.bio}
                    onChange={update('bio')}
                    placeholder="A short paragraph on your experience, strengths and what you’re looking for next."
                    maxLength={2000}
                  />
                </Field>

                <Field label="Skills" htmlFor="profile-skills" hint="Press Enter after each skill. At least 3 sharpens your matches.">
                  <TagInput
                    value={form.skills}
                    onChange={(skills) => setForm((prev) => ({ ...prev, skills }))}
                    placeholder="React, TypeScript, CSS…"
                    max={30}
                    ariaLabel="Your skills"
                  />
                </Field>

                <div className="form-grid--2" style={{ marginTop: 0 }}>
                  <Field label="Years of experience" htmlFor="profile-experience">
                    <Input
                      id="profile-experience"
                      type="number"
                      min="0"
                      max="60"
                      value={form.experienceYears}
                      onChange={update('experienceYears')}
                      placeholder="4"
                    />
                  </Field>
                  <Field label="Resume link" htmlFor="profile-resume">
                    <Input
                      id="profile-resume"
                      type="url"
                      value={form.resumeUrl}
                      onChange={update('resumeUrl')}
                      placeholder="https://…"
                    />
                  </Field>
                </div>
              </div>
            </section>
          )}

          <div className="form-actions">
            <p className="tiny faint">Changes are visible to employers as soon as you save.</p>
            <Button type="submit" loading={saving} leftIcon={Save}>
              Save profile
            </Button>
          </div>
        </div>

        <aside className="profile-side">
          <div className="card profile-summary">
            <Avatar name={isEmployer ? form.companyName || form.name : form.name} size="xl" shape={isEmployer ? 'square' : 'circle'} />
            <h2>{displayName || 'Your name'}</h2>
            <p className="headline">
              {isEmployer ? form.companyIndustry || 'Hiring on OpenSeat' : form.headline || 'Add a headline to stand out'}
            </p>
            {form.location ? (
              <span className="location">
                <MapPin size={12} /> {form.location}
              </span>
            ) : null}
            <span className="role-pill">{isEmployer ? 'Employer' : 'Job seeker'}</span>

            {!isEmployer && form.bio ? <p className="profile-bio">{form.bio}</p> : null}

            {!isEmployer && form.skills.length ? (
              <div className="profile-skills">
                {form.skills.slice(0, 10).map((skill) => (
                  <span key={skill} className="chip">
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}

            {isEmployer ? (
              <Link to={`/company/${user?._id}`} className={cn(buttonClasses({ variant: 'secondary', size: 'sm', className: 'btn--block' }), 'mt-4')}>
                <Building2 size={13} /> View public page
              </Link>
            ) : null}
          </div>

          <div className="card aside-panel">
            <div className="aside-panel-head">
              <div>
                <p className="eyebrow">Strength</p>
                <h2>{isEmployer ? 'Profile completeness' : 'Profile strength'}</h2>
              </div>
              <span className="profile-percent">{completeness.percent}%</span>
            </div>
            <ProgressBar value={completeness.percent} className="mt-4" />
            {completeness.missing.length ? (
              <>
                <p className="aside-note">A few things would make this stronger:</p>
                <Checklist checks={completeness.checks} />
              </>
            ) : (
              <p className="aside-note">Everything is filled in. Nice work.</p>
            )}
          </div>

          <div className="panel-dark">
            {isEmployer ? <Building2 size={17} /> : <Sparkles size={17} />}
            <h2>{isEmployer ? 'A company people remember' : 'Better inputs, better matches'}</h2>
            <p>
              {isEmployer
                ? 'Candidates apply when they can picture the team. A short, honest company story does more than a list of perks.'
                : 'The more specific your skills and bio, the more accurate your match scores — and the fewer roles you need to sift through.'}
            </p>
            <Link
              to={isEmployer ? '/employer/jobs/new' : '/recommended'}
              className="row gap-1"
              style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--brand-200)' }}
            >
              {isEmployer ? 'Post a role' : 'See your matches'} <Briefcase size={12} />
            </Link>
          </div>

          {!isEmployer ? (
            <div className="card mini-avatars" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Globe2 size={15} className="faint" />
              <p>Your profile is never public without an application.</p>
            </div>
          ) : null}
        </aside>
      </form>
    </div>
  );
}
