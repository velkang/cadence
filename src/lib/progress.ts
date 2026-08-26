export function computeCurrentDayIndex(completedDayIndexes: number[]): number {
  const done = new Set(completedDayIndexes);
  let i = 0;
  while (i < 29 && done.has(i)) i++;
  return i;
}

export function deriveCycleStatus(completedCount: number): "active" | "complete" {
  return completedCount >= 30 ? "complete" : "active";
}
