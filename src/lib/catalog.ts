import {
  exercises,
  getExercise as getPackageExercise,
  searchExercises,
  type Exercise as PackageExercise,
} from "@bryllim/workout-guide";
import type { EquipmentTier } from "./equipment";

export type Exercise = Omit<PackageExercise, "frames" | "attribution">;

export type { EquipmentTier };

export { exercises, searchExercises };

/**
 * Exercises the package doesn't have. They are kept out of `exercises` because
 * generated programs draw from it: adding one there would reshuffle blocks in progress.
 */
const CUSTOM_EXERCISES: readonly Exercise[] = [
  {
    id: "exercise-dumbbell-floor-press",
    slug: "dumbbell-floor-press",
    name: "Dumbbell Floor Press",
    exerciseType: "weight_reps",
    equipment: "Dumbbell",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Triceps", "Shoulders"],
    isStretch: false,
  },
];

export const allExercises: readonly Exercise[] = [...exercises, ...CUSTOM_EXERCISES];

export function getExercise(slug: string): Exercise | undefined {
  return getPackageExercise(slug) ?? CUSTOM_EXERCISES.find((e) => e.slug === slug);
}

/** Only package exercises have picture sequences. */
export function hasIllustration(slug: string): boolean {
  return !CUSTOM_EXERCISES.some((e) => e.slug === slug);
}

export const CATALOG_VERSION = "1.0.0";

export function assetUrl(slug: string, frame: 1 | 2 | 3): string {
  return `https://cdn.jsdelivr.net/npm/@bryllim/workout-guide@${CATALOG_VERSION}/assets/${encodeURIComponent(
    slug,
  )}/frame-${frame}.png`;
}

const BODYWEIGHT_ONLY = new Set(["Bodyweight"]);

export const HOME_EQUIPMENT = new Set([
  "Bodyweight",
  "Dumbbell",
  "Resistance Band",
  "Pull-up Bar",
  "Bench",
  "Chair",
  "Towel",
  "Wall",
  "Box",
  "Kettlebell",
  "Plate",
  "Doorway",
]);

const DUMBBELLS_ONLY = new Set(["Bodyweight", "Dumbbell"]);

/**
 * The catalog tags these as "Bodyweight" or "Dumbbell", but they need a bar,
 * bench, raised surface, anchor or plate, so only a home gym can offer them.
 */
const NEEDS_HOME_GYM = new Set([
  "pull-up",
  "weighted-pull-up",
  "chin-up",
  "weighted-chin-up",
  "neutral-grip-pull-up",
  "inverted-row",
  "hanging-leg-raise",
  "dip",
  "chest-dip",
  "weighted-dip",
  "bench-dip",
  "ab-wheel",
  "dragon-flag",
  "copenhagen-plank",
  "back-extension",
  "glute-focused-back-extension",
  "nordic-hamstring-curl",
  "weighted-push-up",
  "incline-push-up",
  "decline-push-up",
  "feet-elevated-pike-push-up",
  "handstand-push-up", // needs a wall, and is too hard to be a default
  "dumbbell-bench-press",
  "incline-dumbbell-press",
  "decline-dumbbell-press",
  "dumbbell-fly",
  "seated-dumbbell-press",
  "incline-dumbbell-curl",
  "spider-curl",
  "dumbbell-hip-thrust",
  "step-up",
  "bulgarian-split-squat",
  "assisted-pistol-squat",
  "front-foot-elevated-split-squat",
  "deficit-reverse-lunge",
]);

const TIER_EQUIPMENT: Record<EquipmentTier, Set<string>> = {
  none: BODYWEIGHT_ONLY,
  dumbbells: DUMBBELLS_ONLY,
  home: HOME_EQUIPMENT,
};

export function equipmentForTier(tier: EquipmentTier): Set<string> {
  return TIER_EQUIPMENT[tier];
}

export function isAvailableAt(tier: EquipmentTier, exercise: Exercise): boolean {
  if (tier !== "home" && NEEDS_HOME_GYM.has(exercise.slug)) return false;
  return equipmentForTier(tier).has(exercise.equipment);
}

export function poolByMuscle(muscle: string, tier: EquipmentTier): Exercise[] {
  return searchExercises(muscle).filter(
    (e) => e.primaryMuscle === muscle && !e.isStretch && isAvailableAt(tier, e),
  );
}

export function stretchPool(): Exercise[] {
  return exercises.filter((e) => e.isStretch);
}

export function hasSlug(slug: string): boolean {
  return getExercise(slug) !== undefined;
}
