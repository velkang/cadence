# Cadence

A guided 30-day workout service. Pick a line (Abs, Legs, Chest, Full Body), follow one
scheduled session per day with illustrated exercises, eat from a dining-car menu that
follows the day's training focus, and track your weight as a punched-ticket record.
Rest days are published maintenance windows, not gaps.

Exercise illustrations come from [`@bryllim/workout-guide`](https://github.com/bryllim/workout-guide)
(302 exercises × 3 frames).

## Requirements

- Node.js ≥ 20.9
- pnpm 11 (pinned via `packageManager`)
- An external MongoDB instance (Atlas or self-hosted) — there is no embedded fallback

## Setup

```bash
pnpm install
cp .env.example .env.local   # then set MONGODB_URI
pnpm dev
```

Open http://localhost:3000.

### Environment

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | yes | External MongoDB connection string. Never logged. |
| `MONGODB_DB_NAME` | no | Database name inside the cluster. Defaults to `cadence`. |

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

- Four lines: Core Line (abs), Lower Line (legs), Press Line (chest), The Network
  (full body). Each is a deterministic 30-day flow generated from the exercise catalog.
- Days are workouts (muscle focus + 4–6 prescribed exercises with sets/reps/durations)
  or rest. Volume ramps across days 1–10, 11–20, and 21–30.
- Progression is server-enforced: only the active cycle's current day can be completed;
  submitted exercises must match that day's prescription; planned sets are server-owned.
- Completions are `completed` (all sets) or `partial` (some sets). Zero-set workouts
  are rejected.
- Each enrollment or program switch opens a **cycle** (`cycleId`). Finishing day 30
  completes the cycle; you can repeat the line or switch — history stays on file.
- Completed days open as read-only service records. Future days cannot be previewed or
  completed before the active day.
- Identity is a single-user device cookie (`cadence_device`, httpOnly). There is no
  auth: anyone with the cookie is the user. Do not deploy this publicly expecting
  multi-user isolation.

## Production checklist

1. `MONGODB_URI` points at the external cluster; `MONGODB_DB_NAME` is set explicitly.
2. Serve over HTTPS — the device cookie gains `secure` automatically when the request
   is https (`x-forwarded-proto` aware).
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
