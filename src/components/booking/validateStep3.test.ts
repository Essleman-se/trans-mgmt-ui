import { describe, expect, it } from 'vitest';
import { createInitialBookingWizardState } from './bookingWizardDefaults';
import { hasStep3Errors, validateStep3 } from './validateStep3';

describe('validateStep3', () => {
  it('requires contact fields', () => {
    const errors = validateStep3(createInitialBookingWizardState());
    expect(errors.guestFirstName).toBeDefined();
    expect(errors.guestEmail).toBeDefined();
    expect(hasStep3Errors(errors)).toBe(true);
  });

  it('passes with valid contact', () => {
    const form = {
      ...createInitialBookingWizardState(),
      guestFirstName: 'Jane',
      guestLastName: 'Doe',
      guestEmail: 'jane@example.com',
      guestPhone: '+1 555 123 4567',
    };
    expect(hasStep3Errors(validateStep3(form))).toBe(false);
  });
});
