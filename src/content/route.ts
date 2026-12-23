import type { Biome } from '../theme/time';

/**
 * Miles earned in games drive you down old Route 66, Chicago to Santa Monica.
 * Distances are approximate miles from Chicago along the historic road (2,448 in total).
 */
export type Stop = { name: string; at: number; biome: Biome };

export const route: Stop[] = [
  { name: 'Chicago, IL', at: 0, biome: 'plains' },
  { name: 'Springfield, IL', at: 200, biome: 'plains' },
  { name: 'St. Louis, MO', at: 300, biome: 'plains' },
  { name: 'Tulsa, OK', at: 720, biome: 'plains' },
  { name: 'Amarillo, TX', at: 1100, biome: 'desert' },
  { name: 'Albuquerque, NM', at: 1390, biome: 'desert' },
  { name: 'Flagstaff, AZ', at: 1720, biome: 'forest' },
  { name: 'Barstow, CA', at: 2320, biome: 'desert' },
  { name: 'Santa Monica, CA', at: 2448, biome: 'coast' },
];
export const ROUTE_TOTAL = 2448;

export function whereOnRoute(totalMiles: number) {
  const lap = Math.floor(totalMiles / ROUTE_TOTAL);
  const at = totalMiles % ROUTE_TOTAL;
  let i = 0;
  while (i < route.length - 1 && route[i + 1].at <= at) i++;
  const next = route[Math.min(i + 1, route.length - 1)];
  return { lap, at, last: route[i], next, toNext: Math.max(0, next.at - at), progress: at / ROUTE_TOTAL };
}
