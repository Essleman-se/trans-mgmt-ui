export function getMapboxAccessToken(): string | null {
  const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN?.trim();
  return token || null;
}

export function isMapboxConfigured(): boolean {
  return Boolean(getMapboxAccessToken());
}
