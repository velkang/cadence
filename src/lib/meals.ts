import type { MealFocus } from "./programs";

import { shoppingName } from "./foods";
import { MEALS, NUTRITION_SOURCES, type Meal, type MealSlot } from "./menu";

export { MEALS, NUTRITION_SOURCES };
export type { Meal, MealSlot };

export const MEAL_SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner", "recovery"];

export function mealKcal(m: Pick<Meal, "protein" | "carbs" | "fat">): number {
  return m.protein * 4 + m.carbs * 4 + m.fat * 9;
}

/** Hard sessions skip the light meals, and easy days skip the heavy ones. */
const SKIPPED_LOAD: Record<MealFocus, Meal["load"] | null> = {
  legs: "light",
  full: "light",
  push: null,
  pull: null,
  core: "heavy",
  rest: "heavy",
};

function hash(n: number): number {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return hash(h >>> 0);
}

const REPEAT_WINDOW = 5;

export function mealPool(slot: MealSlot, focus: MealFocus): Meal[] {
  return MEALS.filter((m) => m.slot === slot && m.load !== SKIPPED_LOAD[focus]);
}

function menuOrder(pool: Meal[], focus: MealFocus, salt: number): Meal[] {
  const key = `${focus}|${salt}|${pool.length}`;
  return [...pool].sort(
    (a, b) => hashStr(a.id + key) - hashStr(b.id + key) || a.id.localeCompare(b.id),
  );
}

type SlotMemory = { recent: string[]; window: number };

function stepDay(
  focus: MealFocus,
  day: number,
  salt: number,
  memory: Record<MealSlot, SlotMemory>,
): Record<MealSlot, Meal> {
  const out = {} as Record<MealSlot, Meal>;
  MEAL_SLOTS.forEach((slot, i) => {
    const pool = mealPool(slot, focus);
    const ordered = menuOrder(pool, focus, salt);
    const mem = memory[slot];
    if (mem.window !== pool.length - 1) {
      mem.window = Math.max(1, Math.min(REPEAT_WINDOW, pool.length - 1));
      mem.recent = mem.recent.slice(-mem.window);
    }
    const fresh = ordered.filter((m) => !mem.recent.includes(m.id));
    const varied = slot === "dinner" ? fresh.filter((m) => m.base !== out.lunch.base) : fresh;
    const list = varied.length ? varied : fresh.length ? fresh : ordered;
    const pick = list[hash(day * 31 + i * 977 + focus.length * 7 + salt * 97) % list.length];
    mem.recent = [...mem.recent, pick.id].slice(-mem.window);
    out[slot] = pick;
  });
  return out;
}

export function pickMeals(focus: MealFocus, day: number, salt = 0): Record<MealSlot, Meal> {
  const target = Math.max(1, Math.min(Math.floor(day), 400));
  const memory = {} as Record<MealSlot, SlotMemory>;
  for (const slot of MEAL_SLOTS) memory[slot] = { recent: [], window: -1 };
  let current = stepDay(focus, 1, salt, memory);
  for (let d = 2; d <= target; d++) {
    current = stepDay(focus, d, salt, memory);
  }
  return current;
}

export type MealFilter = "all" | "veg" | "quick" | "high-protein";

const HIGH_PROTEIN_GRAMS: Record<MealSlot, number> = {
  breakfast: 30,
  lunch: 40,
  dinner: 40,
  recovery: 15,
};

export function matchesFilter(meal: Meal, filter: MealFilter): boolean {
  if (filter === "veg") return meal.veg;
  if (filter === "quick") return meal.minutes <= 15;
  if (filter === "high-protein") return meal.protein >= HIGH_PROTEIN_GRAMS[meal.slot];
  return true;
}

/**
 * Another meal for the slot. The filter always holds: if today's pool has nothing
 * else that fits, it looks at the slot's other meals, then keeps the current one.
 * It avoids the given staple whenever another choice exists.
 */
export function swapMeal(
  current: Meal,
  focus: MealFocus,
  filter: MealFilter,
  random: () => number = Math.random,
  avoidBase?: string,
): Meal {
  const fits = (m: Meal) => m.id !== current.id && matchesFilter(m, filter);
  const varied = (m: Meal) => m.base !== avoidBase;
  const today = mealPool(current.slot, focus).filter(fits);
  const any = MEALS.filter((m) => m.slot === current.slot && fits(m));
  const options = [today.filter(varied), any.filter(varied), today, any].find((list) => list.length) ?? [];
  return options[Math.floor(random() * options.length)] ?? current;
}

export type DayMeals = Record<MealSlot, Meal>;

/** Swaps the chosen slots, keeping lunch and dinner on different staples where it can. */
export function swapSlots(
  meals: DayMeals,
  slots: readonly MealSlot[],
  focus: MealFocus,
  filter: MealFilter,
  random: () => number = Math.random,
): DayMeals {
  return slots.reduce<DayMeals>((day, slot) => {
    // When both change, lunch goes first and dinner works around it.
    const other = slot === "dinner" ? day.lunch : slot === "lunch" && !slots.includes("dinner") ? day.dinner : null;
    return { ...day, [slot]: swapMeal(day[slot], focus, filter, random, other?.base) };
  }, meals);
}

export type ShoppingItem = { name: string; amounts: string[] };

/** What to buy for these meals, with each food listed once. */
export function shoppingList(meals: readonly Meal[]): ShoppingItem[] {
  const byName = new Map<string, string[]>();
  for (const { food, measure } of meals.flatMap((m) => m.portions)) {
    const name = shoppingName(food);
    byName.set(name, [...(byName.get(name) ?? []), measure]);
  }
  return [...byName].map(([name, amounts]) => ({ name, amounts }));
}

const TOP_UPS: readonly { label: string; protein: number; veg: boolean }[] = [
  { label: "2 boiled eggs", protein: 13, veg: true },
  { label: "2 serving spoons of beans", protein: 15, veg: true },
  { label: "1 tin of sardines", protein: 22, veg: false },
  { label: "1 big piece of chicken", protein: 33, veg: false },
];

/** Everyday additions that close a protein gap, smallest first. */
export function proteinTopUps(gapGrams: number, vegetarian = false): string[] {
  if (gapGrams < 5) return [];
  const choices = TOP_UPS.filter((t) => t.veg || !vegetarian);
  const enough = choices.filter((t) => t.protein >= gapGrams).map((t) => t.label);
  if (enough.length) return enough.slice(0, 2);
  const [largest, next] = [...choices].reverse();
  return [`${largest.label} plus ${next.label}`];
}

const CARB_BANDS: Record<MealFocus, [number, number]> = {
  legs: [4, 5],
  full: [4, 5],
  push: [3, 4],
  pull: [3, 4],
  core: [3, 4],
  rest: [2, 3],
};

export type PlateGuide = {
  focus: MealFocus;
  proteinPerKg: [number, number];
  carbsPerKg: [number, number];
  weightKg: number | null;
  proteinGrams: [number, number] | null;
  carbsGrams: [number, number] | null;
};

function round5(n: number): number {
  return Math.round(n / 5) * 5;
}

export function plateGuide(weightKg: number | null, focus: MealFocus): PlateGuide {
  const proteinPerKg: [number, number] = [1.6, 2.0];
  const carbsPerKg = CARB_BANDS[focus];
  return {
    focus,
    proteinPerKg,
    carbsPerKg,
    weightKg,
    proteinGrams:
      weightKg != null
        ? [round5(weightKg * proteinPerKg[0]), round5(weightKg * proteinPerKg[1])]
        : null,
    carbsGrams:
      weightKg != null
        ? [round5(weightKg * carbsPerKg[0]), round5(weightKg * carbsPerKg[1])]
        : null,
  };
}
