import type { Booking } from '../types/booking';
import { isBookingPaid } from '../utils/bookingPayment';
import { fetchBookingById, fetchGuestBooking } from './bookingApi';

export interface PollBookingOptions {
  bookingId: number;
  guestToken?: string | null;
  intervalMs?: number;
  maxAttempts?: number;
}

const DEFAULT_INTERVAL_MS = 2000;
const DEFAULT_MAX_ATTEMPTS = 30;

export async function fetchBookingForPaymentPoll(
  bookingId: number,
  guestToken?: string | null,
): Promise<Booking> {
  if (guestToken?.trim()) {
    return fetchGuestBooking(bookingId, guestToken.trim());
  }
  return fetchBookingById(bookingId);
}

/** Poll until paymentStatus is PAID or attempts exhausted. */
export async function pollBookingUntilPaid({
  bookingId,
  guestToken,
  intervalMs = DEFAULT_INTERVAL_MS,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
}: PollBookingOptions): Promise<Booking> {
  let last: Booking | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    last = await fetchBookingForPaymentPoll(bookingId, guestToken);
    if (isBookingPaid(last.paymentStatus)) {
      return last;
    }
    if (attempt < maxAttempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  if (last) return last;
  throw new Error('Could not load booking.');
}
