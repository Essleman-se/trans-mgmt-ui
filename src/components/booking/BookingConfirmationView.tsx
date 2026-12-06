import { Link } from 'react-router-dom';
import type { Booking } from '../../types/booking';
import { bookingPrimaryBtnClass } from './bookingUiClasses';

interface BookingConfirmationViewProps {
  booking: Booking;
  guestAccessToken?: string | null;
  paymentConfirmed?: boolean;
}

const BookingConfirmationView = ({
  booking,
  guestAccessToken,
  paymentConfirmed = false,
}: BookingConfirmationViewProps) => {
  return (
    <div className="space-y-4 p-6 text-center sm:p-8">
      <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-900">
        {paymentConfirmed ? 'Payment confirmed' : 'Booking received'}
      </h2>
      <p className="text-sm text-neutral-600">
        {paymentConfirmed
          ? 'Your ride is booked and payment was successful.'
          : 'Your reservation was created. Complete payment if you have not already.'}
      </p>
      <dl className="mx-auto max-w-sm space-y-2 rounded-sm border border-neutral-200 bg-neutral-50 px-4 py-3 text-left text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-neutral-500">Booking ID</dt>
          <dd className="font-semibold text-neutral-900">#{booking.id}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-neutral-500">Status</dt>
          <dd className="font-medium text-neutral-900">{booking.status}</dd>
        </div>
        {booking.paymentStatus && (
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-500">Payment</dt>
            <dd className="font-medium text-neutral-900">{booking.paymentStatus}</dd>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <dt className="text-neutral-500">Pickup</dt>
          <dd className="text-right text-neutral-900">{booking.pickupLocation}</dd>
        </div>
        {booking.stops && booking.stops.length > 0 && (
          <div>
            <dt className="text-neutral-500">Stops</dt>
            <dd className="mt-1 text-right text-neutral-900">
              {booking.stops
                .slice()
                .sort((a, b) => (a.stopOrder ?? 0) - (b.stopOrder ?? 0))
                .map((s) => s.location)
                .join(' → ')}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <dt className="text-neutral-500">Drop-off</dt>
          <dd className="text-right text-neutral-900">{booking.dropoffLocation}</dd>
        </div>
      </dl>
      {guestAccessToken && (
        <p className="text-[11px] text-neutral-500">
          Save your guest reference to manage this booking when guest access is enabled.
        </p>
      )}
      <Link to="/" className={`${bookingPrimaryBtnClass} inline-flex`}>
        Back to home
      </Link>
    </div>
  );
};

export default BookingConfirmationView;
