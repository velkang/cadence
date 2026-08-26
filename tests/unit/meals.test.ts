import { describe, it, expect } from "vitest";
import { pickMeals, mealPool, mealKcal, plateGuide, MEALS, MEAL_SLOTS } from "@/lib/meals";
import type { MealFocus } from "@/lib/programs";

const FOCUSES: MealFocus[] = ["core", "legs", "push", "pull", "full", "rest"];

function month(focus: MealFocus, salt = 0) {
  return Array.from({ length: 28 }, (_, i) => pickMeals(focus, i + 1, salt));
}

describe("menu shape", () => {
  it("always returns all four slots with valid meals from the right pool", () => {
    for (const focus of FOCUSES) {
      for (const day of [1, 7, 14, 21, 28]) {
        const slots = pickMeals(focus, day);
        expect(Object.keys(slots).sort()).toEqual([
          "breakfast",
          "dinner",
          "lunch",
          "recovery",
        ]);
        for (const slot of MEAL_SLOTS) {
          const pool = mealPool(slot, focus);
          expect(pool.map((m) => m.id)).toContain(slots[slot].id);
        }
      }
    }
  });

  it("selection is deterministic for a given focus, day, and salt", () => {
    expect(pickMeals("legs", 13)).toEqual(pickMeals("legs", 13));
    expect(pickMeals("legs", 13, 2)).toEqual(pickMeals("legs", 13, 2));
  });

  it("the re-roll salt changes at least one slot across a month", () => {
    const plain = month("full");
    const rolled = month("full", 3);
    let diffs = 0;
    for (let d = 0; d < 28; d++) {
      for (const slot of MEAL_SLOTS) {
        if (plain[d][slot].id !== rolled[d][slot].id) diffs++;
      }
    }
    expect(diffs).toBeGreaterThan(0);
  });

  it("every meal database entry is well-formed and enriched", () => {
    expect(MEALS.length).toBeGreaterThanOrEqual(20);
    for (const m of MEALS) {
      expect(["breakfast", "lunch", "dinner", "recovery"]).toContain(m.slot);
      expect(m.focuses.length).toBeGreaterThan(0);
      expect(m.veg).toBeTypeOf("boolean");
      expect(m.minutes).toBeGreaterThan(0);
      expect(mealKcal(m)).toBeGreaterThan(0);
    }
  });

  it("derives kcal from macros", () => {
    const oats = MEALS.find((m) => m.id === "b-oats")!;
    expect(mealKcal(oats)).toBe(oats.protein * 4 + oats.carbs * 4 + oats.fat * 9);
  });
});

describe("repeat constraints", () => {
  it("never serves the same meal two days running in any slot with more than one option", () => {
    for (const focus of FOCUSES) {
      const days = month(focus);
      for (const slot of MEAL_SLOTS) {
        if (mealPool(slot, focus).length < 2) continue;
        for (let d = 1; d < days.length; d++) {
          expect.soft(days[d][slot].id).not.toBe(days[d - 1][slot].id);
        }
      }
    }
  });

  it("respects an adaptive no-repeat window: pool of N avoids N-1 days back", () => {
    for (const focus of FOCUSES) {
      const days = month(focus);
      for (const slot of MEAL_SLOTS) {
        const depth = mealPool(slot, focus).length;
        if (depth < 3) continue;
        const window = Math.max(1, Math.min(5, depth - 1));
        for (let d = window; d < days.length; d++) {
          const recent = Array.from({ length: window }, (_, k) => days[d - 1 - k][slot].id);
          expect.soft(recent).not.toContain(days[d][slot].id);
        }
      }
    }
  });

  it("keeps the menu varied across a month wherever depth allows", () => {
    for (const focus of FOCUSES) {
      const days = month(focus);
      for (const slot of MEAL_SLOTS) {
        const unique = new Set(days.map((d) => d[slot].id));
        const depth = mealPool(slot, focus).length;
        if (depth >= 3) expect(unique.size).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe("plate guide", () => {
  it("scales portions from bodyweight in rounded bands", () => {
    const g = plateGuide(80, "legs");
    expect(g.proteinGrams).toEqual([130, 160]);
    expect(g.carbsGrams).toEqual([320, 400]);
  });

  it("eases carbs on rest days without ever touching goal framing inputs", () => {
    expect(plateGuide(70, "rest").carbsPerKg[1]).toBeLessThan(
      plateGuide(70, "legs").carbsPerKg[1],
    );
  });

  it("stays useful without a weight entry", () => {
    const g = plateGuide(null, "push");
    expect(g.proteinGrams).toBeNull();
    expect(g.carbsGrams).toBeNull();
    expect(g.proteinPerKg).toEqual([1.6, 2.0]);
  });
});
