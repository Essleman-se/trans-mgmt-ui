import type { LocationKind } from '../types/bookingWizard';
import { getMapboxAccessToken } from '../utils/mapbox';

export interface GeocodedPlace {
  query: string;
  longitude: number;
  latitude: number;
  placeName: string;
}

export interface PlaceSuggestion {
  id: string;
  /** Stored in the form / sent to the API (full address when available). */
  placeName: string;
  /** Dropdown label (e.g. IATA-prefixed airport name). */
  label?: string;
  longitude: number;
  latitude: number;
}

interface SearchBoxSuggestion {
  name: string;
  name_preferred?: string;
  mapbox_id: string;
  full_address?: string;
  place_formatted?: string;
  external_ids?: Record<string, string>;
}

interface MapboxFeature {
  id?: string;
  center?: [number, number];
  place_name?: string;
  text?: string;
}

const AIRPORT_LABEL_RE = /\bairport\b/i;

export function extractIataCode(item: {
  name?: string;
  external_ids?: Record<string, string>;
}): string | null {
  const ext = item.external_ids;
  if (ext) {
    for (const value of Object.values(ext)) {
      const code = value?.trim();
      if (code && /^[A-Za-z]{3}$/.test(code)) {
        return code.toUpperCase();
      }
    }
  }
  const name = item.name ?? '';
  const fromName = name.match(/\(([A-Za-z]{3})\)/);
  if (fromName) return fromName[1]!.toUpperCase();
  return null;
}

export function formatAirportDisplayLabel(item: SearchBoxSuggestion): string {
  const iata = extractIataCode(item);
  const name = (item.name_preferred ?? item.name).trim();
  if (iata) return `(${iata}) ${name}`;
  return name;
}

function storagePlaceName(item: SearchBoxSuggestion): string {
  const full = item.full_address?.trim();
  if (full) return full;
  const name = (item.name_preferred ?? item.name).trim();
  const place = item.place_formatted?.trim();
  return [name, place].filter(Boolean).join(', ');
}

function rankAirportSearchSuggestions(
  suggestions: SearchBoxSuggestion[],
  query: string,
): SearchBoxSuggestion[] {
  const q = query.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(q)) return suggestions;

  return [...suggestions].sort((a, b) => {
    const score = (item: SearchBoxSuggestion) => {
      const iata = extractIataCode(item);
      if (iata === q) return 0;
      if (iata?.startsWith(q)) return 1;
      const name = (item.name_preferred ?? item.name).toUpperCase();
      if (name.includes(q)) return 2;
      return 3;
    };
    return score(a) - score(b);
  });
}

function searchBoxSuggestionToPlace(item: SearchBoxSuggestion): PlaceSuggestion {
  return {
    id: item.mapbox_id,
    placeName: storagePlaceName(item),
    label: formatAirportDisplayLabel(item),
    longitude: 0,
    latitude: 0,
  };
}

/** Geocoding v5 `types=poi` returns no results for typical tokens; detect airports from names instead. */
export function isAirportFeature(feature: MapboxFeature): boolean {
  const parts = [feature.place_name, feature.text].filter(Boolean) as string[];
  return parts.some((part) => AIRPORT_LABEL_RE.test(part));
}

function mapKindToTypes(kind: LocationKind): string | undefined {
  switch (kind) {
    case 'ADDRESS':
      return 'address';
    case 'AIRPORT':
    case 'LANDMARK':
      return undefined;
    default:
      return undefined;
  }
}

function featureKey(feature: MapboxFeature): string {
  return feature.id ?? feature.place_name ?? '';
}

function mergeFeatures(primary: MapboxFeature[], extra: MapboxFeature[]): MapboxFeature[] {
  const seen = new Set(primary.map(featureKey).filter(Boolean));
  const merged = [...primary];
  for (const feature of extra) {
    const key = featureKey(feature);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(feature);
  }
  return merged;
}

function featureToSuggestion(feature: MapboxFeature): PlaceSuggestion | null {
  if (!feature.center || feature.center.length < 2) return null;
  const placeName = feature.place_name?.trim();
  if (!placeName) return null;
  return {
    id: feature.id ?? placeName,
    placeName,
    longitude: feature.center[0],
    latitude: feature.center[1],
  };
}

function buildGeocodeUrl(
  query: string,
  options: {
    limit: number;
    kind?: LocationKind;
    proximity?: { longitude: number; latitude: number };
  },
): URL {
  const token = getMapboxAccessToken();
  const url = new URL(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`,
  );
  url.searchParams.set('access_token', token ?? '');
  url.searchParams.set('autocomplete', 'true');
  url.searchParams.set('limit', String(options.limit));
  url.searchParams.set('language', 'en');

  const types = options.kind ? mapKindToTypes(options.kind) : undefined;
  if (types) {
    url.searchParams.set('types', types);
  }
  if (options.proximity) {
    url.searchParams.set(
      'proximity',
      `${options.proximity.longitude},${options.proximity.latitude}`,
    );
  }
  return url;
}

async function fetchMapboxFeatures(url: URL): Promise<MapboxFeature[]> {
  const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`Mapbox geocoding failed (${response.status})`);
  }
  const data = (await response.json()) as { features?: MapboxFeature[] };
  return data.features ?? [];
}

async function fetchSearchBoxAirportSuggestions(
  trimmed: string,
  options: {
    limit: number;
    proximity?: { longitude: number; latitude: number };
    sessionToken: string;
  },
): Promise<PlaceSuggestion[]> {
  const token = getMapboxAccessToken();
  if (!token) return [];

  const url = new URL('https://api.mapbox.com/search/searchbox/v1/suggest');
  url.searchParams.set('q', trimmed);
  url.searchParams.set('types', 'poi');
  url.searchParams.set('poi_category', 'airport');
  url.searchParams.set('limit', String(Math.min(Math.max(options.limit, 6), 10)));
  url.searchParams.set('session_token', options.sessionToken);
  url.searchParams.set('language', 'en');
  url.searchParams.set('access_token', token);
  if (options.proximity) {
    url.searchParams.set(
      'proximity',
      `${options.proximity.longitude},${options.proximity.latitude}`,
    );
  }

  const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
  if (!response.ok) return [];

  const data = (await response.json()) as { suggestions?: SearchBoxSuggestion[] };
  let suggestions = data.suggestions ?? [];
  suggestions = rankAirportSearchSuggestions(suggestions, trimmed);

  return suggestions.slice(0, options.limit).map(searchBoxSuggestionToPlace);
}

/** Geocoding v5 fallback when Search Box returns nothing. */
async function suggestAirportPlacesGeocodingV5(
  trimmed: string,
  options: {
    limit: number;
    proximity?: { longitude: number; latitude: number };
  },
): Promise<MapboxFeature[]> {
  const limit = options.limit;
  const fetchLimit = Math.max(limit * 4, 12);

  const baseFeatures = await fetchMapboxFeatures(
    buildGeocodeUrl(trimmed, {
      limit: fetchLimit,
      proximity: options.proximity,
    }),
  );

  let ranked = baseFeatures.filter(isAirportFeature);

  if (ranked.length < limit && !AIRPORT_LABEL_RE.test(trimmed)) {
    const biasedFeatures = await fetchMapboxFeatures(
      buildGeocodeUrl(`${trimmed} airport`, {
        limit: Math.max(limit * 2, 8),
        proximity: options.proximity,
      }),
    );
    ranked = mergeFeatures(ranked, biasedFeatures.filter(isAirportFeature));
  }

  if (ranked.length === 0) {
    const biasedFeatures = await fetchMapboxFeatures(
      buildGeocodeUrl(`${trimmed} airport`, {
        limit: Math.max(limit * 2, 8),
        proximity: options.proximity,
      }),
    );
    ranked = biasedFeatures.length > 0 ? biasedFeatures : baseFeatures;
  }

  return ranked.slice(0, limit);
}

async function suggestAirportPlaces(
  trimmed: string,
  options: {
    limit: number;
    proximity?: { longitude: number; latitude: number };
    sessionToken?: string;
  },
): Promise<PlaceSuggestion[]> {
  const sessionToken = options.sessionToken ?? crypto.randomUUID();
  const fromSearchBox = await fetchSearchBoxAirportSuggestions(trimmed, {
    limit: options.limit,
    proximity: options.proximity,
    sessionToken,
  });
  if (fromSearchBox.length > 0) return fromSearchBox;

  const features = await suggestAirportPlacesGeocodingV5(trimmed, {
    limit: options.limit,
    proximity: options.proximity,
  });
  const fallback: PlaceSuggestion[] = [];
  for (const feature of features) {
    const base = featureToSuggestion(feature);
    if (!base) continue;
    fallback.push({ ...base, label: base.placeName });
  }
  return fallback;
}

export async function suggestPlaces(
  query: string,
  options?: {
    limit?: number;
    kind?: LocationKind;
    proximity?: { longitude: number; latitude: number };
    searchSessionToken?: string;
  },
): Promise<PlaceSuggestion[]> {
  const token = getMapboxAccessToken();
  const trimmed = query.trim();
  if (!token || trimmed.length < 2) return [];

  const limit = options?.limit ?? 5;

  if (options?.kind === 'AIRPORT') {
    return suggestAirportPlaces(trimmed, {
      limit,
      proximity: options.proximity,
      sessionToken: options.searchSessionToken,
    });
  }

  const features = await fetchMapboxFeatures(
    buildGeocodeUrl(trimmed, {
      limit,
      kind: options?.kind,
      proximity: options?.proximity,
    }),
  );

  return features.map(featureToSuggestion).filter((s): s is PlaceSuggestion => s !== null);
}

/** Single best match for map routing (forward geocode). */
export async function geocodePlace(query: string): Promise<GeocodedPlace | null> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return null;
  const suggestions = await suggestPlaces(trimmed, { limit: 1 });
  const first = suggestions[0];
  if (!first) return null;
  return {
    query: trimmed,
    longitude: first.longitude,
    latitude: first.latitude,
    placeName: first.placeName,
  };
}

/** Address text from map coordinates (e.g. "Use my location" on pickup). */
export async function reverseGeocodePlace(
  longitude: number,
  latitude: number,
): Promise<GeocodedPlace | null> {
  const token = getMapboxAccessToken();
  if (!token) return null;

  const url = new URL(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json`,
  );
  url.searchParams.set('access_token', token);
  url.searchParams.set('limit', '1');
  url.searchParams.set('language', 'en');

  const features = await fetchMapboxFeatures(url);
  const feature = features[0];
  const suggestion = feature ? featureToSuggestion(feature) : null;
  if (!suggestion) return null;

  return {
    query: `${longitude},${latitude}`,
    longitude: suggestion.longitude,
    latitude: suggestion.latitude,
    placeName: suggestion.placeName,
  };
}