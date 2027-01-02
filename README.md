# Cadence

A guided training service. Pick a line (Abs, Legs, Chest, Full Body, or the
equipment-free Branch Line), follow one scheduled session per day in 28-day
blocks that chain forever, eat from a dining-car menu that follows the day's
training focus, and track your weight as a punched-ticket record. Rest days are
published maintenance windows, not gaps.

Exercise illustrations come from [`@bryllim/workout-guide`](https://github.com/bryllim/workout-guide)
(302 exercises × 3 frames).

## Setup

```bash
pnpm install
cp .env.example .env.local   # then set MONGODB_URI
pnpm dev
```

Open http://localhost:3000.

### Environment

| Variable             | Required | Purpose                                                  |
| -------------------- | -------- | -------------------------------------------------------- |
| `MONGODB_URI`        | yes      | External MongoDB connection string. Never logged.        |
| `MONGODB_DB_NAME`    | no       | Database name inside the cluster. Defaults to `cadence`. |
| `BETTER_AUTH_SECRET` | yes      | Signing secret for auth sessions.                        |

## Commands

```bash
pnpm dev          # start the dev server (Turbopack)
pnpm build        # production build
pnpm start        # serve the production build
pnpm lint         # eslint
pnpm typecheck    # next typegen + tsc --noEmit
pnpm test         # unit always; integration when MONGODB_URI is set
```

A clean checkout must pass `pnpm install --frozen-lockfile`, `pnpm lint`,
`pnpm typecheck`, and `pnpm build`.

## Tests

- **Unit** (`tests/unit`): program shape, prescription validity, determinism,
  meal selection, day-cursor math, cycle status derivation. Always run.
- **Integration** (`tests/integration`): exercise the repository layer against the configured
  `MONGODB_URI`. They skip when it is unset. Every document they create is scoped to a
  generated test device ID and removed afterwards.

```bash
pnpm test   # set MONGODB_URI to include integration tests
```

## How programs work

- Six lines: Core Line (abs), Lower Line (legs), Press Line (chest), The Network
  (full body), Branch Line (bodyweight-only, runs anywhere), and Dumbbell Line (three
  full-body sessions a week, no bench). Each is a
  deterministic 28-day block generated from the exercise catalog.
- **Equipment tiers**: onboarding asks once — no equipment, dumbbells
  only, or a home gym (dumbbells, bands, pull-up bar, bench…). Lines regenerate from
  the tier's pool and are hidden below their minimum tier. Changing equipment on the
  Programs page closes the current block and starts a new one.
- **Dumbbell Line** names its exercises in `src/lib/dumbbell-line.ts` instead of drawing
  from pools: main lifts stay fixed for a block so loads can be compared, and only
  accessories rotate weekly. It also sets its own rest times (60–120s).
- **Dumbbell weights**: each dumbbell exercise shows how many kg to lift. It starts from
  the estimates in `src/lib/dumbbell-loads.ts`, which a 20 kg set can make, then shows
  the weight you logged last time. Get every rep on every set and it moves up one step,
  except in a deload week, which never counts towards moving up.
- **Strength**: Progress charts the best logged set of each workout for every exercise,
  and marks new bests. Weight and reps are combined with Epley's formula.
- **Engineered sessions**: every exercise is classified by movement pattern
  (squat, hinge, lunge, push-h/v, pull-h/v, thrust, core, arms, raise, calf,
  carry) and class (compound/isolation). Day templates fill ordered slots — main
  compound lift first, then secondary and accessory work — so sessions read
  top-down in the order you perform them.
- **Weekly waves**: each 28-day block is four exact weeks. Weeks 1–3 accumulate
  (reps and sets climb; week 3 adds a top set), week 4 is a deload. Exercise casts
  rotate week to week from deep pools; thin slots (calves) repeat on purpose.
- **Blocks chain automatically**: finishing day 28 completes a block and the next one
  boards immediately — fresh cast, shifted rep waves, same line. A boarding-pass
  banner marks every block start; full history stays on file at Tickets. Each line
  counts its own blocks; switching lines and back resumes where that line left off.
- **Meals follow the day's service**: 49 everyday Nigerian meals in `src/lib/menu.ts`,
  chosen from published surveys of what Nigerian adults eat. Macros are added up from
  portions and per-100 g values in `src/lib/foods.ts`, where every food names its
  source. Heavy sessions skip the light meals and rest days skip the heavy ones, lunch
  and dinner avoid sharing a staple, and a no-repeat window covers up to five days. The
  plate guide scales from your latest weight (protein 1.6–2.0 g/kg, carbs banded by
  session type). Guidance only — never goal or target framing.
- **Dumbbell diagrams**: every exercise that needs only dumbbells has start and finish
  poses in `src/lib/diagrams`. A pose places hips, hands and feet; `rig.ts` works out
  elbows and knees, and `motion.ts` moves the figure between the two poses.
- Days are workouts (muscle focus + 4–7 prescribed exercises with sets/reps/durations)
  or rest. Progression is server-enforced: only the active cycle's current day can be
  completed, or on a rest day the next workout, which marks that rest done; submitted exercises must match that day's prescription; planned sets are
  server-owned. Active cycles are pinned to the plan version and tier they started on,
  so engine upgrades never move goalposts mid-block; the next block picks up the latest version.
- Completions are `completed` (all sets) or `partial` (some sets). Zero-set workouts are rejected.

## Production checklist

1. `MONGODB_URI` points at the external cluster; `MONGODB_DB_NAME` is set explicitly.
2. Serve over HTTPS — session cookies gain `secure` automatically when the request
   is https (`x-forwarded-proto` aware). Set a strong `BETTER_AUTH_SECRET`.
3. `pnpm build && pnpm start`, or deploy to a platform that runs the build.
4. `GET /api/health` returns `{ "ok": true }` — wire it to your uptime probe.
5. Verify attribution page (`/attribution`) is reachable — it is a license requirement.

## Licensing

- Application code: MIT.
- Exercise artwork: CC BY-SA 4.0 — original poses by
  [Everkinetic](https://github.com/everkinetic/data), expanded by
  [Bryl Lim](https://bryllim.com) in
  [`@bryllim/workout-guide`](https://github.com/bryllim/workout-guide).
  Credit and share-alike obligations apply to any reuse of the illustrations; see
  `/attribution` in the running app.
