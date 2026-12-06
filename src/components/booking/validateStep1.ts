import type { BookingWizardFormState, Step1FieldErrors } from '../../types/bookingWizard';

export function validateStep1(state: BookingWizardFormState): Step1FieldErrors {
  const errors: Step1FieldErrors = {};

  if (!state.rideNow) {
    if (!state.pickupDate.trim()) {
      errors.pickupDate = 'Select a pickup date.';
    }
    if (!state.pickupTime.trim()) {
      errors.pickupTime = 'Select a pickup time.';
    }
  }

  if (state.hourly) {
    const totalMins = state.tripDurationHours * 60 + state.tripDurationMins;
    if (totalMins < 60) {
      errors.tripDuration = 'Hourly trips need at least 1 hour total duration.';
    }
  }

  if (!state.pickupLocation.trim()) {
    errors.pickupLocation = 'Enter a pickup location.';
  }

  if (state.pickupKind === 'AIRPORT') {
    if (!state.pickupAirline.trim()) {
      errors.pickupAirline = 'Select an airline.';
    }
    if (!state.pickupFlightNumber.trim()) {
      errors.pickupFlightNumber = 'Enter a flight number.';
    }
  }

  if (!state.dropoffLocation.trim()) {
    errors.dropoffLocation = 'Enter a drop-off location.';
  }

  if (state.dropoffKind === 'AIRPORT') {
    if (!state.dropoffAirline.trim()) {
      errors.dropoffAirline = 'Select an airline.';
    }
    if (!state.dropoffFlightNumber.trim()) {
      errors.dropoffFlightNumber = 'Enter a flight number.';
    }
  }

  for (const stop of state.stops) {
    if (!stop.location.trim()) {
      if (!errors.stopLocations) errors.stopLocations = {};
      errors.stopLocations[stop.id] = 'Enter a stop location.';
    }
  }

  if (state.passengerCount < 1) {
    errors.passengerCount = 'At least one traveller is required.';
  }

  return errors;
}

export function hasStep1Errors(errors: Step1FieldErrors): boolean {
  if (errors.stopLocations && Object.keys(errors.stopLocations).length > 0) {
    return true;
  }
  const { stopLocations: _ignored, ...rest } = errors;
  return Object.keys(rest).length > 0;
}

/** For API submit (B4): ISO local datetime from date + time fields. */
export function buildPickupDateTime(state: BookingWizardFormState): string | null {
  if (state.rideNow || !state.pickupDate || !state.pickupTime) return null;
  return `${state.pickupDate}T${state.pickupTime}`;
}
