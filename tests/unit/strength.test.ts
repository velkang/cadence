import { describe, expect, it } from "vitest";
import { strengthHistory } from "@/lib/strength";
import { strengthChange } from "@/lib/strength-change";
import type { SetLog } from "@/lib/set-logs";

const workout = (date: string, slug: string, ...sets: [kg: number | undefined, reps?: number][]) => ({
  completedAt: new Date(date),
  results: [{ slug, sets: sets.map(([weightKg, reps], i): SetLog => ({ setNumber: i + 1, weightKg, reps })) }],
});

describe("strengthHistory", () => {
  it("keeps the best set of each workout, oldest first", () => {
    const [press] = strengthHistory([
      workout("2026-12-20", "dumbbell-floor-press", [6.5, 10], [6.5, 8]),
      workout("2026-12-27", "dumbbell-floor-press", [7.5, 9], [7.5, 12]),
    ]);
    expect(press.name).toMatch(/floor press/i);
    expect(press.points.map(({ kg, reps }) => [kg, reps])).toEqual([[6.5, 10], [7.5, 12]]);
  });

  it("puts the most recently trained exercise first", () => {
    const history = strengthHistory([
      workout("2026-12-20", "bicep-curl", [5, 12]),
      workout("2026-12-22", "goblet-squat", [10, 12]),
    ]);
    expect(history.map((h) => h.slug)).toEqual(["goblet-squat", "bicep-curl"]);
  });

  it("compares only weighted sets once a weight was used, and reps otherwise", () => {
    const [squat] = strengthHistory([
      workout("2026-12-20", "goblet-squat", [undefined, 30]),
      workout("2026-12-22", "goblet-squat", [10, 12]),
    ]);
    expect(squat.points).toHaveLength(1);
    const [pushUp] = strengthHistory([workout("2026-12-20", "push-up", [undefined, 8], [undefined, 11])]);
    expect(pushUp.points[0]).toMatchObject({ kg: null, reps: 11 });
  });

  it("leaves out unlogged exercises and mistyped weights", () => {
    expect(
      strengthHistory([workout("2026-12-20", "plank"), workout("2026-12-21", "dumbbell-floor-press", [75, 12])]),
    ).toEqual([]);
  });
});

describe("strengthChange", () => {
  const points = (...sets: [number, number][]) =>
    strengthHistory(sets.map(([kg, reps], i) => workout(`2026-12-${10 + i}`, "dumbbell-floor-press", [kg, reps])))[0].points;

  it("counts extra reps at the same weight as progress", () => {
    const change = strengthChange(points([7.5, 8], [7.5, 12]));
    expect(change).toEqual({ percent: 11, newBest: true });
  });

  it("only calls the latest workout a best when it beats all the others", () => {
    expect(strengthChange(points([5, 10], [9, 10], [7.5, 10]))).toEqual({ percent: 50, newBest: false });
  });

  it("has nothing to compare after one workout", () => {
    expect(strengthChange(points([5, 10]))).toBeNull();
  });
});
