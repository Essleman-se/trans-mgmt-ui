import { ChevronDown, MapPin, Pencil, Plane, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { LocationKind } from '../../types/bookingWizard';
import AirportFlightDetails, { type AirportFlightFieldErrors } from './AirportFlightDetails';
import LocationAutocomplete from './LocationAutocomplete';

const LOCATION_KINDS: { id: LocationKind; label: string }[] = [
  { id: 'SEARCH_ALL', label: 'Search All' },
  { id: 'ADDRESS', label: 'Address' },
  { id: 'AIRPORT', label: 'Airport' },
  { id: 'LANDMARK', label: 'Landmark' },
];

const PLACEHOLDER: Record<LocationKind, string> = {
  SEARCH_ALL: 'Enter location',
  ADDRESS: 'Enter address',
  AIRPORT: 'Enter location',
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
  proximity?: { longitude: number; latitude: number };
  airportRole?: 'pickup' | 'dropoff';
  airline?: string;
  flightNumber?: string;
  flightTime?: string;
  airportErrors?: AirportFlightFieldErrors;
  onAirportChange?: (patch: {
    airline?: string;
    flightNumber?: string;
    flightTime?: string;
  }) => void;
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
  proximity,
  airportRole,
  airline = '',
  flightNumber = '',
  flightTime = '',
  airportErrors,
  onAirportChange,
  onKindChange,
  onValueChange,
  onRemove,
}: LocationFieldsProps) => {
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const stackClass = suggestionsOpen ? 'z-[120]' : 'z-20';

  const inputId = `${idPrefix}-location`;
  const isStop = variant === 'stop';
  const isAirportEndpoint = !isStop && kind === 'AIRPORT' && airportRole && onAirportChange;

  const inputClassName =
    'w-full min-w-0 border-0 bg-transparent py-0 text-[10px] leading-tight text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-0';

  const LocationIcon = isAirportEndpoint ? Plane : MapPin;

  const inputRow = (
    <div
      className={`relative z-10 flex min-h-[24px] items-center gap-1 overflow-visible rounded-sm border bg-white py-0.5 pl-1.5 pr-1 ${
        error ? 'border-red-500' : isStop ? 'border-neutral-900' : 'border-neutral-300'
      }`}
    >
      <label htmlFor={inputId} className="shrink-0 text-[10px] leading-none">
        {required && <span className="text-red-600">*</span>}
        <span className="text-neutral-600">{title}</span>
      </label>
      {isStop ? (
        <>
          <Search className="h-3 w-3 shrink-0 text-neutral-900" strokeWidth={2} aria-hidden />
          <ChevronDown className="h-3 w-3 shrink-0 text-neutral-900" strokeWidth={2} aria-hidden />
        </>
      ) : (
        <LocationIcon className="h-3 w-3 shrink-0 text-neutral-900" strokeWidth={2} aria-hidden />
      )}
      <LocationAutocomplete
        key={`${inputId}-kind-${kind}`}
        id={inputId}
        value={value}
        kind={kind}
        proximity={proximity}
        placeholder={isStop ? 'Enter location' : PLACEHOLDER[kind]}
        onValueChange={onValueChange}
        inputClassName={inputClassName}
        onDropdownOpenChange={setSuggestionsOpen}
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
      <div className={`relative overflow-visible ${stackClass}`}>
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
    <div className={`relative space-y-1 overflow-visible rounded-md bg-neutral-100 p-1.5 ${stackClass}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="shrink-0 text-[10px] font-medium text-neutral-600">Location Type:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {LOCATION_KINDS.map((tab) => {
            const selected = kind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={
                  selected
                    ? 'rounded px-1.5 py-px text-[10px] font-semibold leading-tight text-white bg-neutral-900'
                    : 'px-0.5 py-0 text-[10px] font-normal text-neutral-900 hover:underline'
                }
                onClick={() => {
                  if (!selected) onKindChange(tab.id);
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {inputRow}

      {isAirportEndpoint && (
        <AirportFlightDetails
          idPrefix={`${idPrefix}-airport`}
          timeLabel={airportRole === 'pickup' ? 'Arrival Time' : 'Departure Time'}
          airline={airline}
          flightNumber={flightNumber}
          flightTime={flightTime}
          errors={airportErrors}
          onAirlineChange={(v) => onAirportChange({ airline: v })}
          onFlightNumberChange={(v) => onAirportChange({ flightNumber: v })}
          onFlightTimeChange={(v) => onAirportChange({ flightTime: v })}
        />
      )}

      {error && (
        <p className="text-[10px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default LocationFields;