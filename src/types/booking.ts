/** Matches backend micronet.booking.model.VehicleType enum names. */
export type VehicleTypeCode = 'SEDAN' | 'SUV' | 'VAN';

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
  pickupLocation: string;
  dropoffLocation: string;
  passengerCount: number;
  luggageCount: number;
  status: BookingStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  rideNow: boolean;
  hourly: boolean;
  pickupDateTime?: string | null;
  tripDurationHours?: number | null;
  tripDurationMins?: number | null;
  vehicleType?: VehicleTypeCode | null;
  pickupLocation: string;
  dropoffLocation: string;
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
