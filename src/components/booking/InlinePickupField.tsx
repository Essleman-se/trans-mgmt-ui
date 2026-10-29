import type { LucideIcon } from 'lucide-react';
import { useRef } from 'react';

function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map((part) => Number.parseInt(part, 10));
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDisplayTime(time24: string): string {
  if (!time24) return '';
  const [h, min] = time24.split(':');
  const hour = Number.parseInt(h, 10);
  if (Number.isNaN(hour) || !min) return time24;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${min} ${ampm}`;
}

interface PickupScheduleInputProps {
  id: string;
  label: string;
  emptyHint: string;
  value: string;
  inputType: 'date' | 'time';
  icon: LucideIcon;
  error?: string;
  onChange: (value: string) => void;
}

function PickupScheduleInput({
  id,
  label,
  emptyHint,
  value,
  inputType,
  icon: Icon,
  error,
  onChange,
}: PickupScheduleInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const displayValue = inputType === 'date' ? formatDisplayDate(value) : formatDisplayTime(value);
  const hasValue = Boolean(value);

  const openPicker = () => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch {
        input.click();
      }
    } else {
      input.click();
    }
  };

  return (
    <div>
      <div
        className={`relative flex min-h-[32px] cursor-pointer items-center rounded-sm border bg-white py-1.5 pl-2.5 pr-9 ${
          error ? 'border-red-500' : 'border-neutral-300'
        }`}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
          }
        }}
        role="button"
        tabIndex={0}
        aria-labelledby={`${id}-label`}
      >
        <p id={`${id}-label`} className="min-w-0 truncate text-[11px] leading-tight sm:text-xs">
          <span className="text-red-600">*</span>
          <span className="text-neutral-600">{label}: </span>
          <span className={hasValue ? 'font-bold text-neutral-900' : 'font-normal text-neutral-400'}>
            {hasValue ? displayValue : emptyHint}
          </span>
        </p>
        <Icon
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500"
          strokeWidth={1.75}
          aria-hidden
        />
        <input
          ref={inputRef}
          id={id}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pointer-events-none absolute inset-0 opacity-0"
          tabIndex={-1}
          aria-label={`${label}${hasValue ? `, ${displayValue}` : `, ${emptyHint}`}`}
        />
      </div>
      {error && (
        <p className="mt-0.5 text-[10px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface PickupDateFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  icon: LucideIcon;
  emptyHint?: string;
}

export function PickupDateField({
  id,
  label,
  value,
  error,
  onChange,
  icon,
  emptyHint = 'Select Date',
}: PickupDateFieldProps) {
  return (
    <PickupScheduleInput
      id={id}
      label={label}
      emptyHint={emptyHint}
      value={value}
      inputType="date"
      icon={icon}
      error={error}
      onChange={onChange}
    />
  );
}

interface PickupTimeFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  icon: LucideIcon;
  emptyHint?: string;
}

export function PickupTimeField({
  id,
  label,
  value,
  error,
  onChange,
  icon,
  emptyHint = 'Select Time',
}: PickupTimeFieldProps) {
  return (
    <PickupScheduleInput
      id={id}
      label={label}
      emptyHint={emptyHint}
      value={value}
      inputType="time"
      icon={icon}
      error={error}
      onChange={onChange}
    />
  );
}
