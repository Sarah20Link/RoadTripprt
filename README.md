# RoadTripper

Games for everyone in the car.

- **Quiz games:** trivia, true or false, campfire riddles, would you rather, Ballpark (closest guess wins)
- **Party games:** Sun visor (guess the word on your forehead), Overheat (name one before it blows), Pack the trunk (a memory chain)
- **Out the window, always free:** plate hunt, road bingo, A to Z, My cows
- **Puzzles:** motel mix-up, name that place, Sign school
- **Every day:** a mixed quiz, and the Daily detour, the same five questions for everyone

A **trip** keeps one score across all of them until you arrive, then hands out awards and a postcard. Little kids can have easier questions on their own turn.

New players pick a car and land on the home road, where a five-stop tour (`src/ui/TourHost.tsx`) shows them around. It can be skipped, and replayed from Settings or All games. Signing up is offered at the finish line and in the garage, never before the first game.

Built with Expo (React Native), for iPhone, iPad, and Android phones and tablets.

This is the first playable version. **There is no backend.** Everything is saved on the device, and sign-up, purchases, ads and playing across phones are stand-ins. `docs/backend-plan.md` describes how the real services plug in.

## Run it

```bash
npm install
npx expo start        # then press w for the browser, or scan the code with Expo Go
```

Check a change:

```bash
npx tsc --noEmit
npx eslint src index.ts
node scripts/room.mjs   # two browser tabs play a shared game (needs `npx expo start --web --port 8090`); add an output folder and a game id to try another game
```

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/screens` | One file per screen. `round/` is the game round: boards, verdict, finish line |
| `src/content` | Questions, riddles, words, plates, bingo squares, stickers, trips and awards, Route 66 stops |
| `src/engine` | Dealing cards, scoring, and the shared game (`room.ts`) |
| `src/services` | The seams for the backend: accounts, purchases, ads, rooms. All stand-ins for now |
| `src/state/store.ts` | Everything that is saved on the device |
| `src/art` | Vehicles, road scenes, signs, stickers. All drawn in code |
| `src/theme` | Colors, type, time of day, and the phone and tablet layouts |
| `supabase/draft-schema.sql` | A draft. It has not been run anywhere |

## Before a store release

- `com.yourcompany.roadtripper` in `app.json` is a placeholder.
- Prices in `src/services/mock.ts` are placeholders.
- Remove the "Preview tools" group in `src/screens/Settings.tsx`.
- Check the name: other road trip apps on the App Store have very similar ones.

## The shareable preview

```bash
npx expo export --platform web --output-dir /tmp/web
node scripts/build-preview.mjs /tmp/web /tmp/preview
```
