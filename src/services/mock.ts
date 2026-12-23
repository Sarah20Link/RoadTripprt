import { create } from 'zustand';
import type { AdService, AdSpot, AuthService, Monitor, Offer, PurchaseService } from './types';
import { showsAds, useApp } from '../state/store';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Pretends to sign in. Nothing leaves the phone. */
export const mockAuth: AuthService = {
  async signIn(provider, email) {
    await wait(700);
    const account = { provider, label: provider === 'email' ? (email ?? '') : provider === 'apple' ? 'Apple account' : 'Google account' };
    useApp.getState().set({ account });
    return account;
  },
  async signOut() {
    useApp.getState().set({ account: null });
  },
  async deleteAccount() {
    useApp.getState().reset();
  },
};

/** Placeholder prices. Real ones come from the App Store and Google Play through RevenueCat. */
const offers: Offer[] = [
  { plan: 'noads', period: 'month', price: '$1.99' },
  { plan: 'noads', period: 'year', price: '$11.99', perMonth: '$1.00' },
  { plan: 'unlimited', period: 'month', price: '$3.99' },
  { plan: 'unlimited', period: 'year', price: '$23.99', perMonth: '$2.00' },
];

export const mockPurchases: PurchaseService = {
  async offers() {
    return offers;
  },
  async buy(offer) {
    await wait(900);
    useApp.getState().set({ plan: offer.plan });
    return offer.plan;
  },
  async restore() {
    await wait(600);
    return useApp.getState().plan;
  },
};

type AdUi = { open: null | { spot: AdSpot; rewarded: boolean; done: (watched: boolean) => void } };
/** The sample ad screen listens to this. A real SDK draws its own screen instead. */
export const useAdUi = create<AdUi>(() => ({ open: null }));

export const mockAds: AdService = {
  interstitial(spot) {
    if (!showsAds(useApp.getState())) return Promise.resolve();
    return new Promise((resolve) => useAdUi.setState({ open: { spot, rewarded: false, done: () => { useAdUi.setState({ open: null }); resolve(); } } }));
  },
  rewarded(spot) {
    return new Promise((resolve) => useAdUi.setState({ open: { spot, rewarded: true, done: (w) => { useAdUi.setState({ open: null }); resolve(w); } } }));
  },
};

export const quietMonitor: Monitor = {
  error(e, where) {
    if (__DEV__) console.warn(`[${where}]`, e);
  },
  event() {},
};
