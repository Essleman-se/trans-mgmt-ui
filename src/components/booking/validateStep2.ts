import type { BookingWizardFormState, Step2FieldErrors } from '../../types/bookingWizard';

export function validateStep2(state: BookingWizardFormState): Step2FieldErrors {
  const errors: Step2FieldErrors = {};
  if (!state.vehicleType) {
    errors.vehicleType = 'Select a vehicle type to continue.';
  }
  return errors;
}

export function hasStep2Errors(errors: Step2FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
