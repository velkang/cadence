/**
 * Cooked foods behind the meal plan, per 100 g as eaten.
 *
 * - `usda`: USDA FoodData Central, SR Legacy.
 * - `lab`: dishes measured in Apekey et al. 2019, "Nutrient Composition of Popularly
 *   Consumed African and Caribbean Foods in the UK" (doi.org/10.3390/foods8100500).
 * - `recipe`: worked out from the main ingredients and water, because no measured
 *   value was available. Treat these as estimates.
 */
export type FoodSource = "usda" | "lab" | "recipe";

export type Food = {
  name: string;
  /** What to put on the shopping list, when it differs from the cooked name. */
  buy?: string;
  protein: number;
  carbs: number;
  fat: number;
  source: FoodSource;
};

const food = (
  source: FoodSource,
  name: string,
  protein: number,
  carbs: number,
  fat: number,
  buy?: string,
): Food => ({ name, protein, carbs, fat, source, ...(buy ? { buy } : {}) });

export const FOODS = {
  // Staples
  rice: food("usda", "Boiled rice", 2.9, 26, 0.4, "Rice"),
  jollof: food("lab", "Jollof rice", 1.6, 23.9, 5.5, "Rice, tomatoes and peppers for jollof"),
  eba: food("lab", "Eba", 0.2, 26.3, 0.2, "Garri"),
  fufu: food("lab", "Fufu", 1.4, 18.9, 0.2, "Fufu"),
  amala: food("recipe", "Amala", 1.4, 26, 0.1, "Yam flour (elubo)"),
  semo: food("recipe", "Semo", 3.2, 18.2, 0.3, "Semolina"),
  tuwo: food("recipe", "Tuwo masara", 1.7, 19.2, 1, "Maize flour"),
  pap: food("recipe", "Pap (akamu)", 0.7, 7.7, 0.4, "Pap (akamu / ogi)"),
  yam: food("usda", "Boiled yam", 1.5, 27.5, 0.1, "Yam"),
  sweetPotato: food("usda", "Boiled sweet potato", 1.4, 17.7, 0.1, "Sweet potatoes"),
  plantain: food("usda", "Boiled plantain", 1.3, 31.9, 0.4, "Plantain"),
  boli: food("usda", "Roasted plantain (boli)", 1.5, 41.4, 0.2, "Plantain"),
  dodo: food("usda", "Fried plantain (dodo)", 1.4, 40.8, 7.5, "Ripe plantain"),
  bread: food("usda", "Bread", 8.9, 49.4, 3.3),
  oats: food("usda", "Cooked oats", 2.5, 12, 1.5, "Oats"),
  spaghetti: food("usda", "Boiled spaghetti", 5.8, 30.9, 0.9, "Spaghetti"),
  noodles: food("usda", "Instant noodles (dry weight)", 10.2, 60.3, 17.6, "Instant noodles"),
  corn: food("usda", "Boiled corn", 3.4, 21, 1.5, "Fresh corn"),
  garri: food("recipe", "Dry garri", 1.1, 84, 0.6, "Garri"),

  // Beans
  beans: food("usda", "Boiled beans", 7.7, 20.8, 0.5, "Beans"),
  moimoi: food("recipe", "Moi moi", 7.1, 18, 4.4, "Beans for moi moi"),
  akara: food("recipe", "Akara", 9.4, 24, 12.5, "Beans for akara"),

  // Meat, fish, eggs and milk
  egg: food("usda", "Boiled egg", 12.6, 1.1, 10.6, "Eggs"),
  friedEgg: food("usda", "Fried egg", 13.6, 0.8, 14.8, "Eggs"),
  chicken: food("usda", "Chicken, skin off", 27.3, 0, 6.7, "Chicken"),
  turkey: food("usda", "Turkey wing", 27.4, 0, 12.4, "Turkey wings"),
  beef: food("usda", "Beef", 32.5, 0, 7.1),
  goat: food("usda", "Goat meat", 27.1, 0, 3, "Goat meat"),
  titus: food("usda", "Titus fish (mackerel)", 23.8, 0, 17.8, "Titus fish (mackerel)"),
  tilapia: food("usda", "Tilapia", 26.2, 0, 2.7),
  catfish: food("usda", "Catfish", 18.4, 0, 7.2),
  sardines: food("usda", "Tinned sardines, drained", 24.6, 0, 11.4, "Tinned sardines"),
  milk: food("usda", "Evaporated milk", 6.8, 10, 7.6),
  yoghurt: food("usda", "Plain yoghurt", 3.5, 4.7, 3.3),

  // Soups and stews
  stew: food("recipe", "Tomato and pepper stew", 1.2, 6, 9, "Tomatoes, peppers and onions for stew"),
  egusi: food("lab", "Egusi soup with beef and fish", 15.9, 2.4, 15.5, "Egusi, ugu, beef and fish for soup"),
  okro: food("lab", "Okro soup with beef and fish", 7.3, 1.8, 8.7, "Okro, beef and fish for soup"),
  efo: food("recipe", "Efo riro", 2.6, 3.6, 6, "Efo (green leaves), peppers and iru"),
  ewedu: food("recipe", "Ewedu", 2.5, 3.5, 0.3, "Ewedu leaves"),
  gbegiri: food("recipe", "Gbegiri (bean soup)", 3.5, 9, 3, "Peeled beans for gbegiri"),
  greens: food("usda", "Cooked greens", 3, 3.8, 0.3, "Ugu or spinach"),
  pepperMix: food("recipe", "Tomato, pepper and onion", 1.1, 6, 0.2, "Tomatoes, peppers and onions"),
  oil: food("usda", "Cooking oil", 0, 0, 100),

  // Snacks and fruit
  groundnuts: food("usda", "Groundnuts", 24.4, 21.3, 49.7),
  banana: food("usda", "Banana", 1.1, 22.8, 0.3, "Bananas"),
} as const satisfies Record<string, Food>;

export type FoodId = keyof typeof FOODS;

export type Portion = {
  food: FoodId;
  grams: number;
  /** The same amount in kitchen terms, such as "2 eggs". */
  measure: string;
};

export type Macros = { protein: number; carbs: number; fat: number };

export function macrosOf(portions: readonly Portion[]): Macros {
  const total = (key: keyof Macros) =>
    Math.round(portions.reduce((sum, p) => sum + (FOODS[p.food][key] * p.grams) / 100, 0));
  return { protein: total("protein"), carbs: total("carbs"), fat: total("fat") };
}

export function shoppingName(id: FoodId): string {
  const item: Food = FOODS[id];
  return item.buy ?? item.name;
}
