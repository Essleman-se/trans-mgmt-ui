import type { BookingWizardFormState } from '../../types/bookingWizard';
import { buildPickupDateTime } from './validateStep1';

interface BookingSummaryPanelProps {
  form: BookingWizardFormState;
  showTripSummary?: boolean;
}

function formatWhen(form: BookingWizardFormState): string {
  if (form.rideNow) return 'As soon as possible';
  const iso = buildPickupDateTime(form);
  if (!iso) return 'Date & time not set';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const BookingSummaryPanel = ({ form, showTripSummary = true }: BookingSummaryPanelProps) => {
  const hasAnyLocation =
    form.pickupLocation.trim().length > 0 || form.dropoffLocation.trim().length > 0;

  const headerTitle = form.hourly
    ? 'CREATE NEW RESERVATION (HOURLY)'
    : 'CREATE NEW RESERVATION (TRANSFER)';

  return (
    <aside className="flex min-h-[420px] flex-col overflow-hidden rounded-sm bg-white shadow-sm lg:min-h-[520px]">
      <div className="bg-neutral-900 px-4 py-3 text-center text-xs font-bold tracking-wide text-white sm:text-sm">
        {headerTitle}
      </div>

      {showTripSummary ? (
        <div className="flex flex-1 flex-col gap-3 p-4 text-sm">
          <dl className="space-y-2 border-b border-neutral-200 pb-3 text-neutral-800">
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">When</dt>
              <dd>{formatWhen(form)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">Pickup</dt>
              <dd>{form.pickupLocation.trim() || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">Drop-off</dt>
              <dd>{form.dropoffLocation.trim() || '—'}</dd>
            </div>
            {form.stops.length > 0 && (
              <div>
                <dt className="text-xs font-semibold uppercase text-neutral-500">Stops</dt>
                <dd>
                  {form.stops
                    .map((s, i) => s.location.trim() || `Stop #${i + 1} (not set)`)
                    .join(' → ')}
                </dd>
              </div>
            )}
            {form.vehicleType && (
              <div>
                <dt className="text-xs font-semibold uppercase text-neutral-500">Vehicle</dt>
                <dd>{form.vehicleTypeLabel || form.vehicleType}</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-1 items-center justify-center px-4 text-center text-sm text-neutral-400">
            {hasAnyLocation
              ? 'Map preview (Mapbox in step B6)'
              : 'Map will be loaded once you specify any location...'}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center px-6 py-12 text-center text-sm text-neutral-400">
          {hasAnyLocation
            ? 'Map preview (Mapbox in step B6)'
            : 'Map will be loaded once you specify any location...'}
        </div>
      )}
    </aside>
  );
};

export default BookingSummaryPanel;
