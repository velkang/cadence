import { getExercise, poolByMuscle, stretchPool, type Exercise } from "./catalog";

export type PrescriptionExercise = {
  slug: string;
  name: string;
  sets: number;
  reps?: number;
  seconds?: number;
};

export type WorkoutDay = {
  kind: "workout";
  day: number;
  focus: string;
  mealFocus: MealFocus;
  exercises: PrescriptionExercise[];
};

export type RestDay = {
  kind: "rest";
  day: number;
  focus: "Rest";
  mealFocus: "rest";
  note: string;
  stretchSlugs: string[];
};

export type ProgramDay = WorkoutDay | RestDay;

export type MealFocus = "core" | "legs" | "push" | "pull" | "full" | "rest";

export type Program = {
  slug: string;
  name: string;
  line: string;
  tagline: string;
  description: string;
  days: ProgramDay[];
  trainDays: number;
  restDays: number;
};

const TOTAL_DAYS = 30;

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

function prescribe(e: Exercise, day: number): PrescriptionExercise {
  const phase = day <= 10 ? 0 : day <= 20 ? 1 : 2;
  if (e.exerciseType === "duration") {
    const seconds = [30, 40, 45][phase];
    return { slug: e.slug, name: e.name, sets: phase === 2 ? 4 : 3, seconds };
  }
  if (e.exerciseType === "bodyweight_reps" || e.exerciseType === "assisted_bodyweight") {
    return { slug: e.slug, name: e.name, sets: phase === 2 ? 4 : 3, reps: [12, 15, 12][phase] };
  }
  return { slug: e.slug, name: e.name, sets: phase === 2 ? 4 : 3, reps: [10, 12, 10][phase] };
}

type Rotation = { label: string; muscles: string[]; mealFocus: MealFocus };

type ProgramSpec = {
  slug: string;
  name: string;
  line: string;
  tagline: string;
  description: string;
  pattern: ("W" | "R")[];
  rotation: Rotation[];
  seed: number;
  perDay: [number, number, number];
};

const REST_NOTES = [
  "Published maintenance window. Recovery is part of the schedule — walk, stretch, sleep.",
  "No service today. Muscle is built between sessions, not during them.",
  "Scheduled maintenance. Eat per the recovery menu and let the line cool down.",
  "Track stands permitted. Light movement only; the next departure is loaded.",
];

function buildProgram(spec: ProgramSpec): Program {
  const rand = mulberry32(spec.seed);
  const pools = new Map<string, Exercise[]>();
  for (const r of spec.rotation) {
    for (const m of r.muscles) {
      if (!pools.has(m)) pools.set(m, shuffle(poolByMuscle(m), rand));
    }
  }
  const stretches = shuffle(stretchPool(), rand);

  const days: ProgramDay[] = [];
  let prevWorkoutSlugs: string[] = [];
  let lastWorkoutSlugs: string[] = [];
  let rotationIndex = Math.floor(rand() * spec.rotation.length);

  for (let i = 0; i < TOTAL_DAYS; i++) {
    const day = i + 1;
    if (spec.pattern[i % spec.pattern.length] === "R") {
      days.push({
        kind: "rest",
        day,
        focus: "Rest",
        mealFocus: "rest",
        note: REST_NOTES[i % REST_NOTES.length],
        stretchSlugs: [stretches[i % stretches.length].slug, stretches[(i + 3) % stretches.length].slug],
      });
      continue;
    }
    const rot = spec.rotation[rotationIndex % spec.rotation.length];
    rotationIndex++;

    const phase = day <= 10 ? 0 : day <= 20 ? 1 : 2;
    const count = spec.perDay[phase];
    const picked: PrescriptionExercise[] = [];
    const usedToday = new Set<string>();
    const banned = new Set([...prevWorkoutSlugs, ...lastWorkoutSlugs]);
    const pool = shuffle(
      rot.muscles.flatMap((m) => pools.get(m) ?? []),
      mulberry32(spec.seed + day * 7919),
    );
    const escapeHatch = pool.length >= count * 3;
    for (const e of pool) {
      if (picked.length >= count) break;
      if (usedToday.has(e.slug)) continue;
      if (banned.has(e.slug) && escapeHatch) continue;
      usedToday.add(e.slug);
      picked.push(prescribe(e, day));
    }
    prevWorkoutSlugs = lastWorkoutSlugs;
    lastWorkoutSlugs = picked.map((x) => x.slug);

    days.push({
      kind: "workout",
      day,
      focus: rot.label,
      mealFocus: rot.mealFocus,
      exercises: picked,
    });
  }

  return {
    slug: spec.slug,
    name: spec.name,
    line: spec.line,
    tagline: spec.tagline,
    description: spec.description,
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
    tagline: "Twenty-two scheduled departures, eight maintenance windows.",
    description:
      "A midsection-focused 30-day line. Core carries every session, with hips and glutes called in as supporting stops.",
    pattern: ["W", "W", "R", "W", "W", "R", "W"],
    rotation: [
      { label: "Core", muscles: ["Core"], mealFocus: "core" },
      { label: "Core + Hips", muscles: ["Core", "Hips"], mealFocus: "core" },
      { label: "Core + Glutes", muscles: ["Core", "Glutes"], mealFocus: "core" },
    ],
    seed: 1101,
    perDay: [4, 5, 5],
  },
  {
    slug: "lower-line",
    name: "Lower Line",
    line: "Legs",
    tagline: "The heavy haul. Quads, glutes, hamstrings, calves.",
    description:
      "A leg-first 30-day line. Big lower-body muscle groups rotate with generous recovery, because this line loads heaviest.",
    pattern: ["W", "R", "W", "W", "R", "W", "W"],
    rotation: [
      { label: "Quads + Glutes", muscles: ["Quads", "Glutes"], mealFocus: "legs" },
      { label: "Hamstrings + Glutes", muscles: ["Hamstrings", "Glutes"], mealFocus: "legs" },
      { label: "Full Lower", muscles: ["Legs", "Quads", "Hamstrings", "Calves"], mealFocus: "legs" },
    ],
    seed: 2207,
    perDay: [4, 5, 6],
  },
  {
    slug: "press-line",
    name: "Press Line",
    line: "Chest",
    tagline: "Chest, shoulders, triceps — the pushing service.",
    description:
      "An upper-body push 30-day line. Chest leads every departure; shoulders and triceps ride along as the working blocks.",
    pattern: ["W", "W", "R", "W", "R", "W", "W"],
    rotation: [
      { label: "Chest + Triceps", muscles: ["Chest", "Triceps"], mealFocus: "push" },
      { label: "Shoulders", muscles: ["Shoulders", "Triceps"], mealFocus: "push" },
      { label: "Chest + Shoulders", muscles: ["Chest", "Shoulders"], mealFocus: "push" },
    ],
    seed: 3309,
    perDay: [4, 5, 5],
  },
  {
    slug: "the-network",
    name: "The Network",
    line: "Full body",
    tagline: "Every line, one map. The whole system, 30 days.",
    description:
      "The full-network 30-day pass. Push, pull, legs, and core rotate so nothing is missed and nothing is over-served.",
    pattern: ["W", "W", "R", "W", "W", "R", "W"],
    rotation: [
      { label: "Legs", muscles: ["Quads", "Glutes", "Hamstrings"], mealFocus: "legs" },
      { label: "Push", muscles: ["Chest", "Shoulders", "Triceps"], mealFocus: "push" },
      { label: "Pull", muscles: ["Back", "Lats", "Biceps", "Upper Back"], mealFocus: "pull" },
      { label: "Core", muscles: ["Core"], mealFocus: "core" },
    ],
    seed: 4423,
    perDay: [5, 6, 6],
  },
];

export const PROGRAMS: Program[] = SPECS.map(buildProgram);

export function getProgram(slug: string): Program | undefined {
  return PROGRAMS.find((p) => p.slug === slug);
}

export function programSummary() {
  return PROGRAMS.map((p) => ({
    slug: p.slug,
    name: p.name,
    line: p.line,
    tagline: p.tagline,
    description: p.description,
    trainDays: p.trainDays,
    restDays: p.restDays,
  }));
}

export function resolveDay(program: Program, dayIndex: number): ProgramDay {
  return program.days[Math.min(Math.max(dayIndex, 0), TOTAL_DAYS - 1)];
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
