import type { LineString } from 'geojson';
import type { LngLatLike } from 'mapbox-gl';
import { getMapboxAccessToken } from '../utils/mapbox';

export type RouteCoordinate = { longitude: number; latitude: number };

/** Driving route through ordered waypoints (pickup → stops → dropoff). */
export async function fetchDrivingRoute(waypoints: RouteCoordinate[]): Promise<LineString | null> {
  const token = getMapboxAccessToken();
  if (!token || waypoints.length < 2) return null;

  const coordPath = waypoints.map((p) => `${p.longitude},${p.latitude}`).join(';');
  const url =
    `https://api.mapbox.com/directions/v5/mapbox/driving/${coordPath}` +
    `?geometries=geojson&overview=full&access_token=${encodeURIComponent(token)}`;

  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`Mapbox directions failed (${response.status})`);
  }

  const data = (await response.json()) as {
    routes?: Array<{ geometry?: LineString }>;
  };

  return data.routes?.[0]?.geometry ?? null;
}

export function boundsFromPoints(points: RouteCoordinate[]): LngLatLike[] | null {
  if (points.length === 0) return null;
  return points.map((p) => [p.longitude, p.latitude]);
}
