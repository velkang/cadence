import {
  exercises,
  getExercise,
  equipmentForTier,
  stretchPool,
  TIER_RANK,
  type EquipmentTier,
  type Exercise,
} from "./catalog";
import { movementOf, type Pattern } from "./patterns";

export type PrescriptionExercise = {
  slug: string;
  name: string;
  sets: number;
  reps?: number;
  seconds?: number;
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

export const PLAN_VERSION = 1;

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

type SlotPrefer = "compound" | "isolation" | "duration";

type Slot = { accept: Pattern[]; prefer?: SlotPrefer };

type Stop = { label: string; mealFocus: MealFocus; slots: Slot[] };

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
  "Published maintenance window. Recovery is part of the schedule — walk, stretch, sleep.",
  "No service today. Muscle is built between sessions, not during them.",
  "Scheduled maintenance. Eat per the recovery menu and let the line cool down.",
  "Track stands permitted. Light movement only; the next departure is loaded.",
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

function slotPool(
  spec: ProgramSpec,
  slot: Slot,
  tier: EquipmentTier,
  blockIndex: number,
): Exercise[] {
  const seedTier = spec.bodyweightOnly ? ("none" as EquipmentTier) : tier;
  const allowed = equipmentForTier(seedTier);
  const seen = new Set<string>();
  const pool: Exercise[] = [];
  for (const pattern of slot.accept) {
    for (const e of exercisesByPattern(pattern)) {
      if (seen.has(e.slug) || !allowed.has(e.equipment)) continue;
      seen.add(e.slug);
      pool.push(e);
    }
  }
  const preferred = filterPreferred(pool, slot.prefer);
  const usable = preferred.length >= 3 ? preferred : pool;
  const ringSeed =
    spec.seed * 7919 + blockIndex * 104729 + TIER_RANK[seedTier] * 1299709 +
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

function buildProgram(spec: ProgramSpec, tier: EquipmentTier, blockIndex: number): Program {
  const seedTier = spec.bodyweightOnly ? ("none" as EquipmentTier) : tier;
  const rand = mulberry32(spec.seed + blockIndex * 7919 + TIER_RANK[seedTier] * 15485863);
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
    const recent = new Set(recentSlugs);
    const picked: PrescriptionExercise[] = [];
    const usedToday = new Set<string>();
    stop.slots.forEach((slot, slotIdx) => {
      const role =
        slotIdx === 0 ? "primary" : slotIdx === 1 ? "secondary" : ("accessory" as const);
      const pool = slotPool(spec, slot, tier, blockIndex);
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
    tagline: "Sixteen scheduled departures, twelve maintenance windows.",
    description:
      "A midsection-focused line. The core carries every session; glutes join as supporting stops. Four exact weeks, the last one eased back.",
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
    tagline: "The heavy haul. Quads, glutes, hamstrings, calves.",
    description:
      "A leg-first line built around one main lift per session — squat or hinge lead, everything else supports. Loads heaviest, rests deliberately.",
    minTier: "home",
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
    tagline: "Chest, shoulders, triceps — the pushing service.",
    description:
      "An upper-body push line. Horizontal and vertical pressing alternate as the main event; triceps and shoulders ride along as working blocks.",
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
    tagline: "Every line, one map. The whole system, on repeat.",
    description:
      "The full-network pass. Squat, hinge, push, pull, and core rotate so nothing is missed and nothing is over-served.",
    minTier: "home",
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
          { accept: ["pull-v"], prefer: "compound" },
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
    tagline: "No platform required. The quiet loop that runs anywhere.",
    description:
      "A floor-and-bodyweight line engineered for zero equipment. Push, legs, and posture stops rotate through deep bodyweight pools — travel-proof by design.",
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
];

const programCache = new Map<string, Program>();

export function getProgram(
  slug: string,
  tier: EquipmentTier = "home",
  blockIndex = 1,
): Program | undefined {
  const spec = SPECS.find((p) => p.slug === slug);
  if (!spec) return undefined;
  if (TIER_RANK[tier] < TIER_RANK[spec.minTier]) return undefined;
  const key = `${slug}|${spec.bodyweightOnly ? "none" : tier}|${blockIndex}`;
  let program = programCache.get(key);
  if (!program) {
    program = buildProgram(spec, tier, blockIndex);
    programCache.set(key, program);
  }
  return program;
}

const GENERATORS: Record<
  number,
  (slug: string, tier: EquipmentTier, block: number) => Program | undefined
> = {
  1: getProgram,
};

export function getProgramPinned(
  planVersion: number,
  slug: string,
  tier: EquipmentTier,
  blockIndex = 1,
): Program | undefined {
  const generator = GENERATORS[planVersion] ?? GENERATORS[PLAN_VERSION];
  return generator(slug, tier, blockIndex);
}

export function programSummary(tier: EquipmentTier = "home") {
  return SPECS.filter((s) => TIER_RANK[tier] >= TIER_RANK[s.minTier]).map((s) => {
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
      seconds += ex.seconds ? ex.seconds + 25 : 40 + 45;
    }
  }
  const minutes = Math.round(seconds / 60 / 5) * 5;
  return `~${minutes} MIN`;
}

export function exerciseName(slug: string): string {
  return getExercise(slug)?.name ?? slug;
}
