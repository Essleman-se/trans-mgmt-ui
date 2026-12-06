import { Calendar, Clock, MapPin } from 'lucide-react';
import type { BookingWaypoint, BookingWizardFormState, Step1FieldErrors } from '../../types/bookingWizard';
import { createBookingWaypoint, MAX_BOOKING_STOPS } from './bookingWizardDefaults';
import { PickupDateField, PickupTimeField } from './InlinePickupField';
import LocationFields from './LocationFields';

interface Step1WhereWhenProps {
  form: BookingWizardFormState;
  errors: Step1FieldErrors;
  mapProximity?: { longitude: number; latitude: number };
  onChange: (patch: Partial<BookingWizardFormState>) => void;
}

function ServiceToggle({
  hourly,
  onChange,
}: {
  hourly: boolean;
  onChange: (hourly: boolean) => void;
}) {
  return (
    <div className="inline-flex overflow-hidden rounded-full border border-neutral-900 text-[9px] font-bold sm:text-[10px]">
      <button
        type="button"
        className={`flex items-center gap-1 px-2.5 py-1 uppercase tracking-wide ${
          !hourly ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'
        }`}
        onClick={() => onChange(false)}
      >
        <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden />
        Transfer
      </button>
      <button
        type="button"
        className={`flex items-center gap-1 border-l border-neutral-900 px-2.5 py-1 uppercase tracking-wide ${
          hourly ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'
        }`}
        onClick={() => onChange(true)}
      >
        <Clock className="h-2.5 w-2.5 shrink-0" aria-hidden />
        Hourly
      </button>
    </div>
  );
}

function RouteEndpointMarker() {
  return (
    <span
      className="relative z-[1] flex h-3 w-3 shrink-0 items-center justify-center rounded-full border border-neutral-900 bg-white"
      aria-hidden
    >
      <span className="h-1 w-1 rounded-full bg-neutral-900" />
    </span>
  );
}

function RouteStopDot() {
  return (
    <span className="relative z-[1] h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900" aria-hidden />
  );
}

function RideNowToggle({ rideNow, onChange }: { rideNow: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[9px] font-semibold text-neutral-600 sm:text-[10px]">Ride Now</span>
      <button
        type="button"
        role="switch"
        aria-checked={rideNow}
        aria-label={rideNow ? 'Ride now: Yes' : 'Ride now: No'}
        onClick={() => onChange(!rideNow)}
        className={`relative h-6 w-[3.25rem] shrink-0 rounded-full border transition-colors ${
          rideNow ? 'border-neutral-900 bg-neutral-900' : 'border-neutral-300 bg-white'
        }`}
      >
        <span
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[9px] font-bold leading-none sm:text-[10px] ${
            rideNow ? 'left-2 text-white' : 'right-1.5 text-neutral-900'
          }`}
        >
          {rideNow ? 'Yes' : 'No'}
        </span>
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full border border-neutral-300 bg-white shadow-sm transition-[left] ${
            rideNow ? 'left-[calc(100%-1.375rem)]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function NumberStepper({
  label,
  required,
  value,
  min,
  max,
  fullWidth,
  blankWhenZero,
  onChange,
  error,
}: {
  label: string;
  required?: boolean;
  value: number;
  min: number;
  max?: number;
  fullWidth?: boolean;
  blankWhenZero?: boolean;
  onChange: (n: number) => void;
  error?: string;
}) {
  const inputId = `stepper-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const atMax = max !== undefined && value >= max;
  const displayValue = blankWhenZero && value === 0 ? '' : value;

  const setValue = (next: number) => {
    const clamped = Math.max(min, max !== undefined ? Math.min(max, next) : next);
    onChange(clamped);
  };

  return (
    <div
      className={
        fullWidth ? 'w-full min-w-0' : 'w-full min-w-[140px] max-w-[220px] sm:w-[46%]'
      }
    >
      <div
        className={`flex min-h-[28px] items-stretch overflow-hidden rounded-sm border bg-white ${
          error ? 'border-red-500' : 'border-neutral-300'
        }`}
      >
        <label
          htmlFor={inputId}
          className="flex min-w-0 flex-1 items-center truncate px-2 py-1 text-[11px] leading-tight sm:text-xs"
        >
          {required && <span className="text-red-600">*</span>}
          <span className="shrink-0 text-neutral-600">{label}: </span>
          <input
            id={inputId}
            type="number"
            min={min}
            max={max}
            value={displayValue}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                onChange(blankWhenZero ? 0 : min);
                return;
              }
              setValue(Number(raw) || min);
            }}
            className="min-w-[1.25rem] flex-1 border-0 bg-transparent p-0 text-[11px] font-medium text-neutral-800 [appearance:textfield] focus:outline-none focus:ring-0 sm:text-xs [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
        </label>
        <div className="flex w-6 shrink-0 flex-col border-l border-neutral-300">
          <button
            type="button"
            aria-label={`Increase ${label}`}
            className="flex flex-1 items-center justify-center text-[8px] leading-none text-neutral-900 hover:bg-neutral-100 disabled:opacity-40"
            disabled={atMax}
            onClick={() => setValue(value + 1)}
          >
            ▲
          </button>
          <button
            type="button"
            aria-label={`Decrease ${label}`}
            className="flex flex-1 items-center justify-center border-t border-neutral-300 text-[8px] leading-none text-neutral-400 hover:bg-neutral-100 disabled:opacity-40"
            disabled={value <= min}
            onClick={() => setValue(value - 1)}
          >
            ▼
          </button>
        </div>
      </div>
      {error && (
        <p className="mt-0.5 text-[10px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function updateStop(
  stops: BookingWaypoint[],
  id: string,
  patch: Partial<BookingWaypoint>,
): BookingWaypoint[] {
  return stops.map((stop) => (stop.id === id ? { ...stop, ...patch } : stop));
}

const Step1WhereWhen = ({ form, errors, mapProximity, onChange }: Step1WhereWhenProps) => {
  const canAddStop = form.stops.length < MAX_BOOKING_STOPS;

  const addStop = () => {
    if (!canAddStop) return;
    onChange({ stops: [...form.stops, createBookingWaypoint()] });
  };

  const removeStop = (id: string) => {
    onChange({ stops: form.stops.filter((stop) => stop.id !== id) });
  };

  return (
    <div className="relative z-10 space-y-3 overflow-visible p-3 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <RideNowToggle rideNow={form.rideNow} onChange={(rideNow) => onChange({ rideNow })} />
        <ServiceToggle hourly={form.hourly} onChange={(hourly) => onChange({ hourly })} />
      </div>

      {!form.rideNow && (
        <div className="grid gap-2 sm:grid-cols-2">
          <PickupDateField
            id="pickup-date"
            label="Pickup Date"
            icon={Calendar}
            value={form.pickupDate}
            error={errors.pickupDate}
            onChange={(pickupDate) => onChange({ pickupDate })}
          />
          <PickupTimeField
            id="pickup-time"
            label="Pickup Time"
            icon={Clock}
            value={form.pickupTime}
            error={errors.pickupTime}
            onChange={(pickupTime) => onChange({ pickupTime })}
          />
        </div>
      )}

      {form.hourly && (
        <div>
          <div className="grid gap-2 sm:grid-cols-2">
            <NumberStepper
              label="Trip Duration Hours"
              required
              fullWidth
              blankWhenZero
              value={form.tripDurationHours}
              min={0}
              max={12}
              onChange={(tripDurationHours) => onChange({ tripDurationHours })}
            />
            <NumberStepper
              label="Trip Duration Mins"
              required
              fullWidth
              value={form.tripDurationMins}
              min={0}
              max={59}
              onChange={(tripDurationMins) => onChange({ tripDurationMins })}
            />
          </div>
          {errors.tripDuration && (
            <p className="mt-1 text-[10px] text-red-600" role="alert">
              {errors.tripDuration}
            </p>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-stretch gap-2">
            <div className="relative flex w-3 shrink-0 flex-col items-center justify-between py-5">
              <span
                className="absolute left-1/2 top-5 bottom-5 w-px -translate-x-1/2 bg-neutral-300"
                aria-hidden
              />
              <RouteEndpointMarker />
              {form.stops.map((stop) => (
                <RouteStopDot key={stop.id} />
              ))}
              <RouteEndpointMarker />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <LocationFields
                idPrefix="pickup"
                title="Pickup"
                kind={form.pickupKind}
                value={form.pickupLocation}
                error={errors.pickupLocation}
                proximity={mapProximity}
                airportRole="pickup"
                airline={form.pickupAirline}
                flightNumber={form.pickupFlightNumber}
                flightTime={form.pickupArrivalTime}
                airportErrors={{
                  airline: errors.pickupAirline,
                  flightNumber: errors.pickupFlightNumber,
                }}
                onAirportChange={(patch) => {
                  onChange({
                    ...(patch.airline !== undefined ? { pickupAirline: patch.airline } : {}),
                    ...(patch.flightNumber !== undefined
                      ? { pickupFlightNumber: patch.flightNumber }
                      : {}),
                    ...(patch.flightTime !== undefined
                      ? { pickupArrivalTime: patch.flightTime }
                      : {}),
                  });
                }}
                onKindChange={(pickupKind) =>
                  onChange({
                    pickupKind,
                    pickupLocation: '',
                    pickupAirline: '',
                    pickupFlightNumber: '',
                    pickupArrivalTime: '',
                  })
                }
                onValueChange={(pickupLocation) => onChange({ pickupLocation })}
              />

              {form.stops.map((stop, index) => (
                <LocationFields
                  key={stop.id}
                  variant="stop"
                  idPrefix={stop.id}
                  title={`Stop #${index + 1}`}
                  kind={stop.kind}
                  value={stop.location}
                  error={errors.stopLocations?.[stop.id]}
                  proximity={mapProximity}
                  onKindChange={(kind) =>
                    onChange({ stops: updateStop(form.stops, stop.id, { kind, location: '' }) })
                  }
                  onValueChange={(location) =>
                    onChange({ stops: updateStop(form.stops, stop.id, { location }) })
                  }
                  onRemove={() => removeStop(stop.id)}
                />
              ))}

              <LocationFields
                idPrefix="dropoff"
                title="Dropoff"
                kind={form.dropoffKind}
                value={form.dropoffLocation}
                error={errors.dropoffLocation}
                proximity={mapProximity}
                airportRole="dropoff"
                airline={form.dropoffAirline}
                flightNumber={form.dropoffFlightNumber}
                flightTime={form.dropoffDepartureTime}
                airportErrors={{
                  airline: errors.dropoffAirline,
                  flightNumber: errors.dropoffFlightNumber,
                }}
                onAirportChange={(patch) => {
                  onChange({
                    ...(patch.airline !== undefined ? { dropoffAirline: patch.airline } : {}),
                    ...(patch.flightNumber !== undefined
                      ? { dropoffFlightNumber: patch.flightNumber }
                      : {}),
                    ...(patch.flightTime !== undefined
                      ? { dropoffDepartureTime: patch.flightTime }
                      : {}),
                  });
                }}
                onKindChange={(dropoffKind) =>
                  onChange({
                    dropoffKind,
                    dropoffLocation: '',
                    dropoffAirline: '',
                    dropoffFlightNumber: '',
                    dropoffDepartureTime: '',
                  })
                }
                onValueChange={(dropoffLocation) => onChange({ dropoffLocation })}
              />
            </div>
          </div>
          <div className="mt-2 ml-auto w-full min-w-[140px] max-w-[220px] shrink-0 sm:w-[46%]">
            <button
              type="button"
              className="ml-auto block text-[10px] font-bold tracking-wide text-neutral-900 underline decoration-neutral-900 underline-offset-2 hover:text-neutral-700 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:no-underline"
              disabled={!canAddStop}
              onClick={addStop}
            >
              + ADD STOP
              {!canAddStop ? ` (max ${MAX_BOOKING_STOPS})` : ''}
            </button>
          </div>
        </div>
      </div>

      <div className="flex w-full items-start justify-between gap-3 pt-1">
        <NumberStepper
          label="Travellers"
          required
          value={form.passengerCount}
          min={1}
          onChange={(passengerCount) => onChange({ passengerCount })}
          error={errors.passengerCount}
        />
        <div className="ml-auto w-full min-w-[140px] max-w-[220px] shrink-0 sm:w-[46%]">
          <NumberStepper
            label="Bags"
            fullWidth
            value={form.luggageCount}
            min={0}
            onChange={(luggageCount) => onChange({ luggageCount })}
          />
        </div>
      </div>
    </div>
  );
};

export default Step1WhereWhen;
