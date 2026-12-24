import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { Button, Field, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { firstName } from '../lib/utils';

export default function Login() {
  const { login, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const destinationFor = (account) =>
    location.state?.from || (account.role === 'employer' ? '/employer' : '/dashboard');

  if (user) {
    return <Navigate to={destinationFor(user)} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.');
      return;
    }

    setLoading(true);
    try {
      const account = await login(email.trim(), password);
      toast.success(`Welcome back, ${firstName(account.name)}.`);
      navigate(destinationFor(account), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not sign you in.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div>
        <p className="eyebrow">Welcome back</p>
        <h1 className="auth-title">Log in to OpenSeat</h1>
        <p className="auth-sub">Sign in with the account you created to continue.</p>

        {location.state?.registered ? (
          <div className="form-success">
            <CheckCircle2 size={15} />
            Your account is ready. Enter your password to log in.
          </div>
        ) : null}

        {error ? (
          <div className="form-error">
            <AlertCircle size={15} />
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <Field label="Email" htmlFor="login-email">
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Field>

          <Field label="Password" htmlFor="login-password">
            <div style={{ position: 'relative' }}>
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                style={{ paddingRight: 44 }}
                required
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
            Log in
          </Button>
        </form>

        <p className="auth-switch">
          New to OpenSeat?{' '}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
