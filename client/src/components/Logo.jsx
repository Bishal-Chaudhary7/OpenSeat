import { Link } from 'react-router-dom';
import { BriefcaseBusiness } from 'lucide-react';
import { cn } from '../lib/utils';

export function LogoMark({ className, size = 32 }) {
  return (
    <span className={cn('logo-mark', className)} style={{ width: size, height: size }} aria-hidden="true">
      <BriefcaseBusiness size={Math.round(size * 0.48)} strokeWidth={1.8} />
    </span>
  );
}

export default function Logo({ to = '/', light = false, className, markSize = 32 }) {
  return (
    <Link to={to} className={cn('logo', light && 'logo--light', className)} aria-label="OpenSeat home">
      <LogoMark size={markSize} />
      <span className="logo-text">OpenSeat</span>
    </Link>
  );
}
