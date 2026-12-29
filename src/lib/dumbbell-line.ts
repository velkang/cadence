import { getExercise } from "./catalog";
import type { MealFocus, PrescriptionExercise } from "./programs";

type WeeklyWave = readonly [number, number, number, number];

/** A slot with named exercises: it moves to its next pick every block or every week. */
export type FixedSlot = {
  picks: readonly string[];
  changes: "block" | "week";
  sets: WeeklyWave;
  /** Reps, or seconds for timed holds. */
  target: WeeklyWave;
  restSeconds: number;
};

// Week 4 is a deload
const MAIN_SETS: WeeklyWave = [3, 3, 4, 2];
const SUPPORT_SETS: WeeklyWave = [3, 3, 3, 2];
const ACCESSORY_SETS: WeeklyWave = [2, 2, 2, 1];

// Legs outgrow light dumbbells first, so they work at higher reps
const LEG_REPS: WeeklyWave = [12, 15, 15, 12];
const UPPER_REPS: WeeklyWave = [10, 12, 12, 10];
const ACCESSORY_REPS: WeeklyWave = [12, 15, 15, 12];
const HOLD_SECONDS: WeeklyWave = [30, 40, 45, 30];

const legs = (sets: WeeklyWave, ...picks: string[]): FixedSlot => ({
  picks, changes: "block", sets, target: LEG_REPS, restSeconds: 120,
});
const press = (sets: WeeklyWave, ...picks: string[]): FixedSlot => ({
  picks, changes: "block", sets, target: UPPER_REPS, restSeconds: 120,
});
const row = (...picks: string[]): FixedSlot => ({
  picks, changes: "block", sets: MAIN_SETS, target: UPPER_REPS, restSeconds: 90,
});
const accessory = (...picks: string[]): FixedSlot => ({
  picks, changes: "week", sets: ACCESSORY_SETS, target: ACCESSORY_REPS, restSeconds: 60,
});
const hold = (...picks: string[]): FixedSlot => ({ ...accessory(...picks), target: HOLD_SECONDS });

/** Reps for these count each arm or leg separately. */
const ONE_SIDED = new Set([
  "one-arm-dumbbell-row",
  "split-squat",
  "reverse-lunge",
  "single-leg-romanian-deadlift",
  "single-leg-calf-raise",
  "concentration-curl",
]);

type FixedStop = { label: string; mealFocus: MealFocus; fixed: readonly FixedSlot[] };

export const DUMBBELL_LINE_ROTATION: FixedStop[] = [
  {
    label: "Full Body A",
    mealFocus: "full",
    fixed: [
      legs(MAIN_SETS, "goblet-squat", "dumbbell-sumo-squat"),
      press(MAIN_SETS, "dumbbell-floor-press"),
      row("one-arm-dumbbell-row", "dumbbell-bent-over-row"),
      legs(SUPPORT_SETS, "dumbbell-romanian-deadlift", "dumbbell-sumo-deadlift"),
      accessory("lateral-raise", "rear-delt-fly", "front-raise"),
      accessory("bicep-curl", "hammer-curl", "concentration-curl"),
      hold("plank", "bear-plank"),
    ],
  },
  {
    label: "Full Body B",
    mealFocus: "full",
    fixed: [
      legs(MAIN_SETS, "split-squat", "reverse-lunge"),
      press(SUPPORT_SETS, "standing-dumbbell-press", "arnold-press"),
      row("dumbbell-bent-over-row", "one-arm-dumbbell-row"),
      legs(SUPPORT_SETS, "single-leg-romanian-deadlift", "dumbbell-glute-bridge"),
      press(SUPPORT_SETS, "push-up", "wide-push-up"),
      accessory("dumbbell-overhead-tricep-extension", "tricep-kickback", "dumbbell-skull-crusher"),
      accessory("dead-bug", "bicycle-crunch", "reverse-crunch"),
    ],
  },
  {
    label: "Full Body C",
    mealFocus: "full",
    fixed: [
      legs(MAIN_SETS, "dumbbell-sumo-squat", "goblet-squat"),
      press(MAIN_SETS, "dumbbell-floor-press"),
      row("one-arm-dumbbell-row", "dumbbell-bent-over-row"),
      legs(SUPPORT_SETS, "dumbbell-glute-bridge", "dumbbell-romanian-deadlift"),
      accessory("rear-delt-fly", "lateral-raise", "bent-over-rear-delt-raise"),
      accessory("calf-raise", "single-leg-calf-raise"),
      accessory("weighted-russian-twist", "heel-tap", "toe-touch"),
    ],
  },
];

export function prescribeFixed(
  slot: FixedSlot,
  week: 1 | 2 | 3 | 4,
  blockIndex: number,
): PrescriptionExercise {
  const turn = blockIndex - 1 + (slot.changes === "week" ? week - 1 : 0);
  const exercise = getExercise(slot.picks[turn % slot.picks.length]);
  if (!exercise) throw new Error(`Dumbbell Line names an unknown exercise: ${slot.picks}`);
  const target = slot.target[week - 1];
  return {
    slug: exercise.slug,
    name: exercise.name,
    sets: slot.sets[week - 1],
    ...(exercise.exerciseType === "duration" ? { seconds: target } : { reps: target }),
    restSeconds: slot.restSeconds,
    ...(ONE_SIDED.has(exercise.slug) ? { perSide: true } : {}),
  };
}
