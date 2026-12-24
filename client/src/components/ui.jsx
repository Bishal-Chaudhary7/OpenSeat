import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Check, ChevronDown, Loader2, Plus, X } from 'lucide-react';
import { cn, initials } from '../lib/utils';
import { APPLICATION_STATUS } from '../lib/constants';

const BUTTON_VARIANTS = {
  primary: 'btn--primary',
  dark: 'btn--dark',
  secondary: 'btn--secondary',
  ghost: 'btn--ghost',
  soft: 'btn--soft',
  white: 'btn--white',
  outlineLight: 'btn--outline-light',
  danger: 'btn--danger',
  dangerSoft: 'btn--danger-soft',
};

const BUTTON_SIZES = {
  sm: 'btn--sm',
  md: '',
  lg: 'btn--lg',
  icon: 'btn--icon',
  iconSm: 'btn--icon-sm',
};

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return cn('btn', BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary, BUTTON_SIZES[size], className);
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  loading = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  ...props
}) {
  return (
    <button
      type="button"
      className={buttonClasses({ variant, size, className })}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 size={16} className="spinner-icon" /> : LeftIcon ? <LeftIcon size={16} /> : null}
      {children}
      {RightIcon && !loading ? <RightIcon size={16} /> : null}
    </button>
  );
}

export function Field({ label, htmlFor, hint, error, required, className, children }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={htmlFor} className="label">
          {label}
          {required ? <span className="req">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="field-error">
          <AlertCircle size={12} /> {error}
        </p>
      ) : hint ? (
        <p className="hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }) {
  return <input className={cn('input', className)} {...props} />;
}

export function Textarea({ className, rows = 5, ...props }) {
  return <textarea rows={rows} className={cn('textarea', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <div className="select-wrap">
      <select className={cn('select', className)} {...props}>
        {children}
      </select>
      <ChevronDown size={16} className="select-caret" />
    </div>
  );
}

export function Badge({ tone = 'neutral', dot, className, children }) {
  return (
    <span className={cn('badge', `badge--${tone}`, className)}>
      {dot ? <span className="badge-dot" style={dot ? { background: dot } : undefined} /> : null}
      {children}
    </span>
  );
}

export function StatusPill({ status, className }) {
  const meta = APPLICATION_STATUS[status] || APPLICATION_STATUS.pending;
  return (
    <Badge tone={meta.tone} dot={meta.dot} className={className}>
      {meta.label}
    </Badge>
  );
}

const AVATAR_COLORS = [
  ['#dde9e1', '#2e5646'],
  ['#f6e8d8', '#8c5a2e'],
  ['#e5eaf5', '#445c8a'],
  ['#f3e5ea', '#8a4558'],
  ['#ebe7f5', '#5c4e8a'],
  ['#e4efea', '#346854'],
];

const AVATAR_SIZES = {
  xs: 'avatar--xs',
  sm: 'avatar--sm',
  md: 'avatar--md',
  lg: 'avatar--lg',
  xl: 'avatar--xl',
};

export function Avatar({ name = '', size = 'md', shape = 'circle', className }) {
  const code = [...String(name)].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [background, foreground] = AVATAR_COLORS[code % AVATAR_COLORS.length];

  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        'avatar',
        AVATAR_SIZES[size] || AVATAR_SIZES.md,
        shape === 'circle' ? '' : 'avatar--square',
        className
      )}
      style={{ background, color: foreground }}
    >
      {initials(name)}
    </span>
  );
}

const MODAL_SIZES = { sm: 'modal--sm', md: 'modal--md', lg: 'modal--lg', xl: 'modal--xl' };

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="modal-backdrop">
      <div className="modal-overlay" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn('modal', MODAL_SIZES[size] || MODAL_SIZES.md)}
      >
        <div className="modal-scroll">
          {title ? (
            <div className="modal-head">
              <div>
                <h2 id={titleId}>{title}</h2>
                {description ? <p>{description}</p> : null}
              </div>
              <button type="button" onClick={onClose} aria-label="Close dialog" className="modal-close">
                <X size={18} />
              </button>
            </div>
          ) : null}
          <div className="modal-body">{children}</div>
          {footer ? <div className="modal-foot">{footer}</div> : null}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  danger = false,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} size="sm" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="muted small">
        This action takes effect immediately. You can always come back and change your mind later.
      </p>
    </Modal>
  );
}

export function MatchRing({ score = 0, size = 56, stroke = 4, className }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const color = score >= 80 ? '#2E5646' : score >= 60 ? '#A9803A' : '#A9765A';

  return (
    <span
      className={cn('inline-flex', className)}
      style={{ width: size, height: size, position: 'relative', flexShrink: 0 }}
      role="img"
      aria-label={`${score} percent match`}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#EDEAE3" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: Math.max(10, Math.round(size * 0.21)),
          fontWeight: 600,
          letterSpacing: '-0.02em',
          fontVariantNumeric: 'tabular-nums',
          color: '#1B1B18',
        }}
      >
        {score}%
      </span>
    </span>
  );
}

export function MatchBadge({ score, className }) {
  if (!score && score !== 0) return null;
  return <span className={cn('match-badge', className)}>{score}% match</span>;
}

export function matchLabel(score = 0) {
  if (score >= 85) return 'Strong match';
  if (score >= 70) return 'Good match';
  if (score >= 50) return 'Worth a look';
  return 'Explore this role';
}

export function StatCard({ label, value, icon: Icon, hint, className }) {
  return (
    <div className={cn('card stat-card', className)}>
      <div className="stat-card-top">
        <span>{label}</span>
        {Icon ? (
          <span className="stat-icon">
            <Icon size={15} strokeWidth={1.8} />
          </span>
        ) : null}
      </div>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('empty', className)}>
      {Icon ? (
        <span className="empty-icon">
          <Icon size={20} strokeWidth={1.7} />
        </span>
      ) : null}
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className, style }) {
  return <div className={cn('skeleton', className)} style={style} />;
}

export function Spinner({ size = 18, className }) {
  return <Loader2 size={size} className={cn('spin', className)} />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="loader-page">
      <Spinner size={22} />
      <p>{label}</p>
    </div>
  );
}

export function Toggle({ checked, onChange, label, description, id }) {
  return (
    <label htmlFor={id} className="toggle-row">
      <span className="toggle-copy">
        <strong>{label}</strong>
        {description ? <small>{description}</small> : null}
      </span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="toggle"
      />
    </label>
  );
}

export function TagInput({ value = [], onChange, placeholder = 'Type a skill and press Enter', max = 20, ariaLabel = 'Skills' }) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);

  const addDraft = () => {
    const parts = draft
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (!parts.length) return;

    const next = [...value];
    const seen = new Set(next.map((item) => item.toLowerCase()));
    for (const part of parts) {
      const key = part.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      next.push(part.slice(0, 40));
      if (next.length >= max) break;
    }
    onChange(next.slice(0, max));
    setDraft('');
  };

  const remove = (index) => {
    onChange(value.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="tag-input" onClick={() => inputRef.current?.focus()}>
      {value.map((skill, index) => (
        <span key={`${skill}-${index}`} className="tag">
          {skill}
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              remove(index);
            }}
            aria-label={`Remove ${skill}`}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            addDraft();
          } else if (event.key === 'Backspace' && !draft && value.length) {
            remove(value.length - 1);
          }
        }}
        onBlur={addDraft}
        placeholder={value.length ? '' : placeholder}
        aria-label={ariaLabel}
      />
      {value.length >= max ? <span className="tag-limit">{max} max</span> : null}
    </div>
  );
}

export function ProgressBar({ value = 0, className, barClassName }) {
  return (
    <div className={cn('progress', className)}>
      <div
        className={cn('progress-bar', barClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function CheckItem({ children, checked = true }) {
  return (
    <li className={checked ? 'done' : 'todo'}>
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 16,
          height: 16,
          flexShrink: 0,
          borderRadius: 999,
          background: checked ? '#dde9e1' : 'transparent',
          border: checked ? 'none' : '1px solid #e6e2d9',
          color: checked ? '#365b4a' : 'transparent',
        }}
      >
        <Check size={11} strokeWidth={3} />
      </span>
      <span>{children}</span>
    </li>
  );
}

export function IconTile({ icon: Icon, size = 'md', className }) {
  const sizes = { sm: 'avatar--sm', md: 'avatar--md', lg: 'avatar--lg' };
  return (
    <span
      className={cn('avatar avatar--square', sizes[size] || sizes.md, className)}
      style={{ background: '#f1efe8', color: '#5b584f' }}
    >
      <Icon size={size === 'sm' ? 14 : 18} strokeWidth={1.8} />
    </span>
  );
}

export function AddButton({ children, onClick, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('btn btn--ghost btn--sm', className)}
      style={{ height: 'auto', padding: '4px 8px', color: 'var(--brand-700)' }}
    >
      <Plus size={13} /> {children}
    </button>
  );
}
