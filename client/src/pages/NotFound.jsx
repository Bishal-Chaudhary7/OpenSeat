import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Search } from 'lucide-react';
import { buttonClasses } from '../components/ui';

export default function NotFound() {
  return (
    <div className="container page" style={{ display: 'flex', justifyContent: 'center' }}>
      <div
        className="card animate-fade-up"
        style={{ width: '100%', maxWidth: 520, padding: '48px 32px', textAlign: 'center' }}
      >
        <span
          className="cat-icon"
          style={{ margin: '0 auto', width: 48, height: 48, borderRadius: 16 }}
        >
          <Compass size={22} strokeWidth={1.6} />
        </span>
        <p className="eyebrow" style={{ marginTop: 18 }}>
          404
        </p>
        <h1 className="page-title" style={{ marginTop: 6 }}>
          This page took a different seat.
        </h1>
        <p className="page-sub" style={{ margin: '8px auto 0', maxWidth: 380 }}>
          We couldn’t find what you were looking for. It may have moved, or the link might be a little off.
        </p>

        <div className="row gap-2" style={{ marginTop: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className={buttonClasses({ variant: 'secondary', size: 'md' })}>
            <ArrowLeft size={14} /> Back home
          </Link>
          <Link to="/jobs" className={buttonClasses({ variant: 'primary', size: 'md' })}>
            <Search size={14} /> Browse jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
