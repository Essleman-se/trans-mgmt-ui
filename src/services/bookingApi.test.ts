import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchVehicleTypes } from './bookingApi';

describe('fetchVehicleTypes', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('parses vehicle type options from JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => [
          { code: 'SEDAN', label: 'Sedan' },
          { code: 'SUV', label: 'SUV' },
        ],
      }),
    );

    const options = await fetchVehicleTypes();
    expect(options).toHaveLength(2);
    expect(options[0].code).toBe('SEDAN');
  });

  it('throws a readable error when the server is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(fetchVehicleTypes()).rejects.toThrow(/Unable to reach the server/);
  });
});
