import { describe, expect, it } from 'vitest';
import { createInitialBookingWizardState } from './bookingWizardDefaults';
import { hasStep2Errors, validateStep2 } from './validateStep2';

describe('validateStep2', () => {
  it('requires a vehicle type', () => {
    const form = createInitialBookingWizardState();
    const errors = validateStep2(form);
    expect(errors.vehicleType).toBeDefined();
    expect(hasStep2Errors(errors)).toBe(true);
  });

  it('passes when vehicle is selected', () => {
    const form = {
      ...createInitialBookingWizardState(),
      vehicleType: 'SEDAN' as const,
      vehicleTypeLabel: 'Sedan',
    };
    const errors = validateStep2(form);
    expect(hasStep2Errors(errors)).toBe(false);
  });
});
