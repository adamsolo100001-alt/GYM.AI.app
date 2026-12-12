# GYM AI

A responsive, local-first training app built with React, TypeScript and Vite. It runs as a web app on phones and desktops. It does not require an account, database, API key or remote AI service.

## Run locally

Use Node.js **22.18+** and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the address printed by Vite (normally `http://localhost:5173`). To check a production build:

```sh
npm run build
npm run preview
```

Deploy the contents of `dist/` at the site root over HTTPS. Configure the host to serve `index.html` for non-file routes, including deep links such as `/exercises/squat`. The Vite dev and preview servers already handle this. Fonts and artwork are served locally.

## Use the app

- **Home** opens after the splash. The avatar menu → **Set up profile** starts optional onboarding. Choose a display name, avatar, experience, interests and weekly goal. You can also train without setting up a profile.
- **Exercises** contains 32 illustrated movements in nine categories. Search names, muscles or equipment; sort, filter or save favorites. Open a movement for its steps, common mistakes, easier variation and training actions.
- **Workouts** has six guided plans. Start one, set it for today or customize a personal copy. The workout editor supports multiple exercises, ordering, sets, reps or seconds, and rest intervals. Save to **My workouts** before leaving the editor.
- **During a session**, use **Complete Set** to confirm a set. For a per-side target, complete both sides first. Hold timers cue the switch; they do not silently record work. You can extend or skip rest, undo the latest set, navigate movements, pause or finish later. **Finish Workout** lets you review what will be saved or discard the session.
- **Progress** shows saved workouts, active time, logged sets, training days, weekly charts, history and individual exercise trends. A recorded session can be repeated or deleted. **Achievements** derives eight milestones from these records.
- **Profile & Settings** includes sound, motion, reminder and privacy controls, a JSON export, deletion and a help guide.

## Data and scope

- One browser profile per site origin. Data lives in `localStorage` under `gym-ai:local:v1`. Clearing site data, leaving a private browser or changing hosts/ports can remove or isolate records. There is no cloud sync, account recovery or automatic import. If storage is unavailable, the app warns that changes are temporary.
- Recommendations are transparent local rules based on interests, level and the last session, not a hosted model. Nothing is sent to a coaching service. There is no automatic rep detection or camera analysis.
- Timers use elapsed timestamps. The session clock includes rest, not paused time. The app stores workout snapshots so edits do not change old records. Weekly goals count saved sessions Monday–Sunday; streaks count distinct consecutive local training days ending today or yesterday. Rep/hold totals in exercise history are **prescribed targets for confirmed sets**, not measured performance.
- Reminders appear in the app on selected days at or after the chosen local time if no workout was recorded that day. They are not background push notifications. Audio is optional and subject to browser sound policies.
- Guides are general fitness education. The [illustration notes](docs/exercise-art.md) identify the source of each visual and the limits of the supplied collage. A still image is a pose reference, not a form assessment.

## Tests

```sh
npm test                          # Node unit tests, including data integrity and timer logic
npm run build                     # type-check source and tests, then bundle
npx playwright install chromium   # once, on a machine with browser download access
npm run test:e2e                  # use an existing dev server or start one for the suite
```

`CHROMIUM_PATH` can point Playwright to an installed Chromium executable instead. Playwright uses isolated browser contexts with no seeded activity. The tests cover exercise details and image decoding, search and filters, plan editing, onboarding, privacy and reminders, workout controls, reloads, milestones and responsive layouts.

## Source map

| Path | Responsibility |
| --- | --- |
| `src/main.tsx`, `src/components/Shell.tsx` | Routes, navigation, notifications and return to session |
| `src/data/` | Typed catalog, prescriptions, guided plans and recommendation rules |
| `src/lib/` | Session clock and transitions, local dates, activity, badges, search and sound |
| `src/state/` | React state, storage schema validation, persistence and feedback |
| `src/pages/`, `src/components/` | Screens and reusable UI, including dialogs, charts, cards and medals |
| `src/styles/` | Design tokens, layout, page styles, breakpoints and reduced motion |
| `public/images/` | Individual WebP exercises, plan covers and avatars |
| `tests/` | Node tests and Playwright scenarios |

Third-party artwork, font and icon notices are in `public/third-party-notices.txt`.
