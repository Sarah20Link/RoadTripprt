import { createNavigationContainerRef } from '@react-navigation/native';
import type { GameId, PlayMode } from './content/games';

export type Routes = {
  Welcome: undefined;
  Tabs: undefined;
  Setup: { game: GameId; how?: 'solo' | 'one' | 'room' };
  Round: { game: GameId; mode: Exclude<PlayMode, 'room'>; count: number; topics: string[]; players: string[]; driverId: string | null };
  Plates: undefined;
  Bingo: undefined;
  Alphabet: undefined;
  Join: undefined;
  Room: { role: 'host' | 'guest'; code?: string; game?: GameId; count?: number; topics?: string[] };
  Toll: { outOfFuel?: boolean } | undefined;
  SignUp: undefined;
  EditRide: { id: string };
  Settings: undefined;
  Visor: Party;
  Overheat: Party;
  Trunk: Party;
  Cows: undefined;
  Trip: undefined;
  Postcard: { id: string; fresh?: boolean };
};
/** What a game with a screen of its own needs to know. */
export type Party = { players: string[]; driverId: string | null; count: number; topics: string[] };

export const nav = createNavigationContainerRef<Routes & { Play: undefined; Crew: undefined; Garage: undefined }>();

export function go(name: string, params?: object) {
  if (!nav.isReady()) return;
  if (name === 'Garage' || name === 'Crew' || name === 'Play') (nav.navigate as (n: string, p?: object) => void)('Tabs', { screen: name });
  else (nav.navigate as (n: string, p?: object) => void)(name, params);
}
export const back = () => (nav.canGoBack() ? nav.goBack() : go('Play'));
export const home = () => (nav.navigate as (n: string, p?: object) => void)('Tabs', { screen: 'Play' });
