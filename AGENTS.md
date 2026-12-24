This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- This app uses **React Navigation**, not Expo Router. The shareable web preview runs inside a frame that has no URL paths to route on. Routes are typed in `src/nav.ts` and registered in `src/App.tsx`; call `go`, `back` or `nav` from `src/nav.ts`.
- Do not add a `src/app/` folder (`src/app.ts` only holds the app's name).

## This app

- Read `README.md` for the layout of the code and `docs/backend-plan.md` before touching anything in `src/services`.
- Nothing talks to a server yet. Sign-in, purchases, ads and shared games are stand-ins behind the interfaces in `src/services/types.ts`.
- Phones and tablets, upright and sideways: take sizes from `useTheme()` (`full`, `width`, `narrow`, `page`, `unit`, `split`). Never read the window size in a screen. Scenery uses `full`; signs, lists and buttons sit in `col`.
- `Txt size` grows a little on tablets, `Txt px` is exact and belongs with artwork that is already multiplied by `unit`.
- A new game: add it to `src/content/games.ts`, draw its sign in `src/art/GameSign.tsx`, and put it in a group in `signposts` in the same `games.ts`, which feeds the home road and the All games list. Its `line` says what you do in it, in under 28 characters. Question games also need a card kind in `src/engine/cards.ts`. Party games have a screen of their own and end on the shared `Results`.
- The tour points at `Mark` boxes (`src/ui/Mark.tsx`). If you move something it points at, move its mark too. Saved states in test scripts need `toured: true`, or the tour covers the screen.
- What a car says goes in `src/content/voices.ts`. Short enough for a bubble, kind when somebody is wrong, and never aimed at whoever is driving. Stories in `src/content/route.ts` must be true: check them before adding one.
- Sounds are made by `scripts/build-sfx.py` (needs numpy) and played through `src/services/feel.ts`. Add new ones there, in C and at a level from its `LEVEL` table, never as a downloaded file.
- Dealing and scoring live in `src/engine` and are shared by one-phone rounds and shared games. Change them there, not in a screen.
- Every question needs a new, stable id. Saved data remembers which ones have been seen.
- Never write a fact, clue or dare that invites a driver to look away, close their eyes or hold their breath.
- Copy is American English, sentence case, no emoji. The driver is never asked to touch the screen.
- Check a visual change with `scripts/shot.mjs` at 390x844, 360x640, 820x1180 and 1180x820, and a shared game with `scripts/room.mjs`.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
