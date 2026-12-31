import { DAYS_PER_BLOCK, type ProgramDay } from "./programs";

export function computeCurrentDayIndex(completedDayIndexes: number[]): number {
  const done = new Set(completedDayIndexes);
  let i = 0;
  while (i < DAYS_PER_BLOCK - 1 && done.has(i)) i++;
  return i;
}

/** On a rest day, the next workout is open too. Null on workout days, or when none is left in the block. */
export function workoutAfterRest(
  days: readonly Pick<ProgramDay, "kind">[],
  currentIndex: number,
): number | null {
  if (days[currentIndex]?.kind !== "rest") return null;
  const next = days.findIndex((day, i) => i > currentIndex && day.kind === "workout");
  return next === -1 ? null : next;
}

export function deriveCycleStatus(completedCount: number): "active" | "complete" {
  return completedCount >= DAYS_PER_BLOCK ? "complete" : "active";
}
