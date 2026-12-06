import type { LineString } from 'geojson';
import { useEffect, useMemo, useState } from 'react';
import type { BookingWizardFormState } from '../../types/bookingWizard';
import { geocodePlace, type GeocodedPlace } from '../../services/mapboxGeocode';
import { fetchDrivingRoute, type RouteCoordinate } from '../../services/mapboxDirections';
import { isMapboxConfigured } from '../../utils/mapbox';

const GEOCODE_DEBOUNCE_MS = 600;

export interface MapMarker {
  id: string;
  label: string;
  longitude: number;
  latitude: number;
  title: string;
}

export interface BookingRouteMapState {
  configured: boolean;
  loading: boolean;
  error: string | null;
  markers: MapMarker[];
  route: LineString | null;
  center: { longitude: number; latitude: number };
  zoom: number;
}

const DEFAULT_CENTER = { longitude: -122.3321, latitude: 47.6062 };
const DEFAULT_ZOOM = 10;

function trimAddresses(form: BookingWizardFormState): string[] {
  const pickup = form.pickupLocation.trim();
  const dropoff = form.dropoffLocation.trim();
  const stops = form.stops.map((s) => s.location.trim()).filter(Boolean);
  return [pickup, ...stops, dropoff].filter(Boolean);
}

export function useBookingRouteMap(form: BookingWizardFormState): BookingRouteMapState {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [route, setRoute] = useState<LineString | null>(null);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);

  const addressKey = useMemo(() => trimAddresses(form).join('|'), [form]);

  useEffect(() => {
    if (!isMapboxConfigured()) {
      setMarkers([]);
      setRoute(null);
      setError(null);
      setLoading(false);
      return;
    }

    const pickup = form.pickupLocation.trim();
    const dropoff = form.dropoffLocation.trim();
    const stopTexts = form.stops.map((s) => s.location.trim()).filter(Boolean);

    if (!pickup && !dropoff && stopTexts.length === 0) {
      setMarkers([]);
      setRoute(null);
      setError(null);
      setLoading(false);
      return;
    }

    const handle = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        setError(null);
        try {
          const pickupGeo = pickup ? await geocodePlace(pickup) : null;
          const stopGeos: GeocodedPlace[] = [];
          for (const stop of stopTexts) {
            const g = await geocodePlace(stop);
            if (g) stopGeos.push(g);
          }
          const dropoffGeo = dropoff ? await geocodePlace(dropoff) : null;

          const nextMarkers: MapMarker[] = [];
          if (pickupGeo) {
            nextMarkers.push({
              id: 'pickup',
              label: 'P',
              longitude: pickupGeo.longitude,
              latitude: pickupGeo.latitude,
              title: pickupGeo.placeName,
            });
          }
          stopGeos.forEach((g, index) => {
            nextMarkers.push({
              id: `stop-${index}`,
              label: String(index + 1),
              longitude: g.longitude,
              latitude: g.latitude,
              title: g.placeName,
            });
          });
          if (dropoffGeo) {
            nextMarkers.push({
              id: 'dropoff',
              label: 'D',
              longitude: dropoffGeo.longitude,
              latitude: dropoffGeo.latitude,
              title: dropoffGeo.placeName,
            });
          }

          setMarkers(nextMarkers);

          const coords: RouteCoordinate[] = nextMarkers.map((m) => ({
            longitude: m.longitude,
            latitude: m.latitude,
          }));

          const hasPickupDropoff = Boolean(pickup && dropoff);

          if (coords.length === 1) {
            setRoute(null);
            setCenter({ longitude: coords[0].longitude, latitude: coords[0].latitude });
            setZoom(13);
          } else if (coords.length >= 2 && hasPickupDropoff && pickupGeo && dropoffGeo) {
            let line = await fetchDrivingRoute(coords);
            if (!line) {
              line = {
                type: 'LineString',
                coordinates: coords.map((c) => [c.longitude, c.latitude]),
              };
            }
            setRoute(line);
            const lngs = coords.map((c) => c.longitude);
            const lats = coords.map((c) => c.latitude);
            setCenter({
              longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
              latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
            });
            setZoom(10);
          } else {
            setRoute(null);
            if (coords.length >= 2) {
              const lngs = coords.map((c) => c.longitude);
              const lats = coords.map((c) => c.latitude);
              setCenter({
                longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
                latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
              });
              setZoom(10);
            }
          }

          if (pickup && !pickupGeo) {
            setError(`Could not find pickup: "${pickup}"`);
          } else if (dropoff && !dropoffGeo) {
            setError(`Could not find drop-off: "${dropoff}"`);
          } else if (hasPickupDropoff && (!pickupGeo || !dropoffGeo)) {
            setError('Set recognizable pickup and drop-off addresses to draw the route.');
          }
        } catch (err) {
          setRoute(null);
          setError(err instanceof Error ? err.message : 'Map could not be loaded.');
        } finally {
          setLoading(false);
        }
      })();
    }, GEOCODE_DEBOUNCE_MS);

    return () => window.clearTimeout(handle);
  }, [addressKey, form.pickupLocation, form.dropoffLocation, form.stops]);

  return {
    configured: isMapboxConfigured(),
    loading,
    error,
    markers,
    route,
    center,
    zoom,
  };
}
