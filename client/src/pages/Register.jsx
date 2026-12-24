import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, BriefcaseBusiness, Check, Eye, EyeOff, UserRound } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { Button, Field, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { cn, firstName } from '../lib/utils';

const ROLES = [
  {
    value: 'seeker',
    title: 'I’m looking for work',
    description: 'Get matched with roles',
    icon: UserRound,
  },
  {
    value: 'employer',
    title: 'I’m hiring',
    description: 'Post roles and meet candidates',
    icon: BriefcaseBusiness,
  },
];

export default function Register() {
  const { register, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(searchParams.get('role') === 'employer' ? 'employer' : 'seeker');
  const [form, setForm] = useState({ name: '', email: '', password: '', companyName: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={user.role === 'employer' ? '/employer' : '/dashboard'} replace />;
  }

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Please fill in your name, email and password.');
      return;
    }
    if (form.password.length < 6) {
      setError('Your password needs at least 6 characters.');
      return;
    }
    if (role === 'employer' && !form.companyName.trim()) {
      setError('Tell us your company name so candidates know who is hiring.');
      return;
    }

    setLoading(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
        companyName: form.companyName.trim(),
      });
      toast.success(`Account created for ${firstName(user.name)}. Please log in to continue.`);
      navigate('/login', { replace: true, state: { email: form.email.trim(), registered: true } });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div>
        <p className="eyebrow">Create your account</p>
        <h1 className="auth-title">Find your seat.</h1>
        <p className="auth-sub">A few details, then we’ll start finding your fit.</p>

        {error ? (
          <div className="form-error">
            <AlertCircle size={15} />
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div>
            <span className="label">I am here to</span>
            <div className="role-grid">
              {ROLES.map((item) => {
                const selected = role === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRole(item.value)}
                    className={cn('role-btn', selected && 'selected')}
                    aria-pressed={selected}
                  >
                    <span className="role-icon">
                      <item.icon size={15} strokeWidth={1.8} />
                    </span>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                    </span>
                    {selected ? (
                      <span className="role-check">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <Field label="Full name" htmlFor="register-name">
            <Input
              id="register-name"
              autoComplete="name"
              placeholder="Alex Morgan"
              value={form.name}
              onChange={update('name')}
            />
          </Field>

          {role === 'employer' ? (
            <Field label="Company name" htmlFor="register-company">
              <Input
                id="register-company"
                autoComplete="organization"
                placeholder="Acme Labs"
                value={form.companyName}
                onChange={update('companyName')}
              />
            </Field>
          ) : null}

          <Field label="Email" htmlFor="register-email">
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={update('email')}
            />
          </Field>

          <Field label="Password" htmlFor="register-password" hint="At least 6 characters. Use a mix you’ll remember.">
            <div style={{ position: 'relative' }}>
              <Input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
                value={form.password}
                onChange={update('password')}
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 0,
                  background: 'none',
                  padding: 4,
                  color: 'var(--ink-faint)',
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>

          <Button type="submit" className="btn--block" loading={loading} rightIcon={ArrowRight}>
            Create account
          </Button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login" className="link">
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
