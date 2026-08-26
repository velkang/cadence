import type { MealFocus } from "./programs";

export type MealSlot = "breakfast" | "lunch" | "dinner" | "recovery";

export type Meal = {
  id: string;
  name: string;
  slot: MealSlot;
  focuses: MealFocus[];
  protein: number;
  carbs: number;
  fat: number;
  why: string;
};

export const MEALS: Meal[] = [
  { id: "b-oats", name: "Overnight oats, milk, banana, peanut butter", slot: "breakfast", focuses: ["legs", "full", "rest"], protein: 22, carbs: 64, fat: 18, why: "Slow carbs top up glycogen before a loading day." },
  { id: "b-yogurt", name: "Greek yogurt bowl, berries, honey, toasted oats", slot: "breakfast", focuses: ["core", "push", "pull", "rest"], protein: 30, carbs: 48, fat: 10, why: "High protein, easy volume — keeps the waistline honest." },
  { id: "b-eggs", name: "Three eggs on rye, cottage cheese, tomato", slot: "breakfast", focuses: ["core", "push", "pull", "legs"], protein: 32, carbs: 34, fat: 20, why: "Leucine-rich start; protein synthesis gets its morning shift." },
  { id: "b-shakshuka", name: "Shakshuka with feta and a side of bread", slot: "breakfast", focuses: ["rest", "pull"], protein: 26, carbs: 40, fat: 22, why: "A slower service for a no-service day." },
  { id: "b-smoothie", name: "Milk, whey, frozen mango, oat flake smoothie", slot: "breakfast", focuses: ["legs", "full"], protein: 35, carbs: 55, fat: 8, why: "Fast carbs and fast protein for a heavy departure." },
  { id: "b-porridge", name: "Porridge, grated apple, cinnamon, pumpkin seeds", slot: "breakfast", focuses: ["rest", "core"], protein: 16, carbs: 58, fat: 14, why: "Light, warm, and steady on a maintenance window." },

  { id: "l-chicken-rice", name: "Chicken thigh, jasmine rice, roast broccoli", slot: "lunch", focuses: ["legs", "full"], protein: 42, carbs: 78, fat: 16, why: "Carb-forward on purpose — legs empty the tank." },
  { id: "l-salmon-veg", name: "Baked salmon, potatoes, green beans, lemon", slot: "lunch", focuses: ["push", "pull", "rest"], protein: 40, carbs: 45, fat: 24, why: "Omega-3s handle the inflammation traffic." },
  { id: "l-beef-bowl", name: "Beef mince rice bowl, kimchi, fried egg", slot: "lunch", focuses: ["pull", "legs", "full"], protein: 45, carbs: 70, fat: 24, why: "Creatine and iron — the pull line's freight." },
  { id: "l-falafel", name: "Falafel wrap, hummus, pickled onion, salad", slot: "lunch", focuses: ["rest", "core"], protein: 20, carbs: 62, fat: 22, why: "Plant protein and fibre; light on a rest day." },
  { id: "l-tuna-sand", name: "Tuna sandwich, Greek yogurt dressing, apple", slot: "lunch", focuses: ["core", "push"], protein: 38, carbs: 50, fat: 12, why: "Lean and quick — core days stay clear of heaviness." },
  { id: "l-tofu-stir", name: "Tofu and edamame stir-fry, noodles, sesame", slot: "lunch", focuses: ["rest", "pull", "core"], protein: 30, carbs: 66, fat: 16, why: "Complete plant protein with steady carbs." },
  { id: "l-turkey-club", name: "Turkey club, side salad, olive oil dressing", slot: "lunch", focuses: ["push", "core"], protein: 40, carbs: 42, fat: 18, why: "Protein-led plate for a pressing day." },

  { id: "d-steak-sweet", name: "Sirloin, sweet potato mash, charred greens", slot: "dinner", focuses: ["legs", "full"], protein: 46, carbs: 55, fat: 22, why: "Rebuild freight for the heaviest line on the map." },
  { id: "d-chicken-curry", name: "Chicken curry with rice and peas", slot: "dinner", focuses: ["legs", "full", "rest"], protein: 40, carbs: 72, fat: 20, why: "Comfort with a purpose; carbs refill tomorrow's tank." },
  { id: "d-white-fish", name: "Cod, new potatoes, brown butter kale", slot: "dinner", focuses: ["core", "push", "pull"], protein: 42, carbs: 36, fat: 14, why: "Lean protein, light carbs — evening service stays trim." },
  { id: "d-shakshuka-d", name: "Lamb kofta, flatbread, tzatziki, cucumber", slot: "dinner", focuses: ["pull", "rest"], protein: 38, carbs: 48, fat: 26, why: "A hearty close for a working day." },
  { id: "d-prawn-pasta", name: "Prawn and pea pasta, parmesan", slot: "dinner", focuses: ["push", "full", "legs"], protein: 40, carbs: 74, fat: 14, why: "Fast-digesting protein plus carbs for tomorrow's push." },
  { id: "d-lentil", name: "Lentil and spinach stew, yogurt, flatbread", slot: "dinner", focuses: ["rest", "core"], protein: 24, carbs: 60, fat: 10, why: "Fibre and calm — the maintenance-window special." },
  { id: "d-omelette", name: "Ham and cheese omelette, rye toast", slot: "dinner", focuses: ["core", "rest"], protein: 34, carbs: 28, fat: 22, why: "Casein before bed keeps overnight repair staffed." },

  { id: "r-cocoa-milk", name: "Chocolate milk", slot: "recovery", focuses: ["legs", "full", "push"], protein: 16, carbs: 40, fat: 6, why: "The classic 3:1 recovery ratio, straight from the buffet car." },
  { id: "r-skyr", name: "Skyr with honey", slot: "recovery", focuses: ["core", "pull", "rest"], protein: 22, carbs: 18, fat: 2, why: "Slow protein for the hours after the session closes." },
  { id: "r-banana", name: "Banana and a handful of almonds", slot: "recovery", focuses: ["legs", "full"], protein: 7, carbs: 30, fat: 12, why: "Potassium and quick carbs on the way home." },
  { id: "r-cottage", name: "Cottage cheese, pineapple", slot: "recovery", focuses: ["rest", "core", "push"], protein: 24, carbs: 16, fat: 4, why: "Overnight-shift protein for repair work." },
];

function hash(n: number): number {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

export function pickMeals(focus: MealFocus, day: number, salt = 0): Record<MealSlot, Meal> {
  const slots: MealSlot[] = ["breakfast", "lunch", "dinner", "recovery"];
  const out = {} as Record<MealSlot, Meal>;
  slots.forEach((slot, i) => {
    const pool = MEALS.filter((m) => m.slot === slot && m.focuses.includes(focus));
    const fallback = MEALS.filter((m) => m.slot === slot);
    const list = pool.length ? pool : fallback;
    out[slot] = list[hash((day + salt * 97) * 31 + i * 977 + focus.length * 7) % list.length];
  });
  return out;
}
