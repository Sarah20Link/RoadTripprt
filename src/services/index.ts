import { mockAds, mockAuth, mockPurchases, quietMonitor } from './mock';
import { previewRooms } from './rooms';
import type { AdService, AuthService, Monitor, PurchaseService, RoomService } from './types';

/**
 * Every outside service the app uses, in one place. All of them are stand-ins for now: nothing here
 * talks to Supabase, RevenueCat, AdMob or Sentry. docs/backend-plan.md says what replaces each one.
 */
export const auth: AuthService = mockAuth;
export const purchases: PurchaseService = mockPurchases;
export const ads: AdService = mockAds;
export const rooms: RoomService = previewRooms;
export const monitor: Monitor = quietMonitor;

export * from './types';
