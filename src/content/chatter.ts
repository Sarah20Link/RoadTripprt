import type { Data, Player } from '../state/store';
import { phaseForHour } from '../theme/time';
import { streakNow } from '../ui/Week';
import { shuffle } from '../engine/rng';
import { townOf, whereOnRoute } from './route';
import { tripDay } from './trip';
import { voices } from './voices';

const DAY = 86_400_000;

/** String lights and a little snow, for the last two weeks of the year. */
export const isFestive = (d: Date) => (d.getMonth() === 11 && d.getDate() >= 18) || (d.getMonth() === 0 && d.getDate() === 1);

/** Days that every car knows about. */
function occasion(d: Date): string | null {
  const day = `${d.getMonth() + 1}-${d.getDate()}`;
  if (day === '12-31' || day === '1-1') return 'Happy New Year! Same car, new roads.';
  if (isFestive(d)) return 'Happy holidays! Where are we headed?';
  if (day === '2-14') return 'I like you. There, I said it.';
  if (day === '4-1') return 'Your shoelace is untied. Ha.';
  if (day === '7-1') return 'Happy Canada Day! Honk honk, eh.';
  if (day === '7-4') return 'Happy Fourth! Save me a hot dog.';
  if (day === '10-31') return 'Boo! Did I get you?';
  return null;
}

/**
 * What is on a car's mind, most pressing first. Your own car remembers things: the trip, the last town,
 * what somebody said last week. Everybody else's car makes small talk.
 */
export function thoughts(s: Data, who: Player, now = new Date()): string[] {
  const small = shuffle(voices[who.ride]?.chat ?? voices.camper.chat, Math.random);
  if (who.id !== 'me') return small;
  const first: string[] = [];
  const more: string[] = [];
  const phase = phaseForHour(now.getHours());

  const special = occasion(now);
  if (s.stats.rounds === 0) first.push(who.name ? `Hi ${who.name}. I’m all yours.` : 'Hi. I’m all yours.');
  else if (s.history[0] && now.getTime() - s.history[0].at > 6 * DAY) first.push('There you are. I kept your seat warm.');
  if (special) first.push(special);

  if (s.trip) more.push(`Day ${tripDay(s.trip.startedAt)} to ${s.trip.to}. How’s everybody doing?`);
  const quotes = [...(s.trip?.quotes ?? []), ...s.postcards.flatMap((p) => p.quotes ?? [])].filter((q) => q.text.length < 44);
  if (quotes.length) {
    const q = shuffle(quotes, Math.random)[0];
    more.push(`Remember when ${q.by} said “${q.text}”?`);
  }
  if (s.postcards.length) more.push(`I still think about ${shuffle(s.postcards, Math.random)[0].to}.`);
  const road = whereOnRoute(s.miles);
  if (road.toNext > 0 && road.toNext <= 60) more.push(`${townOf(road.next)} is just up the road!`);
  else if (road.last.at > 0) more.push(`${townOf(road.last)} was nice. Let’s see what’s next.`);
  const along = s.crew.filter((c) => s.riding.includes(c.id));
  if (along.length) more.push(`Good to have ${shuffle(along, Math.random)[0].name} along.`);
  const days = streakNow(s.daily);
  if (days >= 3) more.push(`${days} detours in a row. We’re regulars.`);
  if (phase === 'night') more.push('Look up. So many stars tonight.');
  if (phase === 'dawn') more.push('Early start. The best kind.');
  if (phase === 'dusk') more.push('Look at that sky. Go on, look.');

  // One memory, one bit of small talk, and so on, so it never sounds like a list.
  const rest = shuffle(more, Math.random).flatMap((m, i) => (small[i] ? [m, small[i]] : [m]));
  return [...first, ...rest, ...small.slice(more.length)];
}
