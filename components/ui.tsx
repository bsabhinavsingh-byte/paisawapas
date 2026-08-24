'use client';

import { forwardRef, useId } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...parts: (string | false | null | undefined)[]): string {
  return twMerge(clsx(parts));
}

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  block?: boolean;
  loading?: boolean;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'pw-btn-primary',
  secondary: 'pw-btn-secondary',
  ghost: 'pw-btn-ghost'
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', block, loading, className, children, disabled, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(VARIANT_CLASS[variant], block && 'pw-btn-block', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {children}
    </button>
  );
});

// ---------------------------------------------------------------------------
// Field :: label + control + help + error, wired for screen readers.
// ---------------------------------------------------------------------------

interface FieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  help?: string;
  error?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, help, error, className, ...rest },
  ref
) {
  const id = useId();
  const helpId = `${id}-help`;
  const errId = `${id}-err`;

  // Built by hand rather than through cn(): these are element ids, and running
  // them through a Tailwind class merger is how you get a silently broken label
  // association.
  const describedBy = [help ? helpId : null, error ? errId : null].filter(Boolean).join(' ');

  return (
    <div>
      <label htmlFor={id} className="pw-label">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        className={cn('pw-input', error && 'pw-input-error', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...rest}
      />
      {help ? (
        <p id={helpId} className="pw-help">
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={errId} className="pw-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});

// ---------------------------------------------------------------------------
// Notes. `tone` is semantic, never decorative: danger is reserved for genuine
// errors, so a slow portal or a closed employer is 'pending', not 'danger'.
// ---------------------------------------------------------------------------

export type NoteTone = 'found' | 'pending' | 'danger' | 'neutral';

const NOTE_CLASS: Record<NoteTone, string> = {
  found: 'pw-note-found',
  pending: 'pw-note-pending',
  danger: 'pw-note-danger',
  neutral: 'pw-note-neutral'
};

export function Note({
  tone = 'neutral',
  title,
  children
}: {
  tone?: NoteTone;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={NOTE_CLASS[tone]} role={tone === 'danger' ? 'alert' : undefined}>
      {title ? <p className="mb-1 font-semibold">{title}</p> : null}
      <div>{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Checkbox for itemised consent. Large hit area -- this is read and tapped on
// a phone, and it is the legal record of permission.
// ---------------------------------------------------------------------------

export function ConsentCheckbox({
  checked,
  onChange,
  children
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-navy-50">
      <input
        id={id}
        type="checkbox"
        className="pw-checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="text-sm leading-relaxed text-navy-700">{children}</span>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Indeterminate progress with an elapsed-seconds readout.
//
// The 30-second budget is a hard product requirement, so the UI shows real
// elapsed time rather than a fake percentage crawling toward a finish it cannot
// predict. A bar that pretends to know how far along it is would be the same
// dishonesty the rest of the product exists to avoid.
// ---------------------------------------------------------------------------

export function ProgressStatus({
  label,
  elapsedSec,
  slowLabel,
  slowAfterSec = 12
}: {
  label: string;
  elapsedSec: number;
  slowLabel: string;
  slowAfterSec?: number;
}) {
  return (
    <div aria-live="polite">
      <div className="pw-progress-track">
        <div className="pw-progress-bar" />
      </div>
      <p className="mt-3 text-sm text-navy-600">
        {label} <span className="tabular-nums text-navy-400">{elapsedSec}s</span>
      </p>
      {elapsedSec >= slowAfterSec ? <p className="mt-1 text-sm text-pending-600">{slowLabel}</p> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

export function StepDots({ total, current, label }: { total: number; current: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn('pw-step-dot', i <= current && 'pw-step-dot-active')} />
        ))}
      </div>
      <span className="text-sm text-navy-500">{label}</span>
    </div>
  );
}
