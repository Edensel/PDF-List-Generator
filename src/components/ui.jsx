import { ChevronDown } from 'lucide-react';

const cx = (...classes) => classes.filter(Boolean).join(' ');

export function Card({ className, children, ...props }) {
  return (
    <section
      className={cx('rounded-xl border border-line bg-white shadow-card', className)}
      {...props}
    >
      {children}
    </section>
  );
}

export function CardHeader({ icon: Icon, title, action, className }) {
  return (
    <header className={cx('flex items-center justify-between gap-3 px-5 pt-5 pb-3', className)}>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
        {Icon ? <Icon className="h-4 w-4 text-brand" aria-hidden="true" /> : null}
        {title}
      </h2>
      {action}
    </header>
  );
}

export function CardBody({ className, children }) {
  return <div className={cx('px-5 pb-5', className)}>{children}</div>;
}

const BUTTON_VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-dark shadow-sm disabled:bg-brand/50',
  secondary: 'border border-line bg-white text-ink hover:bg-canvas disabled:text-muted',
  ghost: 'text-muted hover:bg-canvas hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent',
};

export function Button({ variant = 'primary', className, children, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed',
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ className, children, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors',
        'hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Label({ htmlFor, children, className }) {
  return (
    <label htmlFor={htmlFor} className={cx('block text-xs font-semibold text-ink', className)}>
      {children}
    </label>
  );
}

const fieldClasses =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted/70 ' +
  'transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

export function Input({ className, ...props }) {
  return <input className={cx(fieldClasses, className)} {...props} />;
}

export function Field({ id, label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function NumberField({ id, label, value, min, onChange }) {
  return (
    <Field id={id} label={label}>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function ColumnSelect({ id, label, value, onChange }) {
  return (
    <Field id={id} label={label}>
      <div className="relative">
        <select
          id={id}
          value={String(value)}
          onChange={(event) => onChange(Number(event.target.value))}
          className={cx(fieldClasses, 'appearance-none pr-9')}
        >
          <option value="2">2 Columns</option>
          <option value="3">3 Columns</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
    </Field>
  );
}

export function Switch({ id, checked, onCheckedChange, ...props }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cx(
        'relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        checked ? 'bg-brand' : 'bg-slate-300',
      )}
      {...props}
    >
      <span
        className={cx(
          'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-[18px]' : 'translate-x-0.5',
        )}
      />
    </button>
  );
}

const BADGE_VARIANTS = {
  neutral: 'border-line bg-white text-muted',
  brand: 'border-brand/30 bg-brand-soft text-brand-dark',
  count: 'border-transparent bg-brand-soft text-brand-dark min-w-[1.75rem] justify-center',
};

export function Badge({ variant = 'neutral', className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums',
        BADGE_VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Notice({ tone = 'warning', children }) {
  const tones = {
    warning: 'border-brand/25 bg-brand-soft text-brand-dark',
    error: 'border-red-200 bg-red-50 text-red-700',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('rounded-lg border px-4 py-3 text-sm', tones[tone])}>
      {children}
    </div>
  );
}
