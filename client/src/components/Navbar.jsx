import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  BriefcaseBusiness,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import Logo from './Logo';
import { Avatar, buttonClasses } from './ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn, firstName } from '../lib/utils';

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) => cn('nav-link', isActive && 'active')}
    >
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const { user, isSeeker, isEmployer, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    toast.info('You are signed out.');
    navigate('/');
  };

  const seekerLinks = [
    { to: '/jobs', label: 'Browse jobs' },
    { to: '/recommended', label: 'For you' },
    { to: '/applications', label: 'Applications' },
    { to: '/saved', label: 'Saved' },
  ];

  const employerLinks = [
    { to: '/jobs', label: 'Browse jobs' },
    { to: '/employer', label: 'Dashboard' },
    { to: '/profile', label: 'Profile' },
  ];

  const publicLinks = [
    { to: '/jobs', label: 'Browse jobs' },
    { to: '/register?role=employer', label: 'For employers' },
  ];

  const links = !user ? publicLinks : isEmployer ? employerLinks : seekerLinks;

  const menuItems = isEmployer
    ? [
        { to: '/employer', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/employer/jobs/new', label: 'Post a job', icon: Plus },
        { to: '/profile', label: 'Company profile', icon: UserRound },
      ]
    : isSeeker
      ? [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/recommended', label: 'Recommended', icon: Sparkles },
          { to: '/applications', label: 'My applications', icon: FileText },
          { to: '/saved', label: 'Saved jobs', icon: Bookmark },
          { to: '/profile', label: 'Profile', icon: UserRound },
        ]
      : [];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <Logo />
          <nav className="nav-links" aria-label="Main navigation">
            {links.map((link) => (
              <NavItem key={link.to} to={link.to}>
                {link.label}
              </NavItem>
            ))}
          </nav>
        </div>

        <div className="nav-actions">
          {!user ? (
            <>
              <Link to="/login" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
                Log in
              </Link>
              <Link to="/register" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
                Get started
              </Link>
            </>
          ) : (
            <>
              {isEmployer ? (
                <Link to="/employer/jobs/new" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
                  <Plus size={14} /> Post a job
                </Link>
              ) : (
                <Link to="/recommended" className={buttonClasses({ variant: 'soft', size: 'sm' })}>
                  <Sparkles size={13} /> For you
                </Link>
              )}

              <div className="avatar-menu-wrap" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  className={cn('avatar-menu-btn', menuOpen && 'open')}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                >
                  <Avatar name={user.name} size="sm" />
                  <ChevronDown size={14} className="caret" />
                </button>

                {menuOpen ? (
                  <div role="menu" className="menu">
                    <div className="menu-head">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                    <div className="menu-body">
                      {menuItems.map((item) => (
                        <Link key={item.to} to={item.to} role="menuitem" className="menu-item">
                          <item.icon size={15} strokeWidth={1.8} />
                          {item.label}
                        </Link>
                      ))}
                      <button type="button" role="menuitem" onClick={handleLogout} className="menu-item menu-item--danger">
                        <LogOut size={15} strokeWidth={1.8} />
                        Sign out
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="mobile-nav">
          {user ? (
            <div className="mobile-user">
              <Avatar name={user.name} size="md" />
              <div className="grow">
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
            </div>
          ) : null}

          <nav className="mobile-links" aria-label="Mobile navigation">
            {links.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
            {user
              ? menuItems
                  .filter((item) => !links.some((link) => link.to === item.to))
                  .map((item) => (
                    <Link key={item.to} to={item.to}>
                      <item.icon size={16} strokeWidth={1.8} />
                      {item.label}
                    </Link>
                  ))
              : null}
          </nav>

          <div className="mobile-actions">
            {!user ? (
              <>
                <Link to="/login" className={buttonClasses({ variant: 'secondary', size: 'md', className: 'btn--block' })}>
                  Log in
                </Link>
                <Link to="/register" className={buttonClasses({ variant: 'primary', size: 'md', className: 'btn--block' })}>
                  Get started
                </Link>
              </>
            ) : isEmployer ? (
              <Link
                to="/employer/jobs/new"
                className={buttonClasses({ variant: 'primary', size: 'md', className: 'btn--block' })}
              >
                <BriefcaseBusiness size={15} /> Post a job
              </Link>
            ) : null}
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className={buttonClasses({ variant: 'ghost', size: 'md', className: 'btn--block' })}
              >
                <LogOut size={15} /> Sign out
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
