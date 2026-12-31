import { describe, it, expect } from "vitest";
import { computeCurrentDayIndex, deriveCycleStatus, workoutAfterRest } from "@/lib/progress";
import { DAYS_PER_BLOCK } from "@/lib/programs";

describe("computeCurrentDayIndex", () => {
  it("starts at day index 0 with nothing completed", () => {
    expect(computeCurrentDayIndex([])).toBe(0);
  });

  it("advances only through consecutive completed days", () => {
    expect(computeCurrentDayIndex([0, 1, 2])).toBe(3);
    expect(computeCurrentDayIndex([0, 2])).toBe(1);
    expect(computeCurrentDayIndex([3, 4])).toBe(0);
  });

  it("caps at the last day index", () => {
    expect(computeCurrentDayIndex(Array.from({ length: DAYS_PER_BLOCK }, (_, i) => i))).toBe(
      DAYS_PER_BLOCK - 1,
    );
    expect(computeCurrentDayIndex(Array.from({ length: 40 }, (_, i) => i))).toBe(DAYS_PER_BLOCK - 1);
  });
});

describe("deriveCycleStatus", () => {
  it("is active below a full block and complete at the final day", () => {
    expect(deriveCycleStatus(0)).toBe("active");
    expect(deriveCycleStatus(DAYS_PER_BLOCK - 1)).toBe("active");
    expect(deriveCycleStatus(DAYS_PER_BLOCK)).toBe("complete");
    expect(deriveCycleStatus(DAYS_PER_BLOCK + 5)).toBe("complete");
  });
});

describe("workoutAfterRest", () => {
  const days = (["workout", "rest", "workout", "rest", "rest", "workout", "rest"] as const).map((kind) => ({ kind }));

  it("opens the next workout on a rest day", () => {
    expect(workoutAfterRest(days, 1)).toBe(2);
  });

  it("looks past several rest days in a row", () => {
    expect(workoutAfterRest(days, 3)).toBe(5);
  });

  it("opens nothing extra on a workout day, or when no workout is left", () => {
    expect(workoutAfterRest(days, 0)).toBeNull();
    expect(workoutAfterRest(days, 6)).toBeNull();
  });
});
