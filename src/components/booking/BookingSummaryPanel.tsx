import type { BookingWizardFormState } from '../../types/bookingWizard';
import { buildPickupDateTime } from './validateStep1';
import BookingMapView from './BookingMapView';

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
  const headerTitle = form.hourly
    ? 'CREATE NEW RESERVATION (HOURLY)'
    : 'CREATE NEW RESERVATION (TRANSFER)';

  return (
    <aside className="flex min-h-[420px] flex-col overflow-hidden rounded-sm bg-white shadow-sm lg:min-h-[520px]">
      <div className="bg-neutral-900 px-4 py-3 text-center text-xs font-bold tracking-wide text-white sm:text-sm">
        {headerTitle}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 text-sm">
        {showTripSummary ? (
          <dl className="shrink-0 space-y-2 border-b border-neutral-200 pb-3 text-neutral-800">
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">When</dt>
              <dd>{formatWhen(form)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">Pickup</dt>
              <dd>
                {form.pickupLocation.trim() || '—'}
                {form.pickupKind === 'AIRPORT' &&
                  (form.pickupAirline.trim() || form.pickupFlightNumber.trim()) && (
                    <span className="mt-0.5 block text-[10px] font-normal text-neutral-600">
                      {[form.pickupAirline, form.pickupFlightNumber].filter(Boolean).join(' ')}
                      {form.pickupArrivalTime ? ` · Arr ${form.pickupArrivalTime}` : ''}
                    </span>
                  )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-neutral-500">Drop-off</dt>
              <dd>
                {form.dropoffLocation.trim() || '—'}
                {form.dropoffKind === 'AIRPORT' &&
                  (form.dropoffAirline.trim() || form.dropoffFlightNumber.trim()) && (
                    <span className="mt-0.5 block text-[10px] font-normal text-neutral-600">
                      {[form.dropoffAirline, form.dropoffFlightNumber].filter(Boolean).join(' ')}
                      {form.dropoffDepartureTime ? ` · Dep ${form.dropoffDepartureTime}` : ''}
                    </span>
                  )}
              </dd>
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
            {(form.guestFirstName.trim() || form.guestLastName.trim()) && (
              <div>
                <dt className="text-xs font-semibold uppercase text-neutral-500">Contact</dt>
                <dd>
                  {[form.guestFirstName, form.guestLastName].filter(Boolean).join(' ').trim() || '—'}
                </dd>
              </div>
            )}
            {form.guestEmail.trim() && (
              <div>
                <dt className="text-xs font-semibold uppercase text-neutral-500">Email</dt>
                <dd>{form.guestEmail.trim()}</dd>
              </div>
            )}
            {form.guestPhone.trim() && (
              <div>
                <dt className="text-xs font-semibold uppercase text-neutral-500">Phone</dt>
                <dd>{form.guestPhone.trim()}</dd>
              </div>
            )}
          </dl>
        ) : null}

        <BookingMapView form={form} className="min-h-[260px] w-full flex-1 lg:min-h-[320px]" />
      </div>
    </aside>
  );
};

export default BookingSummaryPanel;
