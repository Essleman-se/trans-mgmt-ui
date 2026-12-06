/** Matches backend micronet.booking.model.VehicleType enum names. */
export type VehicleTypeCode = 'SEDAN' | 'SUV' | 'VAN';

/** Backend micronet.booking.model.LocationType (SEARCH_ALL is UI-only). */
export type LocationTypeCode = 'ADDRESS' | 'AIRPORT' | 'LANDMARK';

export interface VehicleTypeOption {
  code: VehicleTypeCode;
  label: string;
}

export type BookingStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'UNPAID' | 'REFUNDED';

export interface BookingStop {
  id?: number;
  stopOrder?: number;
  location: string;
}

export interface Booking {
  id: number;
  userId?: number | null;
  userEmail?: string | null;
  guest: boolean;
  guestFirstName?: string | null;
  guestLastName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  guestAccessToken?: string | null;
  rideNow: boolean;
  hourly: boolean;
  pickupDateTime?: string | null;
  tripDurationHours?: number | null;
  tripDurationMins?: number | null;
  vehicleType?: VehicleTypeCode | null;
  pickupLocationType?: LocationTypeCode | null;
  pickupLocation: string;
  pickupAirline?: string | null;
  pickupFlightNumber?: string | null;
  pickupArrivalTime?: string | null;
  dropoffLocationType?: LocationTypeCode | null;
  dropoffLocation: string;
  dropoffAirline?: string | null;
  dropoffFlightNumber?: string | null;
  dropoffDepartureTime?: string | null;
  stops?: BookingStop[];
  passengerCount: number;
  luggageCount: number;
  status: BookingStatus;
  paymentStatus?: PaymentStatus | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  /** Present on POST /api/bookings when Stripe Checkout session is created. */
  checkoutUrl?: string | null;
}

/** GET /api/payments/session?session_id=… (Stripe Checkout session lookup). */
export interface PaymentSuccessResult {
  success?: boolean;
  message?: string;
  paymentStatus?: PaymentStatus | null;
  bookingId?: number;
  guestAccessToken?: string | null;
  booking?: Booking;
}

export interface BookingStopRequest {
  location: string;
}

export interface CreateBookingRequest {
  rideNow: boolean;
  hourly: boolean;
  pickupDateTime?: string | null;
  tripDurationHours?: number | null;
  tripDurationMins?: number | null;
  vehicleType?: VehicleTypeCode | null;
  pickupLocationType?: LocationTypeCode;
  pickupLocation: string;
  pickupAirline?: string;
  pickupFlightNumber?: string;
  pickupArrivalTime?: string | null;
  dropoffLocationType?: LocationTypeCode;
  dropoffLocation: string;
  dropoffAirline?: string;
  dropoffFlightNumber?: string;
  dropoffDepartureTime?: string | null;
  stops?: BookingStopRequest[];
  passengerCount: number;
  luggageCount: number;
  notes?: string;
  guestFirstName?: string;
  guestLastName?: string;
  guestEmail?: string;
  guestPhone?: string;
}

export interface BookingStatusUpdateRequest {
  status: Exclude<BookingStatus, 'REQUESTED'>;
}

export interface BookingVehicleTypeUpdateRequest {
  vehicleType: VehicleTypeCode;
}
