import { createNavigationContainerRef } from '@react-navigation/native';
import type { GameId, PlayMode } from './content/games';

export type Routes = {
  Welcome: undefined;
  Tabs: undefined;
  Games: undefined;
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
  SlowLane: undefined;
  Trip: undefined;
  Postcard: { id: string; fresh?: boolean };
};
/** What a game with a screen of its own needs to know. */
export type Party = { players: string[]; driverId: string | null; count: number; topics: string[] };

export const nav = createNavigationContainerRef<Routes & { Play: undefined; Crew: undefined; Garage: undefined }>();

/** Goes back to the tabs under the open screens. Without pop, every visit would stack another home road on top. */
const tab = (screen: string) => (nav.navigate as (n: string, p?: object, o?: object) => void)('Tabs', { screen }, { pop: true });

export function go(name: string, params?: object) {
  if (!nav.isReady()) return;
  if (name === 'Garage' || name === 'Crew' || name === 'Play') tab(name);
  else (nav.navigate as (n: string, p?: object) => void)(name, params);
}
export const back = () => (nav.canGoBack() ? nav.goBack() : go('Play'));
export const home = () => tab('Play');
