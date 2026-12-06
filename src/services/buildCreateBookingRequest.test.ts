import { describe, expect, it } from 'vitest';
import { buildCreateBookingRequest } from './buildCreateBookingRequest';
import { createInitialBookingWizardState } from '../components/booking/bookingWizardDefaults';

describe('buildCreateBookingRequest', () => {
  it('maps wizard state to API payload without stops when none set', () => {
    const form = {
      ...createInitialBookingWizardState(),
      pickupDate: '2026-10-20',
      pickupTime: '14:00',
      pickupLocation: 'Pickup A',
      dropoffLocation: 'Dropoff B',
      vehicleType: 'SEDAN' as const,
      guestFirstName: 'Jane',
      guestLastName: 'Doe',
      guestEmail: 'Jane@Example.com',
      guestPhone: '555-0100',
      stops: [{ id: 's1', kind: 'SEARCH_ALL' as const, location: '   ' }],
    };
    const body = buildCreateBookingRequest(form);
    expect(body.pickupLocation).toBe('Pickup A');
    expect(body.guestEmail).toBe('jane@example.com');
    expect(body.pickupDateTime).toBe('2026-10-20T14:00');
    expect(body.vehicleType).toBe('SEDAN');
    expect(body.stops).toBeUndefined();
  });

  it('includes airport fields when pickup is AIRPORT', () => {
    const form = {
      ...createInitialBookingWizardState(),
      pickupDate: '2026-11-01',
      pickupKind: 'AIRPORT' as const,
      pickupLocation: 'SEA',
      pickupAirline: 'Alaska Airlines',
      pickupFlightNumber: 'AS123',
      pickupArrivalTime: '14:30',
      dropoffLocation: 'Downtown',
    };
    const body = buildCreateBookingRequest(form);
    expect(body.pickupLocationType).toBe('AIRPORT');
    expect(body.pickupAirline).toBe('Alaska Airlines');
    expect(body.pickupFlightNumber).toBe('AS123');
    expect(body.pickupArrivalTime).toBe('2026-11-01T14:30');
  });

  it('includes intermediate stops in API order', () => {
    const form = {
      ...createInitialBookingWizardState(),
      pickupLocation: 'A',
      dropoffLocation: 'C',
      vehicleType: 'SUV' as const,
      stops: [
        { id: '1', kind: 'ADDRESS' as const, location: 'Stop 1' },
        { id: '2', kind: 'SEARCH_ALL' as const, location: 'Stop 2' },
      ],
    };
    const body = buildCreateBookingRequest(form);
    expect(body.stops).toEqual([{ location: 'Stop 1' }, { location: 'Stop 2' }]);
  });
});