import type { LocationKind } from '../types/bookingWizard';
import type { LocationTypeCode } from '../types/booking';

/** Maps UI tabs to backend LocationType (SEARCH_ALL → omit / ADDRESS default). */
export function toApiLocationType(kind: LocationKind): LocationTypeCode | undefined {
  switch (kind) {
    case 'AIRPORT':
      return 'AIRPORT';
    case 'LANDMARK':
      return 'LANDMARK';
    case 'ADDRESS':
      return 'ADDRESS';
    default:
      return undefined;
  }
}