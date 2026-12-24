import type { Biome } from '../theme/time';

/**
 * Miles earned in games drive you down old Route 66, Chicago to Santa Monica.
 * Distances are approximate miles from Chicago along the 1926 road (2,448 in total).
 * Every town has something to bring home and a true story to go with it.
 */
export type Stop = { id: string; name: string; at: number; biome: Biome; gift: string; story: string };

export const route: Stop[] = [
  { id: 'chicago', name: 'Chicago, IL', at: 0, biome: 'plains', gift: 'The first sign', story: 'The old road starts here, downtown on Adams Street. It’s 2,448 miles to the ocean. Everybody have their snacks?' },
  { id: 'pontiac', name: 'Pontiac, IL', at: 100, biome: 'plains', gift: 'A little yellow bus', story: 'Bob Waldmire spent years drawing the old road, and lived in a school bus he turned into a home. You can visit the bus here.' },
  { id: 'springfield', name: 'Springfield, IL', at: 200, biome: 'plains', gift: 'A corn dog', story: 'Ed Waldmire called his hot dog on a stick a Crusty Cur. His wife Virginia said that would never sell, and helped name it the Cozy Dog. It’s been a hit since 1946.' },
  { id: 'stlouis', name: 'St. Louis, MO', at: 300, biome: 'plains', gift: 'A cup of custard', story: 'At Ted Drewes the frozen custard is so thick that they hand it to you upside down. The stand on Route 66 has been open since 1941.' },
  { id: 'galena', name: 'Galena, KS', at: 620, biome: 'plains', gift: 'A rusty tow truck', story: 'Kansas only has 13 miles of Route 66, and it made them count. An old tow truck in this town helped inspire a very famous one in the movies.' },
  { id: 'tulsa', name: 'Tulsa, OK', at: 720, biome: 'plains', gift: 'A blue whale', story: 'Just outside town, Hugh Davis built a giant smiling whale to surprise his wife Zelta, who collected little ones. It was their 34th anniversary.' },
  { id: 'arcadia', name: 'Arcadia, OK', at: 815, biome: 'plains', gift: 'A round barn', story: 'When this round barn went up in 1898, three of the workers chipped in for a smoother floor, so people could dance on it. They danced for about 25 years.' },
  { id: 'amarillo', name: 'Amarillo, TX', at: 1170, biome: 'desert', gift: 'A painted fin', story: 'Ten Cadillacs stand nose down in a field here. Visitors bring paint and add their own colors, so they never look the same for long.' },
  { id: 'tucumcari', name: 'Tucumcari, NM', at: 1285, biome: 'desert', gift: 'A room key', story: 'Lillian Redman ran the Blue Swallow Motel for almost 50 years. If you couldn’t pay for a room, she took something in trade, or just handed you the key.' },
  { id: 'albuquerque', name: 'Albuquerque, NM', at: 1530, biome: 'desert', gift: 'A tiny balloon', story: 'In 1972, 13 hot-air balloons went up over this town. It was such a good day that it grew into the biggest balloon festival in the world.' },
  { id: 'holbrook', name: 'Holbrook, AZ', at: 1810, biome: 'desert', gift: 'A concrete tepee', story: 'The Wigwam Motel has fifteen rooms, and every one is its own concrete tepee. Old cars are parked outside, as if it were still 1950.' },
  { id: 'flagstaff', name: 'Flagstaff, AZ', at: 1900, biome: 'forest', gift: 'A jar of stars', story: 'In 2001 this became the first Dark Sky City in the world. The whole town keeps its lights low, so everyone can see the stars.' },
  { id: 'seligman', name: 'Seligman, AZ', at: 1975, biome: 'desert', gift: 'A barber pole', story: 'The day the new highway opened, the cars here all but vanished. Angel Delgadillo, the town barber, got people together and helped bring the old road back.' },
  { id: 'oatman', name: 'Oatman, AZ', at: 2105, biome: 'desert', gift: 'A stubborn burro', story: 'Gold miners brought burros here to carry the heavy things. Their great-great-grandchildren still wander down the main street like they own it.' },
  { id: 'orogrande', name: 'Oro Grande, CA', at: 2340, biome: 'desert', gift: 'A blue bottle', story: 'Elmer Long and his father collected old bottles together, just for fun. Later Elmer hung them on metal trees, and made a whole forest of them.' },
  { id: 'santamonica', name: 'Santa Monica, CA', at: 2448, biome: 'coast', gift: 'A seashell', story: 'The pier, the ocean, the end of the road. Take your shoes off and put your feet in. You drove all the way here, one question at a time.' },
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

export const townOf = (s: Stop) => s.name.split(',')[0];

/** Everything on the shelf after this many miles. A second lap keeps what the first one brought home. */
export const souvenirsAt = (totalMiles: number) => route.filter((s) => s.at <= totalMiles);

/** The towns you rolled into between two readings of the odometer, on any lap. Chicago is where a lap starts, so it never counts. */
export function townsBetween(from: number, to: number): { stop: Stop; lap: number }[] {
  const out: { stop: Stop; lap: number }[] = [];
  for (let lap = Math.floor(from / ROUTE_TOTAL); lap * ROUTE_TOTAL < to; lap++)
    for (const stop of route) {
      const at = lap * ROUTE_TOTAL + stop.at;
      if (stop.at > 0 && at > from && at <= to) out.push({ stop, lap });
    }
  return out;
}
