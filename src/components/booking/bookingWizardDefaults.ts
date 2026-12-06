import type { BookingWaypoint, BookingWizardFormState } from '../../types/bookingWizard';

export const MAX_BOOKING_STOPS = 5;

let stopIdCounter = 0;

export function createBookingWaypoint(): BookingWaypoint {
  stopIdCounter += 1;
  return {
    id: `stop-${stopIdCounter}-${Date.now()}`,
    kind: 'SEARCH_ALL',
    location: '',
  };
}

export function createInitialBookingWizardState(): BookingWizardFormState {
  return {
    rideNow: false,
    hourly: false,
    pickupDate: '',
    pickupTime: '',
    tripDurationHours: 0,
    tripDurationMins: 0,
    pickupKind: 'SEARCH_ALL',
    pickupLocation: '',
    pickupAirline: '',
    pickupFlightNumber: '',
    pickupArrivalTime: '',
    stops: [],
    dropoffKind: 'SEARCH_ALL',
    dropoffLocation: '',
    dropoffAirline: '',
    dropoffFlightNumber: '',
    dropoffDepartureTime: '',
    passengerCount: 1,
    luggageCount: 0,
    vehicleType: null,
    vehicleTypeLabel: '',
    guestFirstName: '',
    guestLastName: '',
    guestEmail: '',
    guestPhone: '',
  };
}
