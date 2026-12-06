import { Clock } from 'lucide-react';
import { useRef } from 'react';
import { AIRLINE_OPTIONS } from './airportConstants';

export interface AirportFlightFieldErrors {
  airline?: string;
  flightNumber?: string;
  flightTime?: string;
}

interface AirportFlightDetailsProps {
  idPrefix: string;
  timeLabel: 'Arrival Time' | 'Departure Time';
  airline: string;
  flightNumber: string;
  flightTime: string;
  errors?: AirportFlightFieldErrors;
  onAirlineChange: (value: string) => void;
  onFlightNumberChange: (value: string) => void;
  onFlightTimeChange: (value: string) => void;
}

const fieldShell =
  'flex min-h-[24px] flex-col justify-center rounded-sm border border-neutral-900 bg-white px-1.5 py-0.5';

const AirportFlightDetails = ({
  idPrefix,
  timeLabel,
  airline,
  flightNumber,
  flightTime,
  errors,
  onAirlineChange,
  onFlightNumberChange,
  onFlightTimeChange,
}: AirportFlightDetailsProps) => {
  const timeRef = useRef<HTMLInputElement>(null);

  const openTimePicker = () => {
    const input = timeRef.current;
    if (!input) return;
    input.focus();
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch {
        input.click();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
      <div className={fieldShell}>
        <label htmlFor={`${idPrefix}-airline`} className="text-[9px] font-semibold leading-none text-neutral-800">
          <span className="text-red-600">*</span>
          Airline
        </label>
        <input
          id={`${idPrefix}-airline`}
          list={`${idPrefix}-airline-list`}
          value={airline}
          onChange={(e) => onAirlineChange(e.target.value)}
          placeholder="select airline"
          className="mt-px w-full border-0 bg-transparent p-0 text-[10px] leading-tight text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
        />
        <datalist id={`${idPrefix}-airline-list`}>
          {AIRLINE_OPTIONS.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        {errors?.airline && (
          <p className="mt-0.5 text-[9px] text-red-600" role="alert">
            {errors.airline}
          </p>
        )}
      </div>

      <div className={fieldShell}>
        <label htmlFor={`${idPrefix}-flight`} className="text-[9px] font-semibold leading-none text-neutral-800">
          <span className="text-red-600">*</span>
          Flight #
        </label>
        <input
          id={`${idPrefix}-flight`}
          type="text"
          value={flightNumber}
          onChange={(e) => onFlightNumberChange(e.target.value.toUpperCase())}
          placeholder="e.g. AS123"
          className="mt-px w-full border-0 bg-transparent p-0 text-[10px] leading-tight text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
        />
        {errors?.flightNumber && (
          <p className="mt-0.5 text-[9px] text-red-600" role="alert">
            {errors.flightNumber}
          </p>
        )}
      </div>

      <div
        role="group"
        className={fieldShell}
        onClick={openTimePicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openTimePicker();
          }
        }}
      >
        <label htmlFor={`${idPrefix}-time`} className="text-[9px] font-semibold leading-none text-neutral-800">
          {timeLabel}:
        </label>
        <div className="mt-px flex items-center gap-0.5">
          <input
            ref={timeRef}
            id={`${idPrefix}-time`}
            type="time"
            value={flightTime}
            onChange={(e) => onFlightTimeChange(e.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[10px] leading-tight text-neutral-800 focus:outline-none"
          />
          <Clock className="h-3 w-3 shrink-0 text-neutral-700" strokeWidth={1.75} aria-hidden />
        </div>
      </div>
    </div>
  );
};

export default AirportFlightDetails;