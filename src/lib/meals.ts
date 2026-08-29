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
  // BREAKFAST
  {
    id: "b-akamu-moimoi",
    name: "Akamu (fermented pap), steamed moi moi, boiled egg",
    slot: "breakfast",
    focuses: ["legs", "full", "push", "pull"],
    protein: 28,
    carbs: 52,
    fat: 12,
    veg: false,
    minutes: 15,
    why: "Easily digestible fermented corn carbs restore liver glycogen, while steamed bean pudding and egg deliver complete amino acids.",
  },
  {
    id: "b-yam-garden-egg",
    name: "Boiled yam, garden egg sauce, grilled Titus fish (mackerel)",
    slot: "breakfast",
    focuses: ["legs", "full"],
    protein: 34,
    carbs: 68,
    fat: 14,
    veg: false,
    minutes: 20,
    why: "High complex carbohydrates from yam fuel heavy lower-body volume, while Titus fish supplies anti-inflammatory Omega-3 fatty acids.",
  },
  {
    id: "b-egg-plantain",
    name: "Nigerian egg stew, boiled plantain, fresh ugwu greens",
    slot: "breakfast",
    focuses: ["core", "push", "pull", "rest"],
    protein: 30,
    carbs: 44,
    fat: 18,
    veg: false,
    minutes: 12,
    why: "Whole eggs provide bioavailable leucine to stimulate muscle protein synthesis, paired with potassium-rich plantain and iron-dense greens.",
  },
  {
    id: "b-sweet-potato-asaro",
    name: "Sweet potato porridge (Asaro), smoked catfish, spinach",
    slot: "breakfast",
    focuses: ["legs", "full"],
    protein: 32,
    carbs: 62,
    fat: 10,
    veg: false,
    minutes: 20,
    why: "Beta-carotene and complex root carbohydrates provide steady intra-workout energy with lean smoked fish protein.",
  },
  {
    id: "b-acha-porridge",
    name: "Acha (fonio supergrain) porridge, milk, banana, crushed groundnuts",
    slot: "breakfast",
    focuses: ["rest", "core"],
    protein: 22,
    carbs: 65,
    fat: 16,
    veg: true,
    minutes: 10,
    why: "Ancient Nigerian fonio is rich in sulfur-containing amino acids (methionine and cystine) essential for muscle tissue and connective repair.",
  },
  {
    id: "b-akara-yogurt",
    name: "Air-fried akara (bean cakes), Greek yogurt, raw honey",
    slot: "breakfast",
    focuses: ["rest", "core", "pull"],
    protein: 26,
    carbs: 48,
    fat: 14,
    veg: true,
    minutes: 15,
    why: "Fiber-rich legume base supports gut microbiome health and steady, non-spiking energy on active recovery days.",
  },

  // LUNCH
  {
    id: "l-ofada-ayamase",
    name: "Ofada brown rice, Ayamase sauce, grilled chicken breast, boiled egg",
    slot: "lunch",
    focuses: ["legs", "full", "pull"],
    protein: 44,
    carbs: 72,
    fat: 16,
    veg: false,
    minutes: 25,
    why: "Local unpolished brown Ofada rice retains its nutrient-dense bran layer for B-vitamins and magnesium, paired with lean poultry for hypertrophy.",
  },
  {
    id: "l-ewa-aganyin",
    name: "Ewa Aganyin (mashed honey beans), spicy sauce, grilled Titus fish",
    slot: "lunch",
    focuses: ["legs", "pull", "full"],
    protein: 42,
    carbs: 64,
    fat: 20,
    veg: false,
    minutes: 20,
    why: "Rich in dietary fiber, potassium, and magnesium to sustain training recovery and prevent muscle cramps.",
  },
  {
    id: "l-jollof-turkey",
    name: "Smoky party Jollof rice, baked peppered turkey, steamed vegetables",
    slot: "lunch",
    focuses: ["legs", "full"],
    protein: 45,
    carbs: 75,
    fat: 15,
    veg: false,
    minutes: 30,
    why: "The classic West African high-glycogen feast paired with dense, low-fat poultry protein for maximum glycogen replenishment.",
  },
  {
    id: "l-catfish-boli",
    name: "Grilled river catfish, roasted boli (plantain), pepper relish",
    slot: "lunch",
    focuses: ["push", "pull", "rest"],
    protein: 40,
    carbs: 54,
    fat: 14,
    veg: false,
    minutes: 25,
    why: "Catfish delivers lean protein with natural collagen and phosphorus for joint integrity, while roasted plantain delivers clean carbs.",
  },
  {
    id: "l-adalu-beans-corn",
    name: "Adalu (beans & sweet corn porridge), boiled eggs, steamed greens",
    slot: "lunch",
    focuses: ["rest", "core"],
    protein: 28,
    carbs: 68,
    fat: 12,
    veg: true,
    minutes: 20,
    why: "Complementary legume and corn grains form a complete plant protein profile with high satiety and micronutrient density.",
  },
  {
    id: "l-unripe-plantain-pottage",
    name: "Boiled unripe plantain pottage, shredded beef, scent leaf (efirin)",
    slot: "lunch",
    focuses: ["core", "push", "rest"],
    protein: 38,
    carbs: 52,
    fat: 14,
    veg: false,
    minutes: 25,
    why: "Unripe plantain is a potent source of resistant starch for blood sugar control and gut health, paired with iron-rich lean beef.",
  },
  {
    id: "l-chicken-suya-salad",
    name: "Chicken breast suya salad, sweet corn, cucumber, Yaji spice dressing",
    slot: "lunch",
    focuses: ["push", "core"],
    protein: 42,
    carbs: 32,
    fat: 14,
    veg: false,
    minutes: 15,
    why: "High-protein, lower-carb lunch infused with ginger, garlic, and capsaicin from authentic Northern Nigerian Yaji spice.",
  },

  // DINNER
  {
    id: "d-efo-riro-goat",
    name: "Efo Riro (spinach & locust bean soup), tender goat meat, oat fufu",
    slot: "dinner",
    focuses: ["legs", "full"],
    protein: 46,
    carbs: 48,
    fat: 18,
    veg: false,
    minutes: 30,
    why: "Fluted greens and fermented locust beans (Iru) provide bioavailable iron and zinc, while goat meat supplies natural creatine.",
  },
  {
    id: "d-seafood-okra",
    name: "Seafood okra soup (Ila Alasepo), fresh prawns, catfish, crab",
    slot: "dinner",
    focuses: ["core", "push", "pull"],
    protein: 48,
    carbs: 34,
    fat: 12,
    veg: false,
    minutes: 25,
    why: "Okra mucilage supports gut barrier health, while mixed seafood offers an ultra-lean, fast-absorbing amino acid profile.",
  },
  {
    id: "d-catfish-peppersoup",
    name: "Catfish pepper soup, boiled white yam cubes, uziza & scent leaves",
    slot: "dinner",
    focuses: ["pull", "rest", "legs"],
    protein: 42,
    carbs: 50,
    fat: 14,
    veg: false,
    minutes: 25,
    why: "Indigenous spices (Uda, Uziza, Ehuru) enhance vasodilation, ease digestion, and accelerate muscle soreness clearance.",
  },
  {
    id: "d-egusi-beef-amala",
    name: "Egusi soup with bitterleaf, lean beef, stockfish, Amala (yam flour)",
    slot: "dinner",
    focuses: ["legs", "full", "rest"],
    protein: 40,
    carbs: 56,
    fat: 24,
    veg: false,
    minutes: 35,
    why: "Egusi seeds are loaded with zinc, magnesium, and healthy unsaturated fatty acids that support overnight hormone production.",
  },
  {
    id: "d-edikang-ikong-tilapia",
    name: "Edikang Ikong (Ugwu & waterleaf soup), grilled tilapia, boiled sweet potato",
    slot: "dinner",
    focuses: ["push", "full", "pull"],
    protein: 44,
    carbs: 42,
    fat: 14,
    veg: false,
    minutes: 30,
    why: "High in iron, folate, and calcium to boost red blood cell recovery and tissue oxygenation.",
  },
  {
    id: "d-ukwa-pottage",
    name: "Ukwa (African breadfruit pottage), smoked dried fish, bitterleaf",
    slot: "dinner",
    focuses: ["rest", "core"],
    protein: 26,
    carbs: 58,
    fat: 14,
    veg: false,
    minutes: 30,
    why: "Revered restorative dish loaded with dietary fiber, potassium, and magnesium for rest-day muscle recovery.",
  },
  {
    id: "d-beef-suya-plantain",
    name: "Lean sirloin beef suya, sliced red onions, tomatoes, roasted plantain",
    slot: "dinner",
    focuses: ["core", "rest", "pull"],
    protein: 45,
    carbs: 46,
    fat: 18,
    veg: false,
    minutes: 20,
    why: "Leucine-dense beef paired with raw alliums (quercetin and sulfur compounds) aids testosterone support and nocturnal muscle repair.",
  },

  // RECOVERY SNACK
  {
    id: "r-kunu-aya-egg",
    name: "Kunu Aya (tiger nut, coconut & date milk) with a boiled egg",
    slot: "recovery",
    focuses: ["legs", "full", "push"],
    protein: 14,
    carbs: 36,
    fat: 10,
    veg: false,
    minutes: 1,
    why: "Tiger nuts provide L-arginine (nitric oxide booster), natural electrolytes (potassium, magnesium), and fast glycogen replenishment.",
  },
  {
    id: "r-boli-groundnuts",
    name: "Boli (roasted plantain) with crunchy roasted peanuts (epah)",
    slot: "recovery",
    focuses: ["legs", "full"],
    protein: 12,
    carbs: 42,
    fat: 14,
    veg: true,
    minutes: 1,
    why: "The iconic Nigerian post-effort snack providing clean fast-digesting carbohydrates paired with healthy plant fats.",
  },
  {
    id: "r-zobo-eggs-kuli",
    name: "Chilled Zobo tonic (hibiscus & ginger), two boiled eggs, kuli-kuli",
    slot: "recovery",
    focuses: ["core", "pull", "rest"],
    protein: 22,
    carbs: 18,
    fat: 8,
    veg: false,
    minutes: 2,
    why: "Hibiscus anthocyanins and gingerols reduce oxidative stress and post-training soreness, paired with high-quality protein.",
  },
  {
    id: "r-corn-ube",
    name: "Roasted native yellow corn with boiled ube (African bush butter pear)",
    slot: "recovery",
    focuses: ["legs", "full"],
    protein: 8,
    carbs: 38,
    fat: 10,
    veg: true,
    minutes: 1,
    why: "Wholesome whole-grain carbohydrates combined with oleic acid-rich monounsaturated fats.",
  },
  {
    id: "r-garden-egg-groundnut",
    name: "Crisp green garden eggs with spicy groundnut paste (Okwu Oji)",
    slot: "recovery",
    focuses: ["rest", "core", "push"],
    protein: 10,
    carbs: 22,
    fat: 12,
    veg: true,
    minutes: 2,
    why: "Low-calorie, potassium-packed vegetable snack loaded with chlorogenic acid for metabolic support on rest days.",
  },
  {
    id: "r-greek-yogurt-cashew",
    name: "High-protein Greek yogurt with roasted Nigerian cashews & dried mango",
    slot: "recovery",
    focuses: ["pull", "push", "full"],
    protein: 20,
    carbs: 28,
    fat: 8,
    veg: true,
    minutes: 1,
    why: "Sustained casein protein delivery paired with natural fruit sugars for post-workout glycogen reload.",
  },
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
