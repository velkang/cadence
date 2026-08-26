import { describe, it, expect } from "vitest";
import { computeCurrentDayIndex, deriveCycleStatus } from "@/lib/progress";

describe("computeCurrentDayIndex", () => {
  it("starts at day index 0 with nothing completed", () => {
    expect(computeCurrentDayIndex([])).toBe(0);
  });

  it("advances only through consecutive completed days", () => {
    expect(computeCurrentDayIndex([0])).toBe(1);
    expect(computeCurrentDayIndex([0, 1, 2])).toBe(3);
    expect(computeCurrentDayIndex([0, 2])).toBe(1);
    expect(computeCurrentDayIndex([1, 2, 3])).toBe(0);
    expect(computeCurrentDayIndex([0, 1, 2, 5, 6])).toBe(3);
  });

  it("caps at the last day index", () => {
    const all = Array.from({ length: 40 }, (_, i) => i);
    expect(computeCurrentDayIndex(all)).toBe(29);
    expect(computeCurrentDayIndex(Array.from({ length: 29 }, (_, i) => i))).toBe(29);
  });
});

describe("deriveCycleStatus", () => {
  it("is active below 30 completions and complete at 30", () => {
    expect(deriveCycleStatus(0)).toBe("active");
    expect(deriveCycleStatus(29)).toBe("active");
    expect(deriveCycleStatus(30)).toBe("complete");
    expect(deriveCycleStatus(31)).toBe("complete");
  });
});
