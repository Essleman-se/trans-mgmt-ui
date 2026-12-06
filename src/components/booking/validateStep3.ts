import type { BookingWizardFormState, Step3FieldErrors } from '../../types/bookingWizard';
import { normalizeEmail } from '../../utils/email';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function validateStep3(state: BookingWizardFormState): Step3FieldErrors {
  const errors: Step3FieldErrors = {};

  if (!state.guestFirstName.trim()) {
    errors.guestFirstName = 'Enter a first name.';
  }
  if (!state.guestLastName.trim()) {
    errors.guestLastName = 'Enter a last name.';
  }

  const email = normalizeEmail(state.guestEmail);
  if (!email) {
    errors.guestEmail = 'Enter an email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.guestEmail = 'Enter a valid email address.';
  }

  const phone = state.guestPhone.trim();
  if (!phone) {
    errors.guestPhone = 'Enter a phone number.';
  } else if (phoneDigits(phone).length < 7) {
    errors.guestPhone = 'Enter a valid phone number.';
  }

  return errors;
}

export function hasStep3Errors(errors: Step3FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
