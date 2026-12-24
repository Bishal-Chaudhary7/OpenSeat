import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import { buttonClasses } from './ui';

const columns = [
  {
    title: 'For candidates',
    links: [
      { to: '/jobs', label: 'Browse jobs' },
      { to: '/recommended', label: 'Recommended roles' },
      { to: '/saved', label: 'Saved jobs' },
      { to: '/applications', label: 'My applications' },
      { to: '/dashboard', label: 'Dashboard' },
    ],
  },
  {
    title: 'For employers',
    links: [
      { to: '/employer/jobs/new', label: 'Post a job' },
      { to: '/employer', label: 'Employer dashboard' },
      { to: '/profile', label: 'Company profile' },
      { to: '/register?role=employer', label: 'Create an employer account' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { to: '/jobs?category=engineering', label: 'Engineering jobs' },
      { to: '/jobs?category=design', label: 'Design jobs' },
      { to: '/jobs?category=data', label: 'Data & AI jobs' },
      { to: '/jobs?remote=true', label: 'Remote jobs' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/register', label: 'Create an account' },
      { to: '/login', label: 'Log in' },
      { to: '/profile', label: 'Edit profile' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-cta">
          <div>
            <p className="footer-cta-kicker">Find your seat</p>
            <h2 className="footer-cta-title">
              Good work starts with a <em>better fit.</em>
            </h2>
            <p className="footer-cta-text">
              Build one thoughtful profile, see why each role matches, and apply with intent.
            </p>
          </div>
          <div className="footer-cta-actions">
            <Link to="/register" className={buttonClasses({ variant: 'white', size: 'md' })}>
              Get started <ArrowRight size={15} />
            </Link>
            <Link to="/jobs" className={buttonClasses({ variant: 'outlineLight', size: 'md' })}>
              Browse jobs
            </Link>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>
              A calmer job search. Roles picked for your skills and experience, with clear reasons behind every
              match — so you can apply with intent and find work that fits.
            </p>
            <div className="footer-contact">
              <span>
                <Mail size={14} /> hello@openseat.io
              </span>
              <span>
                <MapPin size={14} /> Remote-first · Worldwide
              </span>
            </div>
            <span className="footer-badge">
              <ShieldCheck size={13} /> Secure JWT authentication
            </span>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="footer-title">{column.title}</h3>
              <ul className="footer-links">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} OpenSeat. All rights reserved. Built with the MERN stack.</p>
          <p className="footer-bottom-right">
            <span>Made for people who care about their work.</span>
            <span className="signature">Find your seat.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
