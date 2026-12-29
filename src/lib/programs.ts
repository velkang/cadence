import {
  exercises,
  getExercise,
  equipmentForTier,
  isAvailableAt,
  stretchPool,
  type EquipmentTier,
  type Exercise,
} from "./catalog";
import { DUMBBELL_LINE_ROTATION, prescribeFixed, type FixedSlot } from "./dumbbell-line";
import { tierMeets } from "./equipment";
import { movementOf, type Pattern } from "./patterns";

export type PrescriptionExercise = {
  slug: string;
  name: string;
  sets: number;
  reps?: number;
  seconds?: number;
  /** Rest between sets, where the program sets its own. */
  restSeconds?: number;
  /** The target is for each arm or leg. */
  perSide?: boolean;
};

export type MealFocus = "core" | "legs" | "push" | "pull" | "full" | "rest";

export type WorkoutDay = {
  kind: "workout";
  day: number;
  week: 1 | 2 | 3 | 4;
  focus: string;
  mealFocus: MealFocus;
  exercises: PrescriptionExercise[];
};

export type RestDay = {
  kind: "rest";
  day: number;
  week: 1 | 2 | 3 | 4;
  focus: "Rest";
  mealFocus: "rest";
  note: string;
  stretchSlugs: string[];
};

export type ProgramDay = WorkoutDay | RestDay;

export type Program = {
  slug: string;
  name: string;
  line: string;
  tagline: string;
  description: string;
  minTier: EquipmentTier;
  bodyweightOnly: boolean;
  days: ProgramDay[];
  trainDays: number;
  restDays: number;
};

export const DAYS_PER_BLOCK = 28;
export const WEEKS_PER_BLOCK = 4;

/**
 * Version 1: "none" trusted the catalog's "Bodyweight" label, which includes pull-ups and dips.
 * Version 2: "none" and Branch Line only use exercises that need no bar, bench or raised surface.
 *
 * Blocks regenerate from their pinned version, so changing what a released version
 * generates would swap exercises mid-block. Add a new version instead.
 */
const PLAN_VERSIONS = [1, 2] as const;

type PlanVersion = (typeof PLAN_VERSIONS)[number];

export const FIRST_PLAN_VERSION: PlanVersion = 1;
export const PLAN_VERSION: PlanVersion = 2;

// Seeds every generated block, so existing values must never change.
const TIER_SEED: Record<EquipmentTier, number> = { none: 0, home: 1, dumbbells: 2 };

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(pool: T[], rand: () => number): T[] {
  const out = [...pool];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function rotate<T>(wave: readonly T[], by: number): T[] {
  const n = wave.length;
  const shift = ((by % n) + n) % n;
  return Array.from({ length: n }, (_, i) => wave[(i + shift) % n]);
}

/** Fewest exercises a narrowed pool may have before it repeats too often. */
const MIN_ROTATION = 3;

type SlotPrefer = "compound" | "isolation" | "duration";

/** `fallback` patterns fill the slot when a tier has nothing in `accept`. */
type Slot = { accept: Pattern[]; prefer?: SlotPrefer; fallback?: Pattern[] };

/** A session either draws from pools (`slots`) or names its exercises (`fixed`). */
type Stop = { label: string; mealFocus: MealFocus } & (
  | { slots: Slot[]; fixed?: undefined }
  | { fixed: readonly FixedSlot[]; slots?: undefined }
);

type ProgramSpec = {
  slug: string;
  name: string;
  line: string;
  tagline: string;
  description: string;
  minTier: EquipmentTier;
  bodyweightOnly?: boolean;
  pattern: ("W" | "R")[];
  rotation: Stop[];
  seed: number;
};

const SETS_BY_ROLE = {
  primary: [3, 3, 4, 2],
  secondary: [3, 3, 3, 2],
  accessory: [2, 3, 3, 2],
} as const;

const REPS_WEIGHT_WAVE = [10, 12, 8, 10];
const REPS_BODY_WAVE = [12, 15, 12, 12];
const SECONDS_WAVE = [30, 40, 45, 30];

function prescribe(
  e: Exercise,
  week: 1 | 2 | 3 | 4,
  role: keyof typeof SETS_BY_ROLE,
  blockIndex: number,
): PrescriptionExercise {
  const wi = week - 1;
  const shift = (blockIndex - 1) % 3;
  let sets: number = SETS_BY_ROLE[role][wi];
  if (role === "accessory" && blockIndex > 1 && (blockIndex - 1) % 4 === 0) {
    sets = Math.max(1, sets - 1);
  }
  if (e.exerciseType === "duration") {
    return { slug: e.slug, name: e.name, sets, seconds: rotate(SECONDS_WAVE, shift)[wi] };
  }
  if (e.exerciseType === "bodyweight_reps" || e.exerciseType === "assisted_bodyweight") {
    return { slug: e.slug, name: e.name, sets, reps: rotate(REPS_BODY_WAVE, shift)[wi] };
  }
  return { slug: e.slug, name: e.name, sets, reps: rotate(REPS_WEIGHT_WAVE, shift)[wi] };
}

const REST_NOTES = [
  "Recovery is part of the schedule — walk, stretch, sleep.",
  "Rest day. Muscle is built between sessions during recovery.",
  "Scheduled rest day. Hydrate, eat well, and let your muscles recover.",
  "Active recovery. Light walking and mobility; get ready for your next workout.",
];

let patternIndexCache: Map<Pattern, Exercise[]> | null = null;

function exercisesByPattern(pattern: Pattern): Exercise[] {
  if (!patternIndexCache) {
    patternIndexCache = new Map();
    for (const e of exercises) {
      if (e.isStretch) continue;
      const mv = movementOf(e.slug);
      if (!mv) continue;
      const list = patternIndexCache.get(mv.pattern) ?? [];
      list.push(e);
      patternIndexCache.set(mv.pattern, list);
    }
  }
  return patternIndexCache.get(pattern) ?? [];
}

function filterPreferred(pool: Exercise[], prefer: SlotPrefer | undefined): Exercise[] {
  if (!prefer) return [];
  return pool.filter((e) => {
    if (prefer === "duration") return e.exerciseType === "duration";
    const mv = movementOf(e.slug);
    if (!mv) return false;
    return prefer === "compound" ? mv.klass === "compound" : mv.klass === "isolation";
  });
}

/** Bodyweight lines ignore extra equipment, but "dumbbells" still rules out bars and benches. */
function generationTier(spec: ProgramSpec, tier: EquipmentTier): EquipmentTier {
  return spec.bodyweightOnly && tier !== "dumbbells" ? "none" : tier;
}

function isAllowed(exercise: Exercise, tier: EquipmentTier, version: PlanVersion): boolean {
  if (version === 1 && tier === "none") return equipmentForTier(tier).has(exercise.equipment);
  return isAvailableAt(tier, exercise);
}

function patternPool(
  spec: ProgramSpec,
  patterns: Pattern[],
  tier: EquipmentTier,
  version: PlanVersion,
): Exercise[] {
  const available = patterns
    .flatMap(exercisesByPattern)
    .filter(
      (e) => isAllowed(e, tier, version) && (!spec.bodyweightOnly || e.equipment === "Bodyweight"),
    );
  return [...new Map(available.map((e) => [e.slug, e])).values()];
}

function slotPool(
  spec: ProgramSpec,
  slot: Slot,
  tier: EquipmentTier,
  blockIndex: number,
  version: PlanVersion,
): Exercise[] {
  const seedTier = generationTier(spec, tier);
  const accepted = patternPool(spec, slot.accept, seedTier, version);
  const pool = accepted.length > 0 ? accepted : patternPool(spec, slot.fallback ?? [], seedTier, version);
  const preferred = filterPreferred(pool, slot.prefer);
  const suitable = preferred.length >= MIN_ROTATION ? preferred : pool;
  // Someone who only has dumbbells should get to use them where there is enough variety
  const loaded = seedTier === "dumbbells" ? suitable.filter((e) => e.equipment === "Dumbbell") : [];
  const usable = loaded.length >= MIN_ROTATION ? loaded : suitable;
  const ringSeed =
    spec.seed * 7919 + blockIndex * 104729 + TIER_SEED[seedTier] * 1299709 +
    slot.accept.join("+").length * 31;
  return shuffle([...usable].sort((a, b) => a.slug.localeCompare(b.slug)), mulberry32(ringSeed));
}

class RingBox {
  private rings = new Map<string, { pool: Exercise[]; cursor: number }>();

  take(key: string, pool: Exercise[], banned: Set<string>): Exercise | null {
    let ring = this.rings.get(key);
    if (!ring) {
      ring = { pool, cursor: 0 };
      this.rings.set(key, ring);
    }
    const n = ring.pool.length;
    if (n === 0) return null;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        const candidate = ring.pool[(ring.cursor + i) % n];
        if (pass === 0 && banned.has(candidate.slug)) continue;
        ring.cursor = (ring.cursor + i + 1) % n;
        return candidate;
      }
    }
    return null;
  }
}

function buildProgram(
  spec: ProgramSpec,
  tier: EquipmentTier,
  blockIndex: number,
  version: PlanVersion,
): Program {
  const seedTier = generationTier(spec, tier);
  const rand = mulberry32(spec.seed + blockIndex * 7919 + TIER_SEED[seedTier] * 15485863);
  const stretches = shuffle(stretchPool(), rand);
  const rings = new RingBox();
  const days: ProgramDay[] = [];
  let recentSlugs: string[] = [];
  let trainCount = 0;

  for (let i = 0; i < DAYS_PER_BLOCK; i++) {
    const day = i + 1;
    const week = (Math.floor(i / 7) + 1) as 1 | 2 | 3 | 4;
    if (spec.pattern[i % spec.pattern.length] === "R") {
      days.push({
        kind: "rest",
        day,
        week,
        focus: "Rest",
        mealFocus: "rest",
        note: REST_NOTES[i % REST_NOTES.length],
        stretchSlugs: [
          stretches[i % stretches.length].slug,
          stretches[(i + 3) % stretches.length].slug,
        ],
      });
      continue;
    }
    const stop = spec.rotation[trainCount % spec.rotation.length];
    trainCount++;
    if (stop.fixed) {
      days.push({
        kind: "workout",
        day,
        week,
        focus: stop.label,
        mealFocus: stop.mealFocus,
        exercises: stop.fixed.map((slot) => prescribeFixed(slot, week, blockIndex)),
      });
      continue;
    }
    const recent = new Set(recentSlugs);
    const picked: PrescriptionExercise[] = [];
    const usedToday = new Set<string>();
    stop.slots.forEach((slot, slotIdx) => {
      const role =
        slotIdx === 0 ? "primary" : slotIdx === 1 ? "secondary" : ("accessory" as const);
      const pool = slotPool(spec, slot, tier, blockIndex, version);
      const ringKey = `${spec.slug}|${blockIndex}|${tier}|${stop.label}|${slotIdx}`;
      const chosen = rings.take(ringKey, pool, new Set([...recent, ...usedToday]));
      if (!chosen) return;
      usedToday.add(chosen.slug);
      picked.push(prescribe(chosen, week, role, blockIndex));
    });
    recentSlugs = [...recentSlugs, ...picked.map((p) => p.slug)].slice(-10);
    days.push({
      kind: "workout",
      day,
      week,
      focus: stop.label,
      mealFocus: stop.mealFocus,
      exercises: picked,
    });
  }

  return {
    slug: spec.slug,
    name: spec.name,
    line: spec.line,
    tagline: spec.tagline,
    description: spec.description,
    minTier: spec.minTier,
    bodyweightOnly: spec.bodyweightOnly ?? false,
    days,
    trainDays: days.filter((d) => d.kind === "workout").length,
    restDays: days.filter((d) => d.kind === "rest").length,
  };
}

const SPECS: ProgramSpec[] = [
  {
    slug: "core-line",
    name: "Core Line",
    line: "Abs",
    tagline: "16 focused workouts, 12 rest days across 4 weeks.",
    description:
      "A midsection-focused program. The core carries every session with glutes and lower back as supporting work. 4 progressive weeks with a built-in deload.",
    minTier: "none",
    pattern: ["W", "W", "R", "W", "R", "R", "W"],
    rotation: [
      {
        label: "Core",
        mealFocus: "core",
        slots: [
          { accept: ["core"] },
          { accept: ["core"] },
          { accept: ["core"], prefer: "duration" },
          { accept: ["core"] },
        ],
      },
      {
        label: "Core + Glutes",
        mealFocus: "core",
        slots: [
          { accept: ["core"] },
          { accept: ["thrust"] },
          { accept: ["core"], prefer: "duration" },
          { accept: ["glute-iso"] },
        ],
      },
    ],
    seed: 1101,
  },
  {
    slug: "lower-line",
    name: "Lower Line",
    line: "Legs",
    tagline: "Heavy compound strength for quads, glutes, hamstrings, and calves.",
    description:
      "A leg-focused program built around compound squat and hinge patterns. High intensity with dedicated recovery days.",
    minTier: "dumbbells",
    pattern: ["W", "R", "W", "R", "W", "R", "R"],
    rotation: [
      {
        label: "Quads + Glutes",
        mealFocus: "legs",
        slots: [
          { accept: ["squat"], prefer: "compound" },
          { accept: ["thrust"] },
          { accept: ["lunge"] },
          { accept: ["calf"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Hamstrings + Glutes",
        mealFocus: "legs",
        slots: [
          { accept: ["hinge"], prefer: "compound" },
          { accept: ["thrust"] },
          { accept: ["hinge"], prefer: "isolation" },
          { accept: ["glute-iso"] },
          { accept: ["calf"] },
        ],
      },
      {
        label: "Full Lower",
        mealFocus: "legs",
        slots: [
          { accept: ["squat"], prefer: "compound" },
          { accept: ["hinge"] },
          { accept: ["lunge"] },
          { accept: ["calf"] },
          { accept: ["core"] },
        ],
      },
    ],
    seed: 2207,
  },
  {
    slug: "press-line",
    name: "Press Line",
    line: "Chest",
    tagline: "Chest, shoulders, and triceps — upper body push progression.",
    description:
      "An upper-body push program. Horizontal and vertical pressing alternate as main compound lifts, with triceps and shoulders targeted directly.",
    minTier: "none",
    pattern: ["W", "R", "W", "R", "W", "R", "W"],
    rotation: [
      {
        label: "Chest + Triceps",
        mealFocus: "push",
        slots: [
          { accept: ["push-h"], prefer: "compound" },
          { accept: ["push-h"], prefer: "isolation" },
          { accept: ["arms", "push-h"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Shoulders",
        mealFocus: "push",
        slots: [
          { accept: ["push-v"], prefer: "compound" },
          { accept: ["raise"] },
          { accept: ["arms", "push-h"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Chest + Shoulders",
        mealFocus: "push",
        slots: [
          { accept: ["push-h"], prefer: "compound" },
          { accept: ["push-v"], prefer: "compound" },
          { accept: ["arms", "push-h"] },
          { accept: ["core"] },
        ],
      },
    ],
    seed: 3309,
  },
  {
    slug: "the-network",
    name: "The Network",
    line: "Full body",
    tagline: "Balanced full-body split targeting all major movement patterns.",
    description:
      "A complete full-body program. Squat, hinge, push, pull, and core rotate evenly for balanced strength and muscle growth.",
    minTier: "dumbbells",
    pattern: ["W", "W", "R", "W", "R", "W", "R"],
    rotation: [
      {
        label: "Legs",
        mealFocus: "legs",
        slots: [
          { accept: ["squat"], prefer: "compound" },
          { accept: ["hinge"] },
          { accept: ["lunge"] },
          { accept: ["calf"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Push",
        mealFocus: "push",
        slots: [
          { accept: ["push-h"], prefer: "compound" },
          { accept: ["push-v"] },
          { accept: ["arms", "push-h"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Pull",
        mealFocus: "pull",
        slots: [
          { accept: ["pull-v"], prefer: "compound", fallback: ["pull-h"] },
          { accept: ["pull-h"] },
          { accept: ["raise"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Core",
        mealFocus: "core",
        slots: [{ accept: ["core"] }, { accept: ["core"], prefer: "duration" }, { accept: ["core"] }],
      },
    ],
    seed: 4423,
  },
  {
    slug: "branch-line",
    name: "Branch Line",
    line: "Bodyweight",
    tagline: "Zero equipment required. Bodyweight strength and conditioning anywhere.",
    description:
      "A calisthenics and bodyweight program engineered for zero equipment. Push, lower body, and core rotate through progressive bodyweight movements.",
    minTier: "none",
    bodyweightOnly: true,
    pattern: ["W", "R", "W", "R", "W", "R", "R"],
    rotation: [
      {
        label: "Push",
        mealFocus: "push",
        slots: [
          { accept: ["push-h"], prefer: "compound" },
          { accept: ["push-h"], prefer: "isolation" },
          { accept: ["raise"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Legs",
        mealFocus: "legs",
        slots: [
          { accept: ["lunge"], prefer: "compound" },
          { accept: ["squat"] },
          { accept: ["thrust"] },
          { accept: ["calf"] },
          { accept: ["core"] },
        ],
      },
      {
        label: "Core + Back",
        mealFocus: "core",
        slots: [
          { accept: ["core"] },
          { accept: ["core"], prefer: "duration" },
          { accept: ["raise"] },
          { accept: ["hinge"], prefer: "isolation" },
        ],
      },
    ],
    seed: 5527,
  },
  {
    slug: "dumbbell-line",
    name: "Dumbbell Line",
    line: "Full body · Dumbbells",
    tagline: "Three full-body dumbbell sessions a week. No bench needed.",
    description:
      "Squat, hinge, press, and row in every session. Main lifts stay the same for the whole block so you can add reps, then weight. Finish most sets with 1–2 reps left. At your heaviest weight, go past the target reps or lower for 3 seconds.",
    minTier: "dumbbells",
    pattern: ["W", "R", "W", "R", "W", "R", "R"],
    rotation: DUMBBELL_LINE_ROTATION,
    seed: 6619,
  },
];

const programCache = new Map<string, Program>();

export function getProgram(
  slug: string,
  tier: EquipmentTier = "home",
  blockIndex = 1,
  version: PlanVersion = PLAN_VERSION,
): Program | undefined {
  const spec = SPECS.find((p) => p.slug === slug);
  if (!spec) return undefined;
  if (!tierMeets(tier, spec.minTier)) return undefined;
  const key = `${slug}|${generationTier(spec, tier)}|${blockIndex}|v${version}`;
  let program = programCache.get(key);
  if (!program) {
    program = buildProgram(spec, tier, blockIndex, version);
    programCache.set(key, program);
  }
  return program;
}

export function getProgramPinned(
  planVersion: number,
  slug: string,
  tier: EquipmentTier,
  blockIndex = 1,
): Program | undefined {
  const version = PLAN_VERSIONS.find((v) => v === planVersion) ?? PLAN_VERSION;
  return getProgram(slug, tier, blockIndex, version);
}

export function programSummary(tier: EquipmentTier = "home") {
  return SPECS.filter((s) => tierMeets(tier, s.minTier)).map((s) => {
    const p = getProgram(s.slug, tier)!;
    return {
      slug: p.slug,
      name: p.name,
      line: p.line,
      tagline: p.tagline,
      description: p.description,
      minTier: p.minTier,
      bodyweightOnly: p.bodyweightOnly,
      weeks: WEEKS_PER_BLOCK,
      trainDays: p.trainDays,
      restDays: p.restDays,
    };
  });
}

export function resolveDay(program: Program, dayIndex: number): ProgramDay {
  return program.days[Math.min(Math.max(dayIndex, 0), program.days.length - 1)];
}

export function dayDurationLabel(day: ProgramDay): string {
  if (day.kind === "rest") return "—";
  let seconds = 0;
  for (const ex of day.exercises) {
    for (let s = 0; s < ex.sets; s++) {
      seconds += (ex.seconds ?? 40) * (ex.perSide ? 2 : 1) + (ex.restSeconds ?? (ex.seconds ? 25 : 45));
    }
  }
  const minutes = Math.round(seconds / 60 / 5) * 5;
  return `~${minutes} MIN`;
}

export function exerciseName(slug: string): string {
  return getExercise(slug)?.name ?? slug;
}
