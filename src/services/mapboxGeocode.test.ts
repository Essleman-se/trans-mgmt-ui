import { describe, expect, it } from 'vitest';
import {
  extractIataCode,
  formatAirportDisplayLabel,
  isAirportFeature,
} from './mapboxGeocode';

describe('isAirportFeature', () => {
  it('matches place names containing Airport', () => {
    expect(
      isAirportFeature({
        place_name: 'Seattle-Tacoma International Airport, SeaTac, Washington, United States',
      }),
    ).toBe(true);
  });

  it('ignores non-airport addresses', () => {
    expect(
      isAirportFeature({
        place_name: '123 Main Street, Seattle, Washington, United States',
      }),
    ).toBe(false);
  });
});

describe('formatAirportDisplayLabel', () => {
  it('prefixes IATA from external_ids', () => {
    expect(
      formatAirportDisplayLabel({
        name: 'Seattle-Tacoma International Airport',
        mapbox_id: 'x',
        external_ids: { iata: 'SEA' },
      }),
    ).toBe('(SEA) Seattle-Tacoma International Airport');
  });

  it('uses name when IATA is missing', () => {
    expect(
      formatAirportDisplayLabel({
        name: 'Regional Airport',
        mapbox_id: 'y',
      }),
    ).toBe('Regional Airport');
  });
});

describe('extractIataCode', () => {
  it('reads three-letter codes from external_ids', () => {
    expect(extractIataCode({ external_ids: { ref: 'SEA' } })).toBe('SEA');
  });
});