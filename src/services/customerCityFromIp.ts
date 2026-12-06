import { geocodePlace } from './mapboxGeocode';

export interface CustomerCityOrigin {
  longitude: number;
  latitude: number;
  cityLabel: string;
}

const DEFAULT_CITY_QUERY = 'Seattle, WA';

export function getDefaultMapCityQuery(): string {
  const fromEnv = import.meta.env.VITE_MAP_DEFAULT_CITY?.trim();
  return fromEnv || DEFAULT_CITY_QUERY;
}

interface IpApiPayload {
  city?: string;
  region?: string;
  region_code?: string;
  country_name?: string;
  latitude?: number;
  longitude?: number;
  error?: boolean;
  reason?: string;
}

function formatCityLabel(payload: IpApiPayload): string | null {
  const city = payload.city?.trim();
  if (!city) return null;
  const region = payload.region_code?.trim() || payload.region?.trim();
  const country = payload.country_name?.trim();
  if (region && country) return `${city}, ${region}, ${country}`;
  if (region) return `${city}, ${region}`;
  return city;
}

/** Approximate city from IP — no browser location permission. */
export async function fetchCustomerCityFromIp(): Promise<CustomerCityOrigin | null> {
  try {
    const response = await fetch('https://ipapi.co/json/', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;

    const data = (await response.json()) as IpApiPayload;
    if (data.error) return null;

    const cityLabel = formatCityLabel(data);
    const lat = data.latitude;
    const lon = data.longitude;
    if (!cityLabel || lat === undefined || lon === undefined) return null;

    return { longitude: lon, latitude: lat, cityLabel };
  } catch {
    return null;
  }
}

export async function resolveCustomerMapOrigin(): Promise<CustomerCityOrigin> {
  const fromIp = await fetchCustomerCityFromIp();
  if (fromIp) return fromIp;

  const fallbackQuery = getDefaultMapCityQuery();
  const geocoded = await geocodePlace(fallbackQuery);
  if (geocoded) {
    return {
      longitude: geocoded.longitude,
      latitude: geocoded.latitude,
      cityLabel: geocoded.placeName,
    };
  }

  return {
    longitude: -122.3321,
    latitude: 47.6062,
    cityLabel: fallbackQuery,
  };
}