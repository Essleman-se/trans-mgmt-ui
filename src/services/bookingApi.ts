import { authFetch, getApiUrl, getAuthHeaders, isAuthRedirectResponse } from '../utils/api';
import { messageFromApiErrorBody } from '../utils/apiErrors';
import type {
  Booking,
  BookingStatusUpdateRequest,
  BookingVehicleTypeUpdateRequest,
  CreateBookingRequest,
  VehicleTypeOption,
} from '../types/booking';
import type { BookingWizardFormState } from '../types/bookingWizard';
import { buildCreateBookingRequest } from './buildCreateBookingRequest';

async function parseJsonResponse<T>(response: Response): Promise<T> {
  if (isAuthRedirectResponse(response)) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(
      text
        ? `Unexpected server response (${response.status}): ${text.slice(0, 120)}`
        : `Unexpected server response (${response.status})`,
    );
  }

  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = messageFromApiErrorBody(errorData) || errorMessage;
    } catch {
      // use default message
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

/** GET /api/bookings/vehicle-types — public; options for the booking form. */
export async function fetchVehicleTypes(): Promise<VehicleTypeOption[]> {
  try {
    const response = await fetch(getApiUrl('/api/bookings/vehicle-types'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return await parseJsonResponse<VehicleTypeOption[]>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** POST /api/bookings — creates booking; returns checkoutUrl for Stripe Checkout redirect. */
export async function createBooking(data: CreateBookingRequest): Promise<Booking> {
  try {
    const response = await fetch(getApiUrl('/api/bookings'), {
      method: 'POST',
      headers: {
        ...getAuthHeaders({ 'Content-Type': 'application/json' }),
      },
      body: JSON.stringify(data),
    });
    return await parseJsonResponse<Booking>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** Build API payload from wizard state and POST /api/bookings (no Stripe). */
export async function submitBookingFromWizard(state: BookingWizardFormState): Promise<Booking> {
  return createBooking(buildCreateBookingRequest(state));
}

/** GET /api/bookings — USER: own; ADMIN: all. */
export async function fetchBookings(): Promise<Booking[]> {
  try {
    const response = await authFetch(getApiUrl('/api/bookings'), { method: 'GET' });
    return await parseJsonResponse<Booking[]>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** GET /api/bookings/{id} */
export async function fetchBookingById(id: number): Promise<Booking> {
  try {
    const response = await authFetch(getApiUrl(`/api/bookings/${id}`), { method: 'GET' });
    return await parseJsonResponse<Booking>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** PATCH /api/bookings/{id}/cancel — logged-in; REQUESTED only. */
export async function cancelBooking(id: number): Promise<Booking> {
  try {
    const response = await authFetch(getApiUrl(`/api/bookings/${id}/cancel`), { method: 'PATCH' });
    return await parseJsonResponse<Booking>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** GET /api/bookings/guest/{id}?token=... */
export async function fetchGuestBooking(id: number, token: string): Promise<Booking> {
  try {
    const url = `${getApiUrl(`/api/bookings/guest/${id}`)}?token=${encodeURIComponent(token)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return await parseJsonResponse<Booking>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** PATCH /api/bookings/guest/{id}/cancel?token=... */
export async function cancelGuestBooking(id: number, token: string): Promise<Booking> {
  try {
    const url = `${getApiUrl(`/api/bookings/guest/${id}/cancel`)}?token=${encodeURIComponent(token)}`;
    const response = await fetch(url, { method: 'PATCH' });
    return await parseJsonResponse<Booking>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** PATCH /api/bookings/{id}/status — ADMIN only. */
export async function updateBookingStatus(
  id: number,
  data: BookingStatusUpdateRequest,
): Promise<Booking> {
  try {
    const response = await authFetch(getApiUrl(`/api/bookings/${id}/status`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await parseJsonResponse<Booking>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}

/** PATCH /api/bookings/{id}/vehicle-type — ADMIN only. */
export async function assignBookingVehicleType(
  id: number,
  data: BookingVehicleTypeUpdateRequest,
): Promise<Booking> {
  try {
    const response = await authFetch(getApiUrl(`/api/bookings/${id}/vehicle-type`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await parseJsonResponse<Booking>(response);
  } catch (err) {
    rethrowNetworkError(err);
  }
}
