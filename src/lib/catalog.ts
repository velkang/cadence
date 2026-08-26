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

export type EquipmentTier = "none" | "home";

export const EQUIPMENT_TIERS: EquipmentTier[] = ["none", "home"];

export const TIER_RANK: Record<EquipmentTier, number> = { none: 0, home: 1 };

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

export function equipmentForTier(tier: EquipmentTier): Set<string> {
  return tier === "none" ? BODYWEIGHT_ONLY : HOME_EQUIPMENT;
}

export function tierAllows(tier: EquipmentTier, equipment: string): boolean {
  return equipmentForTier(tier).has(equipment);
}

export function isEquipmentTier(value: unknown): value is EquipmentTier {
  return value === "none" || value === "home";
}

export function poolByMuscle(muscle: string, tier: EquipmentTier): Exercise[] {
  const allowed = equipmentForTier(tier);
  return searchExercises(muscle).filter(
    (e) => e.primaryMuscle === muscle && !e.isStretch && allowed.has(e.equipment),
  );
}

export function stretchPool(): Exercise[] {
  return exercises.filter((e) => e.isStretch);
}

export function hasSlug(slug: string): boolean {
  return exercises.some((e) => e.slug === slug);
}
