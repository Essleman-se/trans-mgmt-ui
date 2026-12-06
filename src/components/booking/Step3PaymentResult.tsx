import { Loader2 } from 'lucide-react';
import type { Booking } from '../../types/booking';
import BookingConfirmationView from './BookingConfirmationView';

interface Step3PaymentResultProps {
  booking: Booking | null;
  guestAccessToken?: string | null;
  paid: boolean;
  backgroundPoll: boolean;
  loading?: boolean;
  error?: string | null;
}

const Step3PaymentResult = ({
  booking,
  guestAccessToken,
  paid,
  backgroundPoll,
  loading,
  error,
}: Step3PaymentResultProps) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 px-3 py-12 text-center sm:px-4">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-600" aria-hidden />
        <p className="text-sm text-neutral-700">Loading payment result…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-3 py-8 text-center sm:px-4">
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="space-y-0">
      {backgroundPoll && !paid && (
        <p className="border-b border-neutral-200 bg-neutral-50 px-3 py-2 text-center text-[11px] text-neutral-600 sm:px-4">
          <Loader2 className="mr-1 inline h-3 w-3 animate-spin" aria-hidden />
          Confirming payment with the server…
        </p>
      )}
      {!paid && !backgroundPoll && (
        <p className="border-b border-amber-200 bg-amber-50 px-3 py-2 text-center text-[11px] text-amber-900 sm:px-4">
          Payment is still processing (status: {booking.paymentStatus ?? 'unknown'}).
        </p>
      )}
      <BookingConfirmationView
        booking={booking}
        guestAccessToken={guestAccessToken}
        paymentConfirmed={paid}
      />
    </div>
  );
};

export default Step3PaymentResult;
