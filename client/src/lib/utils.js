export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function firstName(name = '') {
  return String(name).trim().split(/\s+/)[0] || 'there';
}

export function formatSalary(min, max, currency = 'USD') {
  const hasMin = Number(min) > 0;
  const hasMax = Number(max) > 0;
  if (!hasMin && !hasMax) return 'Salary not listed';

  const symbol = currency === 'USD' || !currency ? '$' : `${currency} `;
  const short = (value) => {
    const number = Number(value);
    if (number >= 1000) {
      const thousands = number / 1000;
      return `${symbol}${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`;
    }
    return `${symbol}${number}`;
  };

  if (hasMin && hasMax && Number(min) !== Number(max)) {
    return `${short(min)} – ${short(max)}`;
  }
  return short(hasMax ? max : min);
}

export function timeAgo(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  const units = [
    { limit: 60, divisor: 1, suffix: 's' },
    { limit: 3600, divisor: 60, suffix: 'm' },
    { limit: 86400, divisor: 3600, suffix: 'h' },
    { limit: 604800, divisor: 86400, suffix: 'd' },
    { limit: 2629800, divisor: 604800, suffix: 'w' },
    { limit: 31557600, divisor: 2629800, suffix: 'mo' },
  ];

  for (const unit of units) {
    if (seconds < unit.limit) {
      const amount = Math.floor(seconds / unit.divisor);
      if (unit.suffix === 's') return 'just now';
      return `${amount}${unit.suffix} ago`;
    }
  }
  return `${Math.floor(seconds / 31557600)}y ago`;
}

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural || `${singular}s`}`;
}

export function yearLabel(years) {
  if (!years) return 'Any experience';
  return `${years}+ ${years === 1 ? 'year' : 'years'}`;
}
