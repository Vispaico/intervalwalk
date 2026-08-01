# AGENTS.md — Interval Walk Workout

## Quick start
```sh
npm start          # Expo dev server
npm run ios        # iOS dev
npm run android    # Android dev
npm run web        # Web dev
npm test           # Jest (--watchAll, no --ci flag available)
```
No lint or typecheck scripts exist.

## Architecture

**Routing** — Expo Router 6 file-based. Tabs in `app/(tabs)/` (`workout`, `history`, `reminders`, `settings`). Entry redirects to `/(tabs)/workout`. `app.json` has `experiments.typedRoutes: true`.

**Path alias** — `@/` maps to project root via both `tsconfig.json` `paths` and `babel-plugin-module-resolver`.

**State** — Zustand stores with `persist` middleware + AsyncStorage. Store keys: `interval-walk-workout-store` (workout + history), `interval-walk-settings-store`, `interval-walk-reminders`. Workout store `partialize`s to persist only `history` (session state is ephemeral).

**Timer** — Two layers:
- Foreground: `useIntervalTimer` — `setInterval(1000ms)`, calls `tick()`, active only when `appState === 'active'`.
- Background: `useBackgroundIntervalTimer` — plays a **muted looping `silence.wav`** to keep the JS thread alive. Tracks elapsed via `Date.now()` deltas in the playback status callback. Detects position resets > 2000ms gap → triggers `onRemoteReset`.

**Firebase** — Optional. Gated by `EXPO_PUBLIC_FIREBASE_*` env vars. Uses `ensureFirebase()` pattern — no-op when config missing.

**Audio** — `setupAudioMode()`: stays active in background, respects silent mode on iOS. Sound operations use `.catch(() => undefined)` aggressively.

**Default workout** — 5 cycles of [Normal (180s) + Fast (180s)] = 10 intervals, 30 min total. Configurable 1–10 cycles, 60–600s per interval.

**Theme** — Hardcoded dark palette in `constants/colors.ts`. Avoid importing from wrong paths.

## Key files
| Path | Purpose |
|---|---|
| `app/(tabs)/workout.tsx` | Main workout screen, wires timer + audio + haptics |
| `stores/workoutStore.ts` | Core workout logic: tick, overflow handling, completion |
| `lib/timer.ts` | Foreground + background interval hooks |
| `lib/audio.ts` | Audio session setup, music track management |
| `lib/notifications.ts` | Expo notifications — daily trigger scheduling |
| `lib/firebase.ts` | Lazy Firebase init |
| `constants/intervals.ts` | Interval config and helpers |

## Notable quirks
- `.env.local` is gitignored; all env vars must be prefixed `EXPO_PUBLIC_` for Expo to expose them.
- `assets/sounds/` contains `silence.wav` (background timer hack), `interval-start.mp3`, `workout-complete.mp3`.
- Zustand selector pattern used throughout — avoid destructuring the entire store in render.
- `AppState` listener in `workout.tsx` controls which timer (`foreground` vs `background`) drives `tick()`.
- `advanceIntervalWithOverflow` in `workoutStore.ts` handles fast-forward through intervals when background delta > one segment duration.

## Must Observe Rules
- Do not preserve backward compatibility.
- Choose the simplest implementation that fully meets the current requirements.
- Prefer established, well-maintained libraries over custom implementations.
- Avoid premature abstraction: prefer simple concrete solutions until real patterns emerge.
- Prefer composition over centralization: use small focused modules with explicit interfaces instead of centralized systems.
- Keep responsibilities clear: keep modules focused and avoid mixing transport, orchestration, domain/workflow state, persistence, infrastructure.
- Never skip verification: do not bypass required checks, tests, or quality gates.
