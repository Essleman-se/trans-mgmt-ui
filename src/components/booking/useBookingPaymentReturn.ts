import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { loadBookingAfterStripeSession } from '../../services/paymentApi';
import { fetchBookingForPaymentPoll, pollBookingUntilPaid } from '../../services/pollBookingPayment';
import type { Booking } from '../../types/booking';
import {
  clearPendingCheckoutBookingId,
  isBookingPaid,
  readGuestBookingToken,
  readPendingCheckoutBookingId,
} from '../../utils/bookingPayment';

const BACKGROUND_POLL_ATTEMPTS = 12;

export function useBookingPaymentReturn() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id')?.trim() || '';
  const bookingIdParam = searchParams.get('bookingId');
  const tokenParam = searchParams.get('token');
  const bookingId = bookingIdParam ? Number.parseInt(bookingIdParam, 10) : Number.NaN;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backgroundPoll, setBackgroundPoll] = useState(false);
  const pollStarted = useRef(false);

  const isReturnFlow =
    sessionId.length > 0 || (Number.isFinite(bookingId) && bookingId >= 1);

  const guestTokenHint = useCallback(() => {
    const pendingId = readPendingCheckoutBookingId();
    const id = Number.isFinite(bookingId) && bookingId > 0 ? bookingId : pendingId;
    if (tokenParam) return tokenParam;
    if (id) return readGuestBookingToken(id);
    return null;
  }, [bookingId, tokenParam]);

  useEffect(() => {
    if (!isReturnFlow) return;

    pollStarted.current = false;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        if (sessionId) {
          const result = await loadBookingAfterStripeSession(sessionId, guestTokenHint());
          setBooking(result);
          if (isBookingPaid(result.paymentStatus)) {
            clearPendingCheckoutBookingId();
          }
          return;
        }

        const guestToken = guestTokenHint();
        const initial = await fetchBookingForPaymentPoll(bookingId, guestToken);
        setBooking(initial);
        if (isBookingPaid(initial.paymentStatus)) {
          clearPendingCheckoutBookingId();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not confirm payment.');
      } finally {
        setLoading(false);
      }
    })();
  }, [sessionId, bookingId, tokenParam, guestTokenHint, isReturnFlow]);

  useEffect(() => {
    if (!booking || isBookingPaid(booking.paymentStatus) || pollStarted.current) {
      return;
    }
    pollStarted.current = true;
    setBackgroundPoll(true);

    const guestToken = tokenParam ?? readGuestBookingToken(booking.id);

    void (async () => {
      try {
        const updated = await pollBookingUntilPaid({
          bookingId: booking.id,
          guestToken,
          maxAttempts: BACKGROUND_POLL_ATTEMPTS,
        });
        setBooking(updated);
        if (isBookingPaid(updated.paymentStatus)) {
          clearPendingCheckoutBookingId();
        }
      } catch {
        // keep last booking
      } finally {
        setBackgroundPoll(false);
      }
    })();
  }, [booking, tokenParam]);

  const guestAccessToken = tokenParam ?? (booking ? readGuestBookingToken(booking.id) : null);
  const paid = booking ? isBookingPaid(booking.paymentStatus) : false;

  return {
    booking,
    loading,
    error,
    backgroundPoll,
    paid,
    guestAccessToken,
    isReturnFlow,
  };
}
