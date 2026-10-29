import { ChevronDown, MapPin, Pencil, Search, Trash2 } from 'lucide-react';
import type { LocationKind } from '../../types/bookingWizard';

const LOCATION_KINDS: { id: LocationKind; label: string }[] = [
  { id: 'SEARCH_ALL', label: 'Search All' },
  { id: 'ADDRESS', label: 'Address' },
  { id: 'AIRPORT', label: 'Airport' },
  { id: 'LANDMARK', label: 'Landmark' },
];

const PLACEHOLDER: Record<LocationKind, string> = {
  SEARCH_ALL: 'Enter location',
  ADDRESS: 'Enter address',
  AIRPORT: 'Enter airport',
  LANDMARK: 'Enter landmark',
};

interface LocationFieldsProps {
  idPrefix: string;
  title: string;
  required?: boolean;
  variant?: 'endpoint' | 'stop';
  kind: LocationKind;
  value: string;
  error?: string;
  onKindChange: (kind: LocationKind) => void;
  onValueChange: (value: string) => void;
  onRemove?: () => void;
}

const LocationFields = ({
  idPrefix,
  title,
  required = true,
  variant = 'endpoint',
  kind,
  value,
  error,
  onKindChange,
  onValueChange,
  onRemove,
}: LocationFieldsProps) => {
  const inputId = `${idPrefix}-location`;
  const isStop = variant === 'stop';

  const inputRow = (
    <div
      className={`flex min-h-[28px] items-center gap-1.5 rounded-sm border bg-white py-1 pl-2 pr-1.5 ${
        error ? 'border-red-500' : isStop ? 'border-neutral-900' : 'border-neutral-300'
      }`}
    >
      <label htmlFor={inputId} className="shrink-0 text-[11px] leading-none">
        {required && <span className="text-red-600">*</span>}
        <span className="text-neutral-600">{title}</span>
      </label>
      {isStop ? (
        <>
          <Search className="h-3 w-3 shrink-0 text-neutral-900" strokeWidth={2} aria-hidden />
          <ChevronDown className="h-3 w-3 shrink-0 text-neutral-900" strokeWidth={2} aria-hidden />
        </>
      ) : (
        <MapPin className="h-3 w-3 shrink-0 text-neutral-900" strokeWidth={2} aria-hidden />
      )}
      <input
        id={inputId}
        type="text"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={isStop ? 'Enter location' : PLACEHOLDER[kind]}
        className="min-w-0 flex-1 border-0 bg-transparent py-0 text-[11px] text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-0"
      />
      <Pencil className="h-3 w-3 shrink-0 text-neutral-400" strokeWidth={1.5} aria-hidden />
      {isStop && onRemove && (
        <button
          type="button"
          className="ml-0.5 shrink-0 rounded p-0.5 text-neutral-500 hover:text-neutral-900"
          aria-label={`Delete ${title}`}
          onClick={onRemove}
        >
          <Trash2 className="h-3 w-3" strokeWidth={1.75} aria-hidden />
        </button>
      )}
    </div>
  );

  if (isStop) {
    return (
      <div>
        {inputRow}
        {error && (
          <p className="mt-0.5 text-[10px] text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5 rounded-lg bg-neutral-100 p-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="shrink-0 text-[11px] font-medium text-neutral-600">Location Type:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {LOCATION_KINDS.map((tab) => {
            const selected = kind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={
                  selected
                    ? 'rounded px-2 py-0.5 text-[11px] font-semibold leading-tight text-white bg-neutral-900'
                    : 'px-0.5 py-0 text-[11px] font-normal text-neutral-900 hover:underline'
                }
                onClick={() => onKindChange(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {inputRow}
      {error && (
        <p className="text-[10px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default LocationFields;
