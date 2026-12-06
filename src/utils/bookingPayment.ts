/** Backend payment state (Stripe webhook sets PAID). */
export type BookingPaymentMode = 'checkout' | 'direct';

export function getBookingPaymentMode(): BookingPaymentMode {
  const mode = import.meta.env.VITE_BOOKING_PAYMENT_MODE?.trim().toLowerCase();
  if (mode === 'direct') return 'direct';
  return 'checkout';
}

/** Stripe return lands on the booking wizard (Payment & Confirm tab). */
export function getBookingSuccessPath(): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalized = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${normalized}/book`;
}

export function getBookingSuccessUrl(): string {
  return `${window.location.origin}${getBookingSuccessPath()}`;
}

/**
 * Configure Stripe Checkout success_url on the backend to this pattern (not :8080/api/…).
 * Stripe replaces {CHECKOUT_SESSION_ID} when creating the session.
 */
export function getStripeCheckoutSuccessUrlTemplate(): string {
  return `${getBookingSuccessUrl()}?session_id={CHECKOUT_SESSION_ID}`;
}

export function rememberBookingCheckoutOrigin(): void {
  sessionStorage.setItem('booking_frontend_origin', window.location.origin);
}

export function storeGuestBookingToken(bookingId: number, token: string): void {
  sessionStorage.setItem(`booking_guest_token_${bookingId}`, token);
}

/** Remember booking id before Stripe redirect (fallback if session lookup is unavailable). */
export function storePendingCheckoutBookingId(bookingId: number): void {
  sessionStorage.setItem('booking_pending_checkout_id', String(bookingId));
}

export function readPendingCheckoutBookingId(): number | null {
  const raw = sessionStorage.getItem('booking_pending_checkout_id');
  if (!raw) return null;
  const id = Number.parseInt(raw, 10);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export function clearPendingCheckoutBookingId(): void {
  sessionStorage.removeItem('booking_pending_checkout_id');
}

export function readGuestBookingToken(bookingId: number): string | null {
  return sessionStorage.getItem(`booking_guest_token_${bookingId}`);
}

export function isBookingPaid(paymentStatus: string | null | undefined): boolean {
  return paymentStatus?.toUpperCase() === 'PAID';
}

export function redirectToStripeCheckout(checkoutUrl: string): void {
  window.location.assign(checkoutUrl);
}
