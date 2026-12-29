import { describe, it, expect } from "vitest";
import {
  pickMeals, mealPool, mealKcal, plateGuide, matchesFilter, proteinTopUps, shoppingList, swapMeal, swapSlots,
  MEALS, MEAL_SLOTS, type MealFilter,
} from "@/lib/meals";
import { FOODS, macrosOf, type Food } from "@/lib/foods";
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
      expect(m.portions.length).toBeGreaterThan(0);
      expect(m.steps.length).toBeGreaterThan(0);
      expect(m.veg).toBeTypeOf("boolean");
      expect(m.minutes).toBeGreaterThan(0);
      expect(mealKcal(m)).toBeGreaterThan(0);
    }
  });

  it("derives kcal from macros", () => {
    const sample = MEALS[0];
    expect(mealKcal(sample)).toBe(sample.protein * 4 + sample.carbs * 4 + sample.fat * 9);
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

describe("food values", () => {
  it("adds up macros from the portions", () => {
    expect(macrosOf([{ food: "egg", grams: 100, measure: "2 eggs" }, { food: "bread", grams: 100, measure: "" }]))
      .toEqual({ protein: 22, carbs: 51, fat: 14 });
  });

  it("never claims more nutrients than the food weighs", () => {
    for (const f of Object.values(FOODS) as Food[]) {
      expect.soft(f.protein + f.carbs + f.fat, f.name).toBeLessThanOrEqual(100);
    }
  });

  it("uses every food in at least one meal", () => {
    const used = new Set(MEALS.flatMap((m) => m.portions.map((p) => p.food)));
    expect(Object.keys(FOODS).filter((id) => !used.has(id as keyof typeof FOODS))).toEqual([]);
  });
});

describe("menu quality", () => {
  const mains = MEALS.filter((m) => m.slot !== "recovery");

  it("gives every main meal a proper amount of protein and a sensible size", () => {
    for (const m of mains) {
      expect.soft(m.protein, m.name).toBeGreaterThanOrEqual(20);
      expect.soft(mealKcal(m), m.name).toBeGreaterThanOrEqual(350);
      expect.soft(mealKcal(m), m.name).toBeLessThanOrEqual(950);
    }
  });

  it("only marks meals without meat or fish as vegetarian", () => {
    const flesh = new Set(["chicken", "turkey", "beef", "goat", "titus", "tilapia", "catfish", "sardines", "egusi", "okro"]);
    for (const m of MEALS) {
      expect.soft(m.veg, m.name).toBe(!m.portions.some((p) => flesh.has(p.food)));
    }
  });

  it("says how to keep ready-made dishes vegetarian", () => {
    const risky = ["moimoi", "jollof", "stew"];
    for (const m of MEALS.filter((x) => x.veg && x.portions.some((p) => risky.includes(p.food)))) {
      expect.soft(m.steps.join(" "), m.name).toContain("crayfish");
    }
  });

  it("offers enough vegetarian mains to swap between", () => {
    for (const slot of ["lunch", "dinner"]) {
      expect(MEALS.filter((m) => m.slot === slot && m.veg).length).toBeGreaterThanOrEqual(4);
    }
  });

  it("makes the high-protein filter leave some meals out of every slot", () => {
    for (const slot of MEAL_SLOTS) {
      const all = MEALS.filter((m) => m.slot === slot);
      const high = all.filter((m) => matchesFilter(m, "high-protein"));
      expect.soft(high.length, slot).toBeGreaterThanOrEqual(3);
      expect.soft(high.length, slot).toBeLessThan(all.length);
    }
  });

  it("gives heavy days more carbohydrate than light days", () => {
    const average = (load: string) => {
      const list = mains.filter((m) => m.load === load);
      return list.reduce((sum, m) => sum + m.carbs, 0) / list.length;
    };
    expect(average("heavy")).toBeGreaterThan(average("light"));
  });

  it("keeps lunch and dinner on different staples", () => {
    for (const focus of FOCUSES) {
      for (const day of month(focus)) expect.soft(day.dinner.base).not.toBe(day.lunch.base);
    }
  });
});

describe("swapping a meal", () => {
  const FILTERS: MealFilter[] = ["all", "veg", "quick", "high-protein"];

  it("always respects the filter and offers something new", () => {
    for (const focus of FOCUSES) for (const filter of FILTERS) for (const slot of MEAL_SLOTS) {
      for (const random of [0, 0.5, 0.99]) {
        const current = mealPool(slot, focus)[0];
        const next = swapMeal(current, focus, filter, () => random);
        expect.soft(next.slot).toBe(slot);
        expect.soft(next.id, `${slot} ${filter}`).not.toBe(current.id);
        expect.soft(matchesFilter(next, filter), next.name).toBe(true);
      }
    }
  });
});

describe("swapping several meals", () => {
  it("keeps lunch and dinner on different staples", () => {
    for (const focus of FOCUSES) for (const filter of ["all", "veg", "quick", "high-protein"] as const) {
      for (const random of [0, 0.3, 0.6, 0.99]) {
        const day = pickMeals(focus, 3);
        const all = swapSlots(day, MEAL_SLOTS, focus, filter, () => random);
        expect.soft(all.dinner.base, `${focus} ${filter}`).not.toBe(all.lunch.base);
        const one = swapSlots(all, ["lunch"], focus, filter, () => random);
        expect.soft(one.dinner).toBe(all.dinner);
      }
    }
  });
});

describe("shopping list and top-ups", () => {
  it("lists each food once with every amount", () => {
    const eggs = MEALS.filter((m) => ["b-yam-egg", "r-eggs-banana"].includes(m.id));
    const list = shoppingList(eggs);
    expect(list.filter((i) => i.name === "Eggs")).toEqual([{ name: "Eggs", amounts: ["3 eggs", "2 eggs"] }]);
    expect(new Set(list.map((i) => i.name)).size).toBe(list.length);
  });

  it("suggests additions only when there is a real gap", () => {
    expect(proteinTopUps(-10)).toEqual([]);
    expect(proteinTopUps(4)).toEqual([]);
    expect(proteinTopUps(14)).toEqual(["2 serving spoons of beans", "1 tin of sardines"]);
    expect(proteinTopUps(50, true)).toEqual(["2 serving spoons of beans plus 2 boiled eggs"]);
    expect(proteinTopUps(14, true)).toEqual(["2 serving spoons of beans"]);
    expect(proteinTopUps(50)).toEqual(["1 big piece of chicken plus 1 tin of sardines"]);
  });
});
