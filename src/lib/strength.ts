import { getExercise } from "./catalog";
import { isPlausibleLoad } from "./dumbbell-loads";
import type { SetLog } from "./set-logs";
import type { StrengthHistory, StrengthPoint } from "./strength-change";

type Workout = {
  completedAt: Date | string;
  results: readonly { slug: string; sets?: readonly SetLog[] }[];
};

/** One number for weight and reps together (Epley's estimate), so extra reps count as progress. */
function score(kg: number | null, reps: number | null): number {
  return kg === null ? (reps ?? 0) : kg * (1 + (reps ?? 0) / 30);
}

function toPoints(slug: string, date: string, sets: readonly SetLog[]): StrengthPoint[] {
  return sets
    .filter(({ weightKg }) => weightKg == null || isPlausibleLoad(slug, weightKg))
    .map(({ weightKg, reps }) => {
      const kg = weightKg ? weightKg : null;
      return { date, kg, reps: reps ?? null, score: score(kg, reps ?? null) };
    })
    .filter((point) => point.score > 0);
}

/** One point per workout. Once a weight was used, sets without one no longer compare. */
function bestPerWorkout(workouts: readonly StrengthPoint[][]): StrengthPoint[] {
  const weighted = workouts.some((points) => points.some((p) => p.kg !== null));
  return workouts
    .map((points) => points.filter((p) => !weighted || p.kg !== null))
    .filter((points) => points.length > 0)
    .map((points) => points.reduce((best, p) => (p.score > best.score ? p : best)));
}

/** Logged strength per exercise, most recently trained first. Workouts come oldest first. */
export function strengthHistory(oldestFirst: readonly Workout[]): StrengthHistory[] {
  const bySlug = new Map<string, StrengthPoint[][]>();
  for (const { completedAt, results } of oldestFirst) {
    const date = new Date(completedAt).toISOString();
    for (const { slug, sets = [] } of results) {
      bySlug.set(slug, [...(bySlug.get(slug) ?? []), toPoints(slug, date, sets)]);
    }
  }
  return [...bySlug]
    .map(([slug, workouts]) => ({
      slug,
      name: getExercise(slug)?.name ?? slug,
      points: bestPerWorkout(workouts),
    }))
    .filter(({ points }) => points.length > 0)
    .sort((a, b) => b.points[b.points.length - 1].date.localeCompare(a.points[a.points.length - 1].date));
}
