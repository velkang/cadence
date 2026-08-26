import { describe, it, expect } from "vitest";
import { pickMeals, MEALS } from "@/lib/meals";
import type { MealFocus } from "@/lib/programs";

describe("meals", () => {
  const focuses: MealFocus[] = ["core", "legs", "push", "pull", "full", "rest"];

  it("always returns all four slots with valid meals", () => {
    for (const focus of focuses) {
      for (const day of [1, 7, 14, 21, 30]) {
        const slots = pickMeals(focus, day);
        expect(Object.keys(slots).sort()).toEqual(["breakfast", "dinner", "lunch", "recovery"]);
        for (const meal of Object.values(slots)) {
          expect(meal.name.length).toBeGreaterThan(0);
          expect(meal.protein).toBeGreaterThan(0);
          expect(meal.carbs).toBeGreaterThan(0);
          expect(meal.fat).toBeGreaterThan(0);
          expect(meal.why.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("selection is deterministic for a given day and focus", () => {
    const a = pickMeals("legs", 13);
    const b = pickMeals("legs", 13);
    expect(a).toEqual(b);
  });

  it("varies across days", () => {
    const seen = new Set<string>();
    for (let day = 1; day <= 30; day++) {
      seen.add(pickMeals("full", day).dinner.id);
    }
    expect(seen.size).toBeGreaterThanOrEqual(2);
  });

  it("every meal database entry is well-formed", () => {
    expect(MEALS.length).toBeGreaterThanOrEqual(20);
    for (const m of MEALS) {
      expect(["breakfast", "lunch", "dinner", "recovery"]).toContain(m.slot);
      expect(m.focuses.length).toBeGreaterThan(0);
    }
  });
});
