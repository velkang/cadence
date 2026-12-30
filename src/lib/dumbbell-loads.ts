import type { SetLog } from "./set-logs";

type Start = { kg: number; pair: boolean };
export type DumbbellLoad = Start & { source: "suggested" | "last" };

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

/** Anything heavier than this many times the starting weight is almost certainly a typing slip. */
const PLAUSIBLE_MULTIPLE = 8;

/** What to lift: the weight used last time, or a starting point. */
export function dumbbellLoad(slug: string, lastKg?: number): DumbbellLoad | undefined {
  const start = STARTING_LOADS[slug];
  if (!start) return undefined;
  const useLast = lastKg !== undefined && lastKg <= start.kg * PLAUSIBLE_MULTIPLE;
  return useLast ? { ...start, kg: lastKg, source: "last" } : { ...start, source: "suggested" };
}

type LoggedWorkout = { results: readonly { slug: string; sets?: readonly SetLog[] }[] };

/** The heaviest set of each exercise in its most recent weighed workout. Workouts come newest first. */
export function latestWeights(newestFirst: readonly LoggedWorkout[]): Record<string, number> {
  return newestFirst.flatMap((log) => log.results).reduce<Record<string, number>>((found, { slug, sets = [] }) => {
    const kg = Math.max(0, ...sets.map((set) => set.weightKg ?? 0));
    return kg > 0 && found[slug] === undefined ? { ...found, [slug]: kg } : found;
  }, {});
}
