import {
  exercises,
  getExercise,
  searchExercises,
  type Exercise,
} from "@bryllim/workout-guide";

export type { Exercise };

export { exercises, getExercise, searchExercises };

export const CATALOG_VERSION = "1.0.0";

export function assetUrl(slug: string, frame: 1 | 2 | 3): string {
  return `https://cdn.jsdelivr.net/npm/@bryllim/workout-guide@${CATALOG_VERSION}/assets/${encodeURIComponent(
    slug,
  )}/frame-${frame}.png`;
}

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

export function poolByMuscle(muscle: string): Exercise[] {
  return searchExercises(muscle).filter(
    (e) => e.primaryMuscle === muscle && !e.isStretch && HOME_EQUIPMENT.has(e.equipment),
  );
}

export function stretchPool(): Exercise[] {
  return exercises.filter((e) => e.isStretch);
}

export function hasSlug(slug: string): boolean {
  return exercises.some((e) => e.slug === slug);
}
