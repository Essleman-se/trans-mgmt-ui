import { useEffect, useState } from 'react';
import { resolveCustomerMapOrigin } from '../../services/customerCityFromIp';

export interface CustomerMapPosition {
  longitude: number;
  latitude: number;
}

export interface CustomerMapOriginState {
  position: CustomerMapPosition | null;
  cityLabel: string | null;
  loading: boolean;
  error: string | null;
}

/** City-level map center from IP (no GPS / browser permission). */
export function useCustomerMapOrigin(): CustomerMapOriginState {
  const [position, setPosition] = useState<CustomerMapPosition | null>(null);
  const [cityLabel, setCityLabel] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const origin = await resolveCustomerMapOrigin();
        setPosition({ longitude: origin.longitude, latitude: origin.latitude });
        setCityLabel(origin.cityLabel);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not detect your city.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { position, cityLabel, loading, error };
}