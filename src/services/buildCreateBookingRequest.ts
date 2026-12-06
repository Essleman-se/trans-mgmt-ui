import type { CreateBookingRequest } from '../types/booking';
import type { BookingWizardFormState } from '../types/bookingWizard';
import { normalizeEmail } from '../utils/email';
import { toApiLocationType } from '../utils/locationType';
import { buildPickupDateTime } from '../components/booking/validateStep1';

function combineDateAndTime(date: string, time: string): string | null {
  const t = time.trim();
  if (!t) return null;
  const day = date.trim() || new Date().toISOString().slice(0, 10);
  return `${day}T${t}`;
}

/** Maps wizard state to POST /api/bookings (or checkout) body. */
export function buildCreateBookingRequest(state: BookingWizardFormState): CreateBookingRequest {
  const pickupDateTime = buildPickupDateTime(state);
  const stops = state.stops
    .map((stop) => stop.location.trim())
    .filter(Boolean)
    .map((location) => ({ location }));

  const pickupLocationType = toApiLocationType(state.pickupKind);
  const dropoffLocationType = toApiLocationType(state.dropoffKind);

  const body: CreateBookingRequest = {
    rideNow: state.rideNow,
    hourly: state.hourly,
    pickupDateTime: state.rideNow ? null : pickupDateTime,
    tripDurationHours: state.hourly ? state.tripDurationHours : null,
    tripDurationMins: state.hourly ? state.tripDurationMins : null,
    vehicleType: state.vehicleType,
    pickupLocation: state.pickupLocation.trim(),
    dropoffLocation: state.dropoffLocation.trim(),
    ...(stops.length > 0 ? { stops } : {}),
    passengerCount: state.passengerCount,
    luggageCount: state.luggageCount,
    guestFirstName: state.guestFirstName.trim(),
    guestLastName: state.guestLastName.trim(),
    guestEmail: normalizeEmail(state.guestEmail),
    guestPhone: state.guestPhone.trim(),
  };

  if (pickupLocationType) {
    body.pickupLocationType = pickupLocationType;
  }
  if (dropoffLocationType) {
    body.dropoffLocationType = dropoffLocationType;
  }

  if (state.pickupKind === 'AIRPORT') {
    body.pickupAirline = state.pickupAirline.trim();
    body.pickupFlightNumber = state.pickupFlightNumber.trim();
    body.pickupArrivalTime = combineDateAndTime(state.pickupDate, state.pickupArrivalTime);
  }

  if (state.dropoffKind === 'AIRPORT') {
    body.dropoffAirline = state.dropoffAirline.trim();
    body.dropoffFlightNumber = state.dropoffFlightNumber.trim();
    body.dropoffDepartureTime = combineDateAndTime(state.pickupDate, state.dropoffDepartureTime);
  }

  return body;
}