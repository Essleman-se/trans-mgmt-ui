import type { Booking, PaymentSuccessResult } from '../types/booking';
import { getApiUrl, getAuthHeaders, isAuthRedirectResponse } from '../utils/api';
import { messageFromApiErrorBody } from '../utils/apiErrors';
import {
  readGuestBookingToken,
  readPendingCheckoutBookingId,
  storeGuestBookingToken,
} from '../utils/bookingPayment';
import { fetchBookingForPaymentPoll } from './pollBookingPayment';

async function parseJsonResponse<T>(response: Response): Promise<T> {
  if (isAuthRedirectResponse(response)) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(
      text
        ? `Unexpected server response (${response.status}): ${text.slice(0, 160)}`
        : `Unexpected server response (${response.status})`,
    );
  }

  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = messageFromApiErrorBody(errorData) || errorMessage;
    } catch {
      // use default
    }
    throw new Error(errorMessage);
  }

  return (await response.json()) as T;
}

function rethrowNetworkError(err: unknown): never {
  if (err instanceof TypeError && err.message === 'Failed to fetch') {
    throw new Error('Unable to reach the server. Make sure the backend is running on port 8080.');
  }
  throw err;
}

function rememberGuestToken(result: PaymentSuccessResult): void {
  if (result.guestAccessToken && result.bookingId) {
    storeGuestBookingToken(result.bookingId, result.guestAccessToken);
  }
}

function guestTokenForResult(
  result: PaymentSuccessResult,
  guestTokenHint?: string | null,
  bookingId?: number,
): string | null | undefined {
  return (
    guestTokenHint ??
    result.guestAccessToken ??
    result.booking?.guestAccessToken ??
    (bookingId ? readGuestBookingToken(bookingId) : null)
  );
}

/** Proxied in dev: GET /api/payments/session?session_id=cs_… (JSON; not the HTML /success page). */
export async function fetchPaymentSuccess(sessionId: string): Promise<PaymentSuccessResult> {
  try {
    const url = `${getApiUrl('/api/payments/session')}?session_id=${encodeURIComponent(sessionId)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...getAuthHeaders(),
      },
    });
    return await parseJsonResponse<PaymentSuccessResult>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/**
 * Single round-trip after Stripe redirect — does not block on polling.
 */
export async function loadBookingAfterStripeSession(
  sessionId: string,
  guestTokenHint?: string | null,
): Promise<Booking> {
  let result: PaymentSuccessResult;
  try {
    result = await fetchPaymentSuccess(sessionId);
  } catch (err) {
    const pendingId = readPendingCheckoutBookingId();
    if (pendingId) {
      const guestToken = guestTokenHint ?? readGuestBookingToken(pendingId);
      return fetchBookingForPaymentPoll(pendingId, guestToken);
    }
    throw err;
  }

  rememberGuestToken(result);

  if (result.booking) {
    return result.booking;
  }

  const bookingId = result.bookingId;
  if (bookingId === undefined || bookingId < 1) {
    throw new Error(result.message ?? 'Payment result did not include a booking.');
  }

  const guestToken = guestTokenForResult(result, guestTokenHint, bookingId);
  return fetchBookingForPaymentPoll(bookingId, guestToken);
}

/** @deprecated Prefer loadBookingAfterStripeSession + background poll on the success page. */
export async function resolveBookingAfterStripeSession(
  sessionId: string,
  guestTokenHint?: string | null,
): Promise<Booking> {
  return loadBookingAfterStripeSession(sessionId, guestTokenHint);
}
