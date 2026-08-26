import type { MealFocus } from "./programs";

export type MealSlot = "breakfast" | "lunch" | "dinner" | "recovery";

export const MEAL_SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner", "recovery"];

export type Meal = {
  id: string;
  name: string;
  slot: MealSlot;
  focuses: MealFocus[];
  protein: number;
  carbs: number;
  fat: number;
  veg: boolean;
  minutes: number;
  why: string;
};

export function mealKcal(m: Meal): number {
  return m.protein * 4 + m.carbs * 4 + m.fat * 9;
}

export const MEALS: Meal[] = [
  { id: "b-oats", name: "Overnight oats, milk, banana, peanut butter", slot: "breakfast", focuses: ["legs", "full", "rest"], protein: 22, carbs: 64, fat: 18, veg: true, minutes: 5, why: "Slow carbs top up glycogen before a loading day." },
  { id: "b-yogurt", name: "Greek yogurt bowl, berries, honey, toasted oats", slot: "breakfast", focuses: ["core", "push", "pull", "rest"], protein: 30, carbs: 48, fat: 10, veg: true, minutes: 5, why: "High protein, easy volume — keeps the waistline honest." },
  { id: "b-eggs", name: "Three eggs on rye, cottage cheese, tomato", slot: "breakfast", focuses: ["core", "push", "pull", "legs"], protein: 32, carbs: 34, fat: 20, veg: true, minutes: 10, why: "Leucine-rich start; protein synthesis gets its morning shift." },
  { id: "b-shakshuka", name: "Shakshuka with feta and a side of bread", slot: "breakfast", focuses: ["rest", "pull"], protein: 26, carbs: 40, fat: 22, veg: true, minutes: 25, why: "A slower service for a no-service day." },
  { id: "b-smoothie", name: "Milk, whey, frozen mango, oat flake smoothie", slot: "breakfast", focuses: ["legs", "full"], protein: 35, carbs: 55, fat: 8, veg: true, minutes: 5, why: "Fast carbs and fast protein for a heavy departure." },
  { id: "b-porridge", name: "Porridge, grated apple, cinnamon, pumpkin seeds", slot: "breakfast", focuses: ["rest", "core"], protein: 16, carbs: 58, fat: 14, veg: true, minutes: 10, why: "Light, warm, and steady on a maintenance window." },

  { id: "l-chicken-rice", name: "Chicken thigh, jasmine rice, roast broccoli", slot: "lunch", focuses: ["legs", "full"], protein: 42, carbs: 78, fat: 16, veg: false, minutes: 25, why: "Carb-forward on purpose — legs empty the tank." },
  { id: "l-salmon-veg", name: "Baked salmon, potatoes, green beans, lemon", slot: "lunch", focuses: ["push", "pull", "rest"], protein: 40, carbs: 45, fat: 24, veg: false, minutes: 30, why: "Omega-3s handle the inflammation traffic." },
  { id: "l-beef-bowl", name: "Beef mince rice bowl, kimchi, fried egg", slot: "lunch", focuses: ["pull", "legs", "full"], protein: 45, carbs: 70, fat: 24, veg: false, minutes: 20, why: "Creatine and iron — the pull line's freight." },
  { id: "l-falafel", name: "Falafel wrap, hummus, pickled onion, salad", slot: "lunch", focuses: ["rest", "core"], protein: 20, carbs: 62, fat: 22, veg: true, minutes: 15, why: "Plant protein and fibre; light on a rest day." },
  { id: "l-tuna-sand", name: "Tuna sandwich, Greek yogurt dressing, apple", slot: "lunch", focuses: ["core", "push"], protein: 38, carbs: 50, fat: 12, veg: false, minutes: 10, why: "Lean and quick — core days stay clear of heaviness." },
  { id: "l-tofu-stir", name: "Tofu and edamame stir-fry, noodles, sesame", slot: "lunch", focuses: ["rest", "pull", "core"], protein: 30, carbs: 66, fat: 16, veg: true, minutes: 20, why: "Complete plant protein with steady carbs." },
  { id: "l-turkey-club", name: "Turkey club, side salad, olive oil dressing", slot: "lunch", focuses: ["push", "core"], protein: 40, carbs: 42, fat: 18, veg: false, minutes: 15, why: "Protein-led plate for a pressing day." },

  { id: "d-steak-sweet", name: "Sirloin, sweet potato mash, charred greens", slot: "dinner", focuses: ["legs", "full"], protein: 46, carbs: 55, fat: 22, veg: false, minutes: 30, why: "Rebuild freight for the heaviest line on the map." },
  { id: "d-chicken-curry", name: "Chicken curry with rice and peas", slot: "dinner", focuses: ["legs", "full", "rest"], protein: 40, carbs: 72, fat: 20, veg: false, minutes: 35, why: "Comfort with a purpose; carbs refill tomorrow's tank." },
  { id: "d-white-fish", name: "Cod, new potatoes, brown butter kale", slot: "dinner", focuses: ["core", "push", "pull"], protein: 42, carbs: 36, fat: 14, veg: false, minutes: 25, why: "Lean protein, light carbs — evening service stays trim." },
  { id: "d-lamb-kofta", name: "Lamb kofta, flatbread, tzatziki, cucumber", slot: "dinner", focuses: ["pull", "rest"], protein: 38, carbs: 48, fat: 26, veg: false, minutes: 30, why: "A hearty close for a working day." },
  { id: "d-prawn-pasta", name: "Prawn and pea pasta, parmesan", slot: "dinner", focuses: ["push", "full", "legs"], protein: 40, carbs: 74, fat: 14, veg: false, minutes: 20, why: "Fast-digesting protein plus carbs for tomorrow's push." },
  { id: "d-lentil", name: "Lentil and spinach stew, yogurt, flatbread", slot: "dinner", focuses: ["rest", "core"], protein: 24, carbs: 60, fat: 10, veg: true, minutes: 30, why: "Fibre and calm — the maintenance-window special." },
  { id: "d-omelette", name: "Ham and cheese omelette, rye toast", slot: "dinner", focuses: ["core", "rest"], protein: 34, carbs: 28, fat: 22, veg: false, minutes: 15, why: "Casein before bed keeps overnight repair staffed." },

  { id: "r-cocoa-milk", name: "Chocolate milk", slot: "recovery", focuses: ["legs", "full", "push"], protein: 16, carbs: 40, fat: 6, veg: true, minutes: 1, why: "The classic 3:1 recovery ratio, straight from the buffet car." },
  { id: "r-skyr", name: "Skyr with honey", slot: "recovery", focuses: ["core", "pull", "rest"], protein: 22, carbs: 18, fat: 2, veg: true, minutes: 1, why: "Slow protein for the hours after the session closes." },
  { id: "r-banana", name: "Banana and a handful of almonds", slot: "recovery", focuses: ["legs", "full"], protein: 7, carbs: 30, fat: 12, veg: true, minutes: 1, why: "Potassium and quick carbs on the way home." },
  { id: "r-cottage", name: "Cottage cheese, pineapple", slot: "recovery", focuses: ["rest", "core", "push"], protein: 24, carbs: 16, fat: 4, veg: true, minutes: 1, why: "Overnight-shift protein for repair work." },
  { id: "r-soy", name: "Iced chocolate soy milk", slot: "recovery", focuses: ["pull", "push", "full"], protein: 14, carbs: 34, fat: 6, veg: true, minutes: 1, why: "The dairy-free twin of the buffet-car classic." },
  { id: "r-trail", name: "Trail mix and a carton of milk", slot: "recovery", focuses: ["pull", "rest", "core"], protein: 13, carbs: 30, fat: 16, veg: true, minutes: 1, why: "Slow-burning freight for the commute home." },
];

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
  const pool = MEALS.filter((m) => m.slot === slot && m.focuses.includes(focus));
  return pool.length ? pool : MEALS.filter((m) => m.slot === slot);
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
    const candidates = ordered.filter((m) => !mem.recent.includes(m.id));
    const list = candidates.length ? candidates : ordered;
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
