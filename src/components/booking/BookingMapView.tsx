import { useEffect, useMemo, useRef } from 'react';
import Map, { Layer, Marker, Source } from 'react-map-gl/mapbox';
import type { MapRef } from 'react-map-gl/mapbox';
import type { Feature, LineString } from 'geojson';
import { LngLatBounds } from 'mapbox-gl';
import type { BookingWizardFormState } from '../../types/bookingWizard';
import { getMapboxAccessToken } from '../../utils/mapbox';
import { useBookingRouteMap, type MapMarker } from './useBookingRouteMap';
import { useCustomerMapOrigin } from './useCustomerMapOrigin';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAP_STYLE = 'mapbox://styles/mapbox/streets-v12';
const CITY_ZOOM = 11;

interface BookingMapViewProps {
  form: BookingWizardFormState;
  className?: string;
}

function markerPinClass(marker: MapMarker): string {
  const base =
    'flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white text-xs font-extrabold text-white shadow-lg';
  if (marker.id === 'pickup') return `${base} bg-emerald-600`;
  if (marker.id === 'dropoff') return `${base} bg-red-600`;
  return `${base} bg-amber-500`;
}

function MarkerPin({ marker }: { marker: MapMarker }) {
  return (
    <div className={markerPinClass(marker)} aria-hidden>
      {marker.label}
    </div>
  );
}

const BookingMapView = ({ form, className = '' }: BookingMapViewProps) => {
  const mapRef = useRef<MapRef>(null);
  const token = getMapboxAccessToken();
  const mapState = useBookingRouteMap(form);
  const customerOrigin = useCustomerMapOrigin();

  const pickupSet = form.pickupLocation.trim().length > 0;
  const dropoffSet = form.dropoffLocation.trim().length > 0;
  const bothEndpointsSet = pickupSet && dropoffSet;
  const hasTripMarkers = mapState.markers.length > 0;

  const viewCenter = useMemo(() => {
    if (hasTripMarkers) {
      return mapState.center;
    }
    if (customerOrigin.position) {
      return {
        longitude: customerOrigin.position.longitude,
        latitude: customerOrigin.position.latitude,
      };
    }
    return mapState.center;
  }, [hasTripMarkers, mapState.center, customerOrigin.position]);

  const viewZoom = hasTripMarkers ? mapState.zoom : CITY_ZOOM;

  const routeGeoJson = useMemo<Feature<LineString> | null>(() => {
    if (!mapState.route || !bothEndpointsSet) return null;
    return {
      type: 'Feature',
      properties: {},
      geometry: mapState.route,
    };
  }, [mapState.route, bothEndpointsSet]);

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    if (hasTripMarkers) {
      const bounds = new LngLatBounds();
      for (const marker of mapState.markers) {
        bounds.extend([marker.longitude, marker.latitude]);
      }
      if (mapState.route?.coordinates) {
        for (const coord of mapState.route.coordinates) {
          if (coord.length >= 2) {
            bounds.extend([coord[0], coord[1]]);
          }
        }
      }
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds, { padding: 56, maxZoom: 14, duration: 450 });
      }
      return;
    }

    if (customerOrigin.position && !hasTripMarkers) {
      map.flyTo({
        center: [customerOrigin.position.longitude, customerOrigin.position.latitude],
        zoom: CITY_ZOOM,
        duration: 800,
      });
    }
  }, [hasTripMarkers, mapState.markers, mapState.route, customerOrigin.position]);

  if (!token) {
    return (
      <div
        className={`flex min-h-[220px] items-center justify-center rounded-sm border border-dashed border-neutral-300 bg-neutral-50 px-4 text-center text-[11px] text-neutral-500 ${className}`}
      >
        Add <code className="mx-1">VITE_MAPBOX_ACCESS_TOKEN</code> to <code>.env.local</code> to
        enable the map (B6).
      </div>
    );
  }

  const statusMessage = customerOrigin.loading
    ? 'Detecting your city…'
    : !bothEndpointsSet && customerOrigin.cityLabel
      ? `Map centered near ${customerOrigin.cityLabel}`
      : !bothEndpointsSet
        ? 'Add pickup and drop-off for P → D route'
        : null;

  return (
    <div className={`relative overflow-hidden rounded-sm border border-neutral-200 ${className}`}>
      {(mapState.loading || customerOrigin.loading) && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 text-[11px] font-medium text-sky-800">
          {customerOrigin.loading ? 'Detecting your city…' : 'Updating map…'}
        </div>
      )}
      <Map
        ref={mapRef}
        mapboxAccessToken={token}
        initialViewState={{
          longitude: viewCenter.longitude,
          latitude: viewCenter.latitude,
          zoom: viewZoom,
        }}
        style={{ width: '100%', height: '100%', minHeight: 220 }}
        mapStyle={MAP_STYLE}
        attributionControl={false}
        reuseMaps
      >
        {routeGeoJson && (
          <Source id="booking-route" type="geojson" data={routeGeoJson}>
            <Layer
              id="booking-route-casing"
              type="line"
              layout={{ 'line-join': 'round', 'line-cap': 'round' }}
              paint={{
                'line-color': '#1e3a8a',
                'line-width': 7,
                'line-opacity': 0.45,
              }}
            />
            <Layer
              id="booking-route-line"
              type="line"
              layout={{ 'line-join': 'round', 'line-cap': 'round' }}
              paint={{
                'line-color': '#3b82f6',
                'line-width': 5,
                'line-opacity': 1,
              }}
            />
          </Source>
        )}
        {mapState.markers.map((marker) => (
          <Marker
            key={marker.id}
            longitude={marker.longitude}
            latitude={marker.latitude}
            anchor="center"
          >
            <div title={marker.title} aria-label={marker.title}>
              <MarkerPin marker={marker} />
            </div>
          </Marker>
        ))}
      </Map>
      {statusMessage && !mapState.error && !customerOrigin.error && (
        <p className="border-t border-sky-100 bg-sky-50 px-2 py-1 text-center text-[10px] text-sky-900">
          {statusMessage}
        </p>
      )}
      {(mapState.error || customerOrigin.error) && (
        <p className="border-t border-amber-200 bg-amber-50 px-2 py-1 text-center text-[10px] text-amber-900">
          {mapState.error ?? customerOrigin.error}
        </p>
      )}
    </div>
  );
};

export default BookingMapView;