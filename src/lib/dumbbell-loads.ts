import type { SetLog } from "./set-logs";

type Start = { kg: number; pair: boolean };
export type DumbbellLoad = Start &
  (
    | { source: "suggested" | "last" | "deload" | "top" }
    /** Every rep was done at `fromKg` last time */
    | { source: "heavier"; fromKg: number }
  );

/** How an exercise went in its most recent weighed workout. */
export type LastLift = {
  kg: number;
  /** Every planned set was done at `kg` */
  everySet: boolean;
  /** Fewest reps in any set at `kg`; missing for timed exercises */
  minReps?: number;
  repsPlanned?: number;
};

type Today = { reps?: number; deload?: boolean };

/** The easy last week of every block. */
export const DELOAD_WEEK = 4;

/** Kilograms in each hand. */
const each = (kg: number): Start => ({ kg, pair: true });
/** One dumbbell, held in one or both hands. */
const single = (kg: number): Start => ({ kg, pair: false });

/**
 * Cautious starting weights for a beginner, estimated rather than measured.
 * Each can be built as a matching pair from a 20 kg set: four plates each of 0.5, 1.25 and
 * 2.5 kg, with bars and collars of about 1.5 kg, make 2.5, 4, 5, 6.5, 7.5, 9 or 10 kg a dumbbell.
 */
const STARTING_LOADS: Readonly<Record<string, Start>> = {
  "goblet-squat": single(10),
  "heel-elevated-goblet-squat": single(10),
  "dumbbell-sumo-squat": single(10),
  "dumbbell-glute-bridge": single(10),
  "dumbbell-hip-thrust": single(10),
  "dumbbell-sumo-deadlift": each(10),
  "dumbbell-romanian-deadlift": each(10),
  "farmer-carry": each(10),
  "dumbbell-shrug": each(10),
  "single-leg-romanian-deadlift": each(5),
  "split-squat": each(5),
  "front-foot-elevated-split-squat": each(5),
  "bulgarian-split-squat": each(5),
  "reverse-lunge": each(5),
  "deficit-reverse-lunge": each(5),
  "walking-lunge": each(5),
  "dumbbell-lateral-lunge": each(5),
  "dumbbell-curtsy-lunge": each(5),
  "step-up": each(5),
  "dumbbell-floor-press": each(7.5),
  "dumbbell-bench-press": each(7.5),
  "decline-dumbbell-press": each(7.5),
  "incline-dumbbell-press": each(6.5),
  "dumbbell-fly": each(4),
  "standing-dumbbell-press": each(5),
  "seated-dumbbell-press": each(5),
  "arnold-press": each(5),
  "one-arm-dumbbell-row": single(7.5),
  "dumbbell-bent-over-row": each(7.5),
  "lateral-raise": each(2.5),
  "front-raise": each(2.5),
  "rear-delt-fly": each(2.5),
  "bent-over-rear-delt-raise": each(2.5),
  "bicep-curl": each(5),
  "hammer-curl": each(5),
  "incline-dumbbell-curl": each(4),
  "spider-curl": each(4),
  "concentration-curl": single(5),
  "dumbbell-skull-crusher": each(4),
  "single-dumbbell-skullcrusher": single(5),
  "dumbbell-overhead-tricep-extension": single(5),
  "single-arm-dumbbell-tricep-extension": single(2.5),
  "tricep-kickback": each(2.5),
  "wrist-extension": each(2.5),
  "weighted-russian-twist": single(4),
  "dumbbell-side-bend": single(7.5),
};

const PLAUSIBLE_MULTIPLE = 8;

/** Weights a 20 kg set can make, as a matching pair. */
const PAIR_STEPS = [2.5, 4, 5, 6.5, 7.5, 9, 10];
/** One dumbbell alone can borrow plates from the other. */
const SINGLE_STEPS = [...PAIR_STEPS, 12.5, 15, 17.5];

/** False for weights that are almost certainly a typing slip, like 75 for 7.5. */
export function isPlausibleLoad(slug: string, kg: number): boolean {
  const start = STARTING_LOADS[slug];
  return !start || kg <= start.kg * PLAUSIBLE_MULTIPLE;
}

/** Every rep of every set, judged by the harder of last time's target and today's. */
function gotEveryRep(last: LastLift, today: Today): boolean {
  const target = Math.max(last.repsPlanned ?? 0, today.reps ?? 0);
  return last.everySet && (last.minReps ?? 0) >= target;
}

/** What to lift: a starting point, the weight used last time, or one step up once it was earned. */
export function dumbbellLoad(slug: string, last?: LastLift, today: Today = {}): DumbbellLoad | undefined {
  const start = STARTING_LOADS[slug];
  if (!start) return undefined;
  if (!last || !isPlausibleLoad(slug, last.kg)) return { ...start, source: "suggested" };
  const { kg } = last;
  if (today.deload) return { ...start, kg, source: "deload" };
  if (!gotEveryRep(last, today)) return { ...start, kg, source: "last" };
  const next = (start.pair ? PAIR_STEPS : SINGLE_STEPS).find((step) => step > kg);
  return next === undefined
    ? { ...start, kg, source: "top" }
    : { ...start, kg: next, source: "heavier", fromKg: kg };
}

type LoggedLift = { slug: string; setsPlanned?: number; repsPlanned?: number; sets?: readonly SetLog[] };
type LoggedWorkout = { results: readonly LoggedLift[]; deload?: boolean };

function toLastLift({ slug, setsPlanned, repsPlanned, sets = [] }: LoggedLift): LastLift | null {
  const real = sets.filter((set) => isPlausibleLoad(slug, set.weightKg ?? 0));
  const kg = Math.max(0, ...real.map((set) => set.weightKg ?? 0));
  if (kg === 0) return null;
  const atWeight = real.filter((set) => set.weightKg === kg);
  const reps = atWeight.flatMap((set) => set.reps ?? []);
  const setsCounted = repsPlanned === undefined ? atWeight.length : reps.length;
  return {
    kg,
    everySet: setsCounted >= (setsPlanned ?? sets.length),
    ...(reps.length > 0 && { minReps: Math.min(...reps) }),
    ...(repsPlanned !== undefined && { repsPlanned }),
  };
}

/**
 * How each exercise went in its most recent weighed workout. Workouts come newest first.
 * Deload workouts are easy on purpose, so they only count when there is nothing else.
 */
export function latestLifts(newestFirst: readonly LoggedWorkout[]): Record<string, LastLift> {
  const byRelevance = [...newestFirst.filter((log) => !log.deload), ...newestFirst.filter((log) => log.deload)];
  return byRelevance
    .flatMap((log) => log.results)
    .reduce<Record<string, LastLift>>((found, result) => {
      const lift = found[result.slug] ? null : toLastLift(result);
      return lift ? { ...found, [result.slug]: lift } : found;
    }, {});
}
