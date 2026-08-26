import { DAYS_PER_BLOCK } from "./programs";

export function computeCurrentDayIndex(completedDayIndexes: number[]): number {
  const done = new Set(completedDayIndexes);
  let i = 0;
  while (i < DAYS_PER_BLOCK - 1 && done.has(i)) i++;
  return i;
}

export function deriveCycleStatus(completedCount: number): "active" | "complete" {
  return completedCount >= DAYS_PER_BLOCK ? "complete" : "active";
}
