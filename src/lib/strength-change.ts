// Used in the browser: keep the exercise catalog out of this file

/** The best set of one workout. `kg` is null when only reps were logged. */
export type StrengthPoint = { date: string; kg: number | null; reps: number | null; score: number };
export type StrengthHistory = { slug: string; name: string; points: StrengthPoint[] };

/** How the latest workout compares with the first, and whether it beat every earlier one. */
export function strengthChange(points: readonly StrengthPoint[]): { percent: number; newBest: boolean } | null {
  if (points.length < 2) return null;
  const latest = points[points.length - 1].score;
  return {
    percent: Math.round((latest / points[0].score - 1) * 100),
    newBest: points.slice(0, -1).every((p) => latest > p.score),
  };
}
