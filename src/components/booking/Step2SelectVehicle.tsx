import { Bus, Car, CarFront, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchVehicleTypes } from '../../services/bookingApi';
import type { VehicleTypeCode, VehicleTypeOption } from '../../types/booking';
import type { BookingWizardFormState, Step2FieldErrors } from '../../types/bookingWizard';
import { bookingPrimaryBtnClass } from './bookingUiClasses';

const VEHICLE_HINTS: Record<VehicleTypeCode, string> = {
  SEDAN: 'Ideal for 1–3 passengers with standard luggage.',
  SUV: 'Comfortable for up to 5 passengers with extra luggage room.',
  VAN: 'Best for groups, families, and large luggage.',
};

function vehicleIcon(code: VehicleTypeCode) {
  switch (code) {
    case 'SUV':
      return CarFront;
    case 'VAN':
      return Bus;
    default:
      return Car;
  }
}

interface Step2SelectVehicleProps {
  form: BookingWizardFormState;
  errors: Step2FieldErrors;
  onChange: (patch: Partial<BookingWizardFormState>) => void;
}

const Step2SelectVehicle = ({ form, errors, onChange }: Step2SelectVehicleProps) => {
  const [options, setOptions] = useState<VehicleTypeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadOptions = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await fetchVehicleTypes();
      setOptions(list);
    } catch (err) {
      setOptions([]);
      setLoadError(err instanceof Error ? err.message : 'Could not load vehicle types.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOptions();
  }, [loadOptions]);

  return (
    <div className="space-y-4 p-3 sm:p-4">
      <div>
        <h2 className="text-[11px] font-bold uppercase tracking-wide text-neutral-900 sm:text-xs">
          Select vehicle
        </h2>
        <p className="mt-1 text-[11px] text-neutral-600 sm:text-xs">
          {form.passengerCount} traveller{form.passengerCount !== 1 ? 's' : ''}, {form.luggageCount}{' '}
          bag{form.luggageCount !== 1 ? 's' : ''}
        </p>
      </div>

      {loading && (
        <div
          className="flex items-center justify-center gap-2 py-12 text-sm text-neutral-500"
          role="status"
        >
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Loading vehicle options…
        </div>
      )}

      {!loading && loadError && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-4 text-center">
          <p className="text-[11px] text-red-800 sm:text-xs">{loadError}</p>
          <button type="button" className={`${bookingPrimaryBtnClass} mt-3`} onClick={() => void loadOptions()}>
            Retry
          </button>
        </div>
      )}

      {!loading && !loadError && options.length === 0 && (
        <p className="py-8 text-center text-sm text-neutral-500">No vehicle types are available right now.</p>
      )}

      {!loading && !loadError && options.length > 0 && (
        <ul className="space-y-2" role="listbox" aria-label="Vehicle type">
          {options.map((option) => {
            const selected = form.vehicleType === option.code;
            const Icon = vehicleIcon(option.code);
            const hint = VEHICLE_HINTS[option.code];

            return (
              <li key={option.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`flex w-full items-start gap-3 rounded-sm border px-3 py-3 text-left transition-colors ${
                    selected
                      ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                      : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-500 hover:bg-neutral-50'
                  } ${errors.vehicleType && !selected ? 'border-red-400' : ''}`}
                  onClick={() =>
                    onChange({ vehicleType: option.code, vehicleTypeLabel: option.label })
                  }
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${
                      selected ? 'bg-white/15' : 'bg-neutral-100'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${selected ? 'text-white' : 'text-neutral-800'}`}
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-tight">{option.label}</span>
                    {hint && (
                      <span
                        className={`mt-1 block text-[11px] leading-snug ${
                          selected ? 'text-neutral-200' : 'text-neutral-600'
                        }`}
                      >
                        {hint}
                      </span>
                    )}
                  </span>
                  <span
                    className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      selected ? 'border-white bg-white' : 'border-neutral-400 bg-white'
                    }`}
                    aria-hidden
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-neutral-900" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {errors.vehicleType && !loading && (
        <p className="text-[10px] text-red-600" role="alert">
          {errors.vehicleType}
        </p>
      )}
    </div>
  );
};

export default Step2SelectVehicle;
