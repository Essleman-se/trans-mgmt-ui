import type { VehicleTypeCode } from './booking';

/** UI-only location filters (v1); still one text field sent to the API. */
export type LocationKind = 'SEARCH_ALL' | 'ADDRESS' | 'AIRPORT' | 'LANDMARK';

export type BookingWizardStep = 1 | 2 | 3;

export interface BookingWaypoint {
  id: string;
  kind: LocationKind;
  location: string;
}

export interface BookingWizardFormState {
  rideNow: boolean;
  hourly: boolean;
  pickupDate: string;
  pickupTime: string;
  tripDurationHours: number;
  tripDurationMins: number;
  pickupKind: LocationKind;
  pickupLocation: string;
  pickupAirline: string;
  pickupFlightNumber: string;
  /** HH:mm — flight arrival when pickup is an airport. */
  pickupArrivalTime: string;
  /** Intermediate stops between pickup and dropoff (order preserved). */
  stops: BookingWaypoint[];
  dropoffKind: LocationKind;
  dropoffLocation: string;
  dropoffAirline: string;
  dropoffFlightNumber: string;
  /** HH:mm — flight departure when dropoff is an airport. */
  dropoffDepartureTime: string;
  passengerCount: number;
  luggageCount: number;
  vehicleType: VehicleTypeCode | null;
  /** Display label from GET /vehicle-types when user selects a card. */
  vehicleTypeLabel: string;
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  guestPhone: string;
}

export type Step1FieldErrors = Partial<
  Record<
    | 'pickupDate'
    | 'pickupTime'
    | 'tripDuration'
    | 'pickupLocation'
    | 'dropoffLocation'
    | 'passengerCount'
    | 'pickupAirline'
    | 'pickupFlightNumber'
    | 'dropoffAirline'
    | 'dropoffFlightNumber',
    string
  >
> & {
  stopLocations?: Record<string, string>;
};

export type Step2FieldErrors = Partial<Record<'vehicleType', string>>;

export type Step3FieldErrors = Partial<
  Record<'guestFirstName' | 'guestLastName' | 'guestEmail' | 'guestPhone' | 'payment', string>
>;
