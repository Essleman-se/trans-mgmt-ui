import { describe, expect, it } from 'vitest';
import { createInitialBookingWizardState } from './bookingWizardDefaults';
import { buildPickupDateTime, hasStep1Errors, validateStep1 } from './validateStep1';

describe('validateStep1', () => {
  it('returns no errors for a valid transfer trip', () => {
    const form = {
      ...createInitialBookingWizardState(),
      pickupDate: '2026-10-20',
      pickupTime: '13:00',
      pickupLocation: 'SeaTac Airport',
      dropoffLocation: 'Space Needle',
      passengerCount: 2,
    };
    const errors = validateStep1(form);
    expect(hasStep1Errors(errors)).toBe(false);
  });

  it('requires date and time when ride now is off', () => {
    const form = createInitialBookingWizardState();
    const errors = validateStep1(form);
    expect(errors.pickupDate).toBeDefined();
    expect(errors.pickupTime).toBeDefined();
  });

  it('skips date and time when ride now is on', () => {
    const form = {
      ...createInitialBookingWizardState(),
      rideNow: true,
      pickupLocation: 'A',
      dropoffLocation: 'B',
    };
    const errors = validateStep1(form);
    expect(errors.pickupDate).toBeUndefined();
    expect(errors.pickupTime).toBeUndefined();
  });

  it('requires at least one hour for hourly trips', () => {
    const form = {
      ...createInitialBookingWizardState(),
      hourly: true,
      pickupLocation: 'A',
      dropoffLocation: 'B',
      tripDurationHours: 0,
      tripDurationMins: 30,
    };
    const errors = validateStep1(form);
    expect(errors.tripDuration).toBeDefined();
  });

  it('requires airline and flight number for airport pickup', () => {
    const form = {
      ...createInitialBookingWizardState(),
      pickupDate: '2026-10-20',
      pickupTime: '10:00',
      pickupKind: 'AIRPORT' as const,
      pickupLocation: 'SEA',
      dropoffLocation: 'Hotel',
    };
    const errors = validateStep1(form);
    expect(errors.pickupAirline).toBeDefined();
    expect(errors.pickupFlightNumber).toBeDefined();
  });

  it('flags empty intermediate stops', () => {
    const form = {
      ...createInitialBookingWizardState(),
      pickupDate: '2026-10-20',
      pickupTime: '10:00',
      pickupLocation: 'A',
      dropoffLocation: 'B',
      stops: [{ id: 's1', kind: 'SEARCH_ALL' as const, location: '' }],
    };
    const errors = validateStep1(form);
    expect(errors.stopLocations?.s1).toBeDefined();
    expect(hasStep1Errors(errors)).toBe(true);
  });
});

describe('buildPickupDateTime', () => {
  it('combines date and time for scheduled trips', () => {
    const form = {
      ...createInitialBookingWizardState(),
      pickupDate: '2026-10-20',
      pickupTime: '13:30',
    };
    expect(buildPickupDateTime(form)).toBe('2026-10-20T13:30');
  });

  it('returns null for ride now', () => {
    const form = { ...createInitialBookingWizardState(), rideNow: true };
    expect(buildPickupDateTime(form)).toBeNull();
  });
});
