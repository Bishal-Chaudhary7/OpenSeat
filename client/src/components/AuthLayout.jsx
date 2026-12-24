import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Logo, { LogoMark } from './Logo';
import { Avatar } from './ui';

const points = [
  'Roles picked for your skills and experience',
  'One profile, fewer repeated forms',
  'A clear view of every application you send',
];

export default function AuthLayout({ children, asideTitle, asideText }) {
  const onRegister = useLocation().pathname.startsWith('/register');

  return (
    <div className="auth">
      <aside className="auth-aside">
        <span className="auth-blob auth-blob--one" aria-hidden="true" />
        <span className="auth-blob auth-blob--two" aria-hidden="true" />

        <div style={{ position: 'relative' }}>
          <Logo light />
        </div>

        <div className="auth-aside-content">
          <p className="auth-kicker">A calmer job search</p>
          <h2>
            {asideTitle || (
              <>
                Your next chapter starts with a <em>better fit.</em>
              </>
            )}
          </h2>
          <p className="auth-aside-text">
            {asideText ||
              'Build one thoughtful profile and let OpenSeat bring the right roles to you. No noise, no endless scrolling — just work worth considering.'}
          </p>

          <ul className="auth-points">
            {points.map((point) => (
              <li key={point}>
                <CheckCircle2 size={16} strokeWidth={1.8} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <figure className="auth-quote">
          <blockquote>
            “I stopped scrolling job boards. OpenSeat surfaced three roles that actually fit my skills, and two of
            them led to conversations.”
          </blockquote>
          <figcaption>
            <Avatar name="Priya Raman" size="sm" />
            <div>
              <strong>Priya Raman</strong>
              <small>Product designer</small>
            </div>
          </figcaption>
        </figure>
      </aside>

      <main className="auth-main">
        <div className="auth-top">
          <div className="auth-mobile-logo">
            <Logo />
          </div>
          <Link to={onRegister ? '/login' : '/register'} className="back">
            <ArrowLeft size={14} /> {onRegister ? 'Back to log in' : 'Create an account'}
          </Link>
        </div>

        <div className="auth-center">
          <div className="auth-box">{children}</div>
        </div>

        <div className="auth-foot">
          <LogoMark size={16} />
          OpenSeat · A MERN job portal with smart matching
        </div>
      </main>
    </div>
  );
}
