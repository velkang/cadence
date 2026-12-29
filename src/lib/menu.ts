import { macrosOf, type FoodId, type Macros, type Portion } from "./foods";

export type MealSlot = "breakfast" | "lunch" | "dinner" | "recovery";

/**
 * Everyday Nigerian meals. What to include follows how often people actually eat it:
 * the Ibadan adult food frequency study (doi.org/10.1016/j.cdnut.2024.102135) and the
 * national household survey review (doi.org/10.3390/foods12030443). Rice, bread, stew,
 * beans, akara, fried plantain, yam, amala, eba, fish and beef lead both.
 * Usual portions come from the Ibadan study: rice 170 g, bread 56 g, eba 160 g,
 * amala 165 g, moi moi 125 g, stew 120 g, fish 70 g.
 */
export type Meal = Macros & {
  id: string;
  name: string;
  slot: MealSlot;
  /** How much training the meal fuels: heavy days want more carbohydrate. */
  load: "heavy" | "light" | "any";
  /** The staple, so lunch and dinner don't repeat it on one day. */
  base: string;
  /** No meat or fish. May include egg or milk. */
  veg: boolean;
  /** Hands-on and cooking time when soup or stew is already made. */
  minutes: number;
  portions: readonly Portion[];
  steps: readonly string[];
  why: string;
};

type MealInput = Omit<Meal, keyof Macros | "portions"> & {
  portions: readonly (readonly [FoodId, number, string])[];
};

function meal({ portions, ...rest }: MealInput): Meal {
  const list = portions.map(([food, grams, measure]) => ({ food, grams, measure }));
  return { ...rest, portions: list, ...macrosOf(list) };
}

const BREAKFAST: Meal[] = [
  meal({
    id: "b-bread-egg-tea", name: "Bread, fried eggs and milky tea", slot: "breakfast",
    load: "any", base: "bread", veg: true, minutes: 10,
    portions: [["bread", 110, "4 slices"], ["friedEgg", 140, "3 eggs"], ["milk", 60, "4 tablespoons, in tea"]],
    steps: ["Whisk the eggs with onion, pepper and a pinch of salt.", "Fry in a lightly oiled pan until just set.", "Serve with the bread and tea with milk."],
    why: "The usual quick breakfast, with a third egg to bring the protein up.",
  }),
  meal({
    id: "b-akara-pap", name: "Akara and pap", slot: "breakfast",
    load: "any", base: "maize", veg: true, minutes: 35,
    portions: [["akara", 200, "5 medium balls"], ["pap", 350, "1 big bowl"], ["milk", 80, "Half a small tin"]],
    steps: ["Blend peeled, soaked beans with pepper and onion, using very little water.", "Whip in salt, then fry spoonfuls until brown.", "Stir hot water into the pap until thick and add the milk."],
    why: "Beans supply the protein that pap lacks.",
  }),
  meal({
    id: "b-moimoi-pap", name: "Moi moi, boiled egg and pap", slot: "breakfast",
    load: "any", base: "maize", veg: true, minutes: 15,
    portions: [["moimoi", 250, "2 wraps"], ["egg", 50, "1 egg"], ["pap", 350, "1 big bowl"], ["milk", 60, "4 tablespoons"]],
    steps: ["Steam moi moi in a batch and keep it in the fridge. Leave out the crayfish to keep it vegetarian.", "Warm two wraps and boil the egg.", "Make the pap and finish it with milk."],
    why: "Cook the moi moi once and breakfast is ready for three days.",
  }),
  meal({
    id: "b-yam-egg", name: "Boiled yam and egg sauce", slot: "breakfast",
    load: "heavy", base: "yam", veg: true, minutes: 25,
    portions: [["yam", 300, "4 medium slices"], ["egg", 150, "3 eggs"], ["pepperMix", 100, "1 tomato, 1 pepper, half an onion"], ["oil", 10, "2 teaspoons"]],
    steps: ["Boil the yam in salted water until a fork goes in easily.", "Fry the tomato, pepper and onion for 5 minutes.", "Stir in the beaten eggs and cook until soft and set."],
    why: "Yam gives plenty of fuel for a hard session.",
  }),
  meal({
    id: "b-noodles-egg", name: "Noodles with eggs and vegetables", slot: "breakfast",
    load: "any", base: "noodles", veg: true, minutes: 12,
    portions: [["noodles", 100, "1 big pack"], ["egg", 150, "3 eggs"], ["pepperMix", 80, "1 handful, chopped"]],
    steps: ["Boil the noodles with the chopped vegetables.", "Use half the seasoning sachet to keep the salt down.", "Top with the boiled or scrambled eggs."],
    why: "Noodles alone are mostly starch. Three eggs make it a real meal.",
  }),
  meal({
    id: "b-plantain-egg", name: "Boiled plantain and egg sauce", slot: "breakfast",
    load: "any", base: "plantain", veg: true, minutes: 20,
    portions: [["plantain", 200, "1 large plantain"], ["egg", 150, "3 eggs"], ["pepperMix", 100, "1 tomato, 1 pepper, half an onion"], ["oil", 10, "2 teaspoons"]],
    steps: ["Boil the plantain in its skin for about 15 minutes.", "Fry the tomato, pepper and onion.", "Add the beaten eggs and stir until set."],
    why: "Boiling the plantain saves the oil that frying would add.",
  }),
  meal({
    id: "b-bread-beans", name: "Bread and stewed beans", slot: "breakfast",
    load: "heavy", base: "bread", veg: true, minutes: 10,
    portions: [["bread", 110, "4 slices"], ["beans", 250, "2 serving spoons"], ["stew", 60, "Half a ladle"]],
    steps: ["Warm beans cooked the day before.", "Stir in the stew. Choose one made without meat stock or crayfish to keep it vegetarian.", "Eat with the bread, or stuff it inside."],
    why: "Beans are among the cheapest protein in the market, and bread and beans fill you up.",
  }),
  meal({
    id: "b-yam-titus", name: "Boiled yam and titus stew", slot: "breakfast",
    load: "heavy", base: "yam", veg: false, minutes: 25,
    portions: [["yam", 300, "4 medium slices"], ["titus", 100, "1 big piece"], ["stew", 80, "Two-thirds of a ladle"]],
    steps: ["Boil the yam until soft.", "Warm the fish through in the stew.", "Serve the stew over the yam."],
    why: "Titus is an oily fish, so it brings omega-3 fat as well as protein.",
  }),
  meal({
    id: "b-sweet-potato-egg", name: "Boiled sweet potato and fried eggs", slot: "breakfast",
    load: "light", base: "sweet potato", veg: true, minutes: 20,
    portions: [["sweetPotato", 250, "2 medium"], ["friedEgg", 140, "3 eggs"], ["pepperMix", 60, "1 small handful"]],
    steps: ["Boil the sweet potato in its skin, then peel.", "Fry the eggs with the pepper and onion.", "Serve together."],
    why: "Lighter than yam, which suits a rest day.",
  }),
  meal({
    id: "b-oats-milk", name: "Oats with milk, banana and groundnuts, plus an egg", slot: "breakfast",
    load: "light", base: "oats", veg: true, minutes: 10,
    portions: [["oats", 300, "1 bowl"], ["milk", 100, "Two-thirds of a small tin"], ["banana", 100, "1 banana"], ["groundnuts", 20, "1 small handful"], ["egg", 50, "1 egg"]],
    steps: ["Cook the oats in water, then stir in the milk.", "Top with sliced banana and groundnuts.", "Boil the egg alongside."],
    why: "Quick, filling and easy on the stomach.",
  }),
  meal({
    id: "b-bread-sardine", name: "Bread, sardines and tea", slot: "breakfast",
    load: "any", base: "bread", veg: false, minutes: 5,
    portions: [["bread", 110, "4 slices"], ["sardines", 90, "1 tin, drained"], ["milk", 40, "3 tablespoons, in tea"]],
    steps: ["Drain the sardines and mash with onion and pepper.", "Spread on the bread.", "Serve with tea."],
    why: "No cooking, and one tin brings over 20 g of protein.",
  }),
];

const LUNCH: Meal[] = [
  meal({
    id: "l-rice-stew-chicken", name: "White rice, stew and chicken", slot: "lunch",
    load: "any", base: "rice", veg: false, minutes: 25,
    portions: [["rice", 300, "4 serving spoons"], ["stew", 120, "1 ladle"], ["chicken", 120, "1 big piece"]],
    steps: ["Boil the rice until dry and fluffy.", "Warm the chicken in the stew.", "Serve with the stew on top."],
    why: "Rice and stew is Nigeria's most common plate. The large piece of chicken does the protein work.",
  }),
  meal({
    id: "l-jollof-fish", name: "Jollof rice and fried fish", slot: "lunch",
    load: "heavy", base: "rice", veg: false, minutes: 45,
    portions: [["jollof", 340, "4 serving spoons"], ["titus", 130, "1 large piece"], ["greens", 60, "1 serving spoon"]],
    steps: ["Fry blended tomato, pepper and onion until the oil rises.", "Add stock and washed rice, cover and cook on low heat.", "Serve with the fish and greens."],
    why: "A big serving of rice for leg days and full-body days.",
  }),
  meal({
    id: "l-beans-dodo", name: "Stewed beans, dodo and fish", slot: "lunch",
    load: "heavy", base: "beans", veg: false, minutes: 20,
    portions: [["beans", 300, "3 serving spoons"], ["stew", 80, "Two-thirds of a ladle"], ["dodo", 100, "6 slices"], ["tilapia", 70, "1 piece"]],
    steps: ["Warm the cooked beans.", "Stir in the stew and simmer for 5 minutes.", "Serve with fried plantain and the fish."],
    why: "Beans and fish together give a high-protein plate at low cost.",
  }),
  meal({
    id: "l-rice-beans", name: "Rice and beans with stew and beef", slot: "lunch",
    load: "any", base: "rice", veg: false, minutes: 25,
    portions: [["rice", 200, "2 to 3 serving spoons"], ["beans", 150, "1 to 2 serving spoons"], ["stew", 100, "1 small ladle"], ["beef", 80, "2 to 3 pieces"]],
    steps: ["Boil the rice.", "Stir in the cooked beans for the last 5 minutes, until the pot is dry.", "Serve with the beef and stew."],
    why: "Swapping some of the rice for beans adds protein and fibre.",
  }),
  meal({
    id: "l-eba-egusi", name: "Eba and egusi soup", slot: "lunch",
    load: "any", base: "cassava", veg: false, minutes: 10,
    portions: [["eba", 320, "2 medium wraps"], ["egusi", 230, "2 ladles, with meat and fish"]],
    steps: ["Warm the soup.", "Pour garri into boiling water, cover for a minute, then turn until smooth.", "Take more soup than swallow."],
    why: "Eba has almost no protein, so the egusi, meat and fish have to supply it.",
  }),
  meal({
    id: "l-amala-ewedu", name: "Amala, ewedu, gbegiri and beef", slot: "lunch",
    load: "heavy", base: "yam", veg: false, minutes: 20,
    portions: [["amala", 330, "2 medium wraps"], ["ewedu", 100, "1 small ladle"], ["gbegiri", 120, "1 ladle"], ["stew", 60, "Half a ladle"], ["beef", 90, "3 pieces"]],
    steps: ["Turn the yam flour in boiling water until smooth.", "Warm the ewedu, gbegiri and stew separately.", "Serve with the beef."],
    why: "Gbegiri is made from beans, so even the soup adds protein.",
  }),
  meal({
    id: "l-spaghetti-turkey", name: "Spaghetti in stew with turkey", slot: "lunch",
    load: "heavy", base: "spaghetti", veg: false, minutes: 25,
    portions: [["spaghetti", 300, "Just over half a pack, shared by two"], ["stew", 100, "1 small ladle"], ["turkey", 110, "1 wing"]],
    steps: ["Boil the spaghetti until just done.", "Toss with the stew and a little stock.", "Serve with the turkey."],
    why: "Quick to cook, with more protein than the same plate of rice.",
  }),
  meal({
    id: "l-yam-porridge", name: "Yam porridge (asaro) with fish and ugu", slot: "lunch",
    load: "heavy", base: "yam", veg: false, minutes: 40,
    portions: [["yam", 320, "4 to 5 slices, cut up"], ["titus", 110, "1 big piece"], ["pepperMix", 100, "1 cup, blended"], ["greens", 60, "1 handful"], ["oil", 10, "2 teaspoons of palm oil"]],
    steps: ["Cook the yam with the blended pepper, palm oil and crayfish.", "Mash a few pieces to thicken it.", "Stir in the fish and ugu for the last 5 minutes."],
    why: "One pot covers the starch, fish and greens.",
  }),
  meal({
    id: "l-ewa-riro", name: "Beans porridge (ewa riro) with boiled eggs", slot: "lunch",
    load: "light", base: "beans", veg: true, minutes: 20,
    portions: [["beans", 320, "3 serving spoons"], ["pepperMix", 80, "Half a cup, blended"], ["oil", 12, "1 tablespoon of palm oil"], ["egg", 100, "2 eggs"]],
    steps: ["Fry the pepper and onion in the palm oil for 5 minutes.", "Add the cooked beans and simmer.", "Serve with the eggs."],
    why: "A meat-free plate that still gives over 35 g of protein.",
  }),
  meal({
    id: "l-plantain-fish-pepper", name: "Boiled plantain, tilapia and pepper sauce", slot: "lunch",
    load: "light", base: "plantain", veg: false, minutes: 25,
    portions: [["plantain", 200, "1 large plantain"], ["tilapia", 140, "1 medium fish"], ["pepperMix", 100, "1 cup, chopped"], ["oil", 10, "2 teaspoons"], ["greens", 60, "1 serving spoon"]],
    steps: ["Grill or pan-fry the seasoned fish.", "Boil the plantain.", "Fry the pepper mix and spoon it over both."],
    why: "Plenty of protein with a moderate serving of starch.",
  }),
  meal({
    id: "l-tuwo-okro", name: "Tuwo masara and okro soup with extra beef", slot: "lunch",
    load: "any", base: "maize", veg: false, minutes: 20,
    portions: [["tuwo", 320, "2 medium wraps"], ["okro", 220, "2 ladles, with meat and fish"], ["beef", 60, "2 pieces"]],
    steps: ["Stir maize flour into boiling water until thick.", "Cover and steam for 5 minutes, then turn again.", "Serve with the hot soup."],
    why: "A northern staple. The extra beef makes up for the light swallow.",
  }),
  meal({
    id: "l-moimoi-veg-rice", name: "Moi moi and a small plate of jollof", slot: "lunch",
    load: "light", base: "rice", veg: true, minutes: 15,
    portions: [["moimoi", 250, "2 wraps"], ["jollof", 170, "2 serving spoons"], ["egg", 100, "2 eggs"], ["greens", 60, "1 serving spoon"]],
    steps: ["Warm the moi moi and jollof. Both need vegetable stock and no crayfish to stay vegetarian.", "Boil the eggs.", "Serve with the greens."],
    why: "Leading with moi moi keeps the plate filling without a mountain of rice.",
  }),
  meal({
    id: "l-rice-beans-egg", name: "Rice, beans, stew and boiled eggs", slot: "lunch",
    load: "any", base: "rice", veg: true, minutes: 25,
    portions: [["rice", 180, "2 to 3 serving spoons"], ["beans", 200, "2 serving spoons"], ["stew", 80, "Two-thirds of a ladle"], ["egg", 150, "3 eggs"]],
    steps: ["Boil the rice and the eggs.", "Warm the cooked beans.", "Add the stew. Choose one made without meat stock or crayfish to keep it vegetarian."],
    why: "Rice and beans together, with eggs in place of the meat.",
  }),
  meal({
    id: "l-yam-beans-egg", name: "Boiled yam, stewed beans and eggs", slot: "lunch",
    load: "any", base: "yam", veg: true, minutes: 25,
    portions: [["yam", 200, "3 medium slices"], ["beans", 220, "2 serving spoons"], ["pepperMix", 80, "Half a cup, blended"], ["oil", 10, "2 teaspoons of palm oil"], ["egg", 150, "3 eggs"]],
    steps: ["Boil the yam and the eggs.", "Fry the pepper in the palm oil for 5 minutes, then add the cooked beans.", "Serve the beans over the yam with the eggs."],
    why: "The beans and eggs supply the protein that yam lacks.",
  }),
];

const DINNER: Meal[] = [
  meal({
    id: "d-eba-okro", name: "Eba and okro soup with fish", slot: "dinner",
    load: "any", base: "cassava", veg: false, minutes: 15,
    portions: [["eba", 240, "1 big wrap"], ["okro", 220, "2 ladles, with meat and fish"], ["tilapia", 70, "1 piece"]],
    steps: ["Warm the okro soup gently so it keeps its draw.", "Make the eba.", "Add the extra piece of fish."],
    why: "Extra fish brings a light soup up to a proper serving of protein.",
  }),
  meal({
    id: "d-semo-efo", name: "Semo and efo riro with beef", slot: "dinner",
    load: "any", base: "semolina", veg: false, minutes: 15,
    portions: [["semo", 300, "2 small wraps"], ["efo", 180, "1 to 2 ladles"], ["beef", 100, "3 to 4 pieces"]],
    steps: ["Stir semolina into boiling water until smooth, then steam.", "Warm the efo riro with the beef.", "Serve with more soup than swallow."],
    why: "A big serving of greens, with beef for iron.",
  }),
  meal({
    id: "d-amala-efo-titus", name: "Amala and efo riro with titus", slot: "dinner",
    load: "heavy", base: "yam", veg: false, minutes: 15,
    portions: [["amala", 330, "2 medium wraps"], ["efo", 150, "1 to 2 ladles"], ["titus", 120, "1 large piece"]],
    steps: ["Turn the yam flour in boiling water until smooth.", "Warm the soup with the fish in it.", "Serve hot."],
    why: "Refuels you after a heavy session.",
  }),
  meal({
    id: "d-fufu-egusi", name: "Fufu and egusi soup", slot: "dinner",
    load: "any", base: "cassava", veg: false, minutes: 15,
    portions: [["fufu", 330, "2 medium wraps"], ["egusi", 220, "2 ladles, with meat and fish"]],
    steps: ["Warm the fufu, or turn it fresh.", "Heat the egusi with its meat and fish.", "Serve together."],
    why: "Egusi is rich, so one good helping carries the meal.",
  }),
  meal({
    id: "d-rice-stew-fish", name: "White rice, stew and titus", slot: "dinner",
    load: "any", base: "rice", veg: false, minutes: 25,
    portions: [["rice", 260, "3 serving spoons"], ["stew", 80, "Two-thirds of a ladle"], ["titus", 110, "1 big piece"], ["greens", 60, "1 serving spoon"]],
    steps: ["Boil the rice.", "Warm the fish in the stew.", "Add the greens on the side."],
    why: "Uses the week's pot of stew, and frozen fish works just as well as fresh.",
  }),
  meal({
    id: "d-jollof-chicken", name: "Jollof rice and grilled chicken", slot: "dinner",
    load: "heavy", base: "rice", veg: false, minutes: 45,
    portions: [["jollof", 340, "4 serving spoons"], ["chicken", 130, "1 leg and thigh"], ["greens", 60, "1 serving spoon"]],
    steps: ["Cook the jollof on low heat until dry.", "Season the chicken, then grill or air-fry it.", "Serve with the greens."],
    why: "Lean chicken balances the oil in the rice.",
  }),
  meal({
    id: "d-peppersoup-yam", name: "Catfish pepper soup and boiled yam", slot: "dinner",
    load: "any", base: "yam", veg: false, minutes: 35,
    portions: [["catfish", 180, "2 to 3 cuts"], ["yam", 220, "3 slices"], ["pepperMix", 60, "Half a cup"]],
    steps: ["Simmer the pepper soup spice, onion and pepper for 10 minutes.", "Add the catfish and cook for 12 minutes without stirring.", "Boil the yam separately and serve with scent leaf."],
    why: "Hot, light and high in protein.",
  }),
  meal({
    id: "d-goat-peppersoup-plantain", name: "Goat pepper soup and boiled plantain", slot: "dinner",
    load: "light", base: "plantain", veg: false, minutes: 60,
    portions: [["goat", 130, "4 to 5 pieces"], ["plantain", 180, "1 plantain"], ["pepperMix", 60, "Half a cup"]],
    steps: ["Boil the goat meat with onion until tender.", "Add the pepper soup spice and simmer for 10 minutes.", "Boil the plantain and serve on the side."],
    why: "Goat is one of the leaner meats.",
  }),
  meal({
    id: "d-beans-plantain", name: "Beans, boiled plantain and egg", slot: "dinner",
    load: "any", base: "beans", veg: true, minutes: 25,
    portions: [["beans", 280, "3 serving spoons"], ["plantain", 100, "Half a plantain"], ["stew", 80, "Two-thirds of a ladle"], ["egg", 100, "2 eggs"]],
    steps: ["Warm the cooked beans with the stew. Choose one made without meat stock or crayfish to keep it vegetarian.", "Boil the plantain and eggs together.", "Serve on one plate."],
    why: "Cheap, meat-free and high in fibre.",
  }),
  meal({
    id: "d-yam-egg", name: "Yam and vegetable egg sauce", slot: "dinner",
    load: "any", base: "yam", veg: true, minutes: 25,
    portions: [["yam", 260, "3 to 4 slices"], ["egg", 200, "4 eggs"], ["pepperMix", 100, "1 cup, chopped"], ["greens", 60, "1 handful"], ["oil", 8, "2 teaspoons"]],
    steps: ["Boil the yam.", "Fry the pepper mix, then add the greens.", "Pour in the beaten eggs and stir until set."],
    why: "Ready in under half an hour with things most kitchens have.",
  }),
  meal({
    id: "d-moimoi-pap", name: "Moi moi with fish and pap", slot: "dinner",
    load: "light", base: "maize", veg: false, minutes: 15,
    portions: [["moimoi", 250, "2 wraps"], ["titus", 60, "1 small piece"], ["pap", 300, "1 bowl"]],
    steps: ["Warm the moi moi.", "Warm or flake the fish.", "Make the pap and serve."],
    why: "Light enough for a late evening.",
  }),
  meal({
    id: "d-tuwo-greens-soup", name: "Tuwo masara, green soup and goat meat", slot: "dinner",
    load: "any", base: "maize", veg: false, minutes: 20,
    portions: [["tuwo", 300, "2 small wraps"], ["efo", 160, "1 to 2 ladles"], ["goat", 110, "4 pieces"]],
    steps: ["Cook the maize flour until thick, then steam.", "Warm the soup with the goat meat.", "Serve hot."],
    why: "A northern plate that works with whichever green leaf is in season.",
  }),
  meal({
    id: "d-sweet-potato-sardine", name: "Sweet potato and sardine sauce", slot: "dinner",
    load: "light", base: "sweet potato", veg: false, minutes: 25,
    portions: [["sweetPotato", 280, "2 medium"], ["sardines", 110, "1 large tin, drained"], ["pepperMix", 120, "1 cup, chopped"]],
    steps: ["Boil the sweet potato.", "Fry the pepper mix in a little of the sardine oil.", "Fold in the sardines and serve."],
    why: "Uses tins from the cupboard when there is no fresh fish.",
  }),
  meal({
    id: "d-sweet-potato-egg", name: "Sweet potato and vegetable egg sauce", slot: "dinner",
    load: "any", base: "sweet potato", veg: true, minutes: 25,
    portions: [["sweetPotato", 260, "2 medium"], ["egg", 200, "4 eggs"], ["pepperMix", 100, "1 cup, chopped"], ["greens", 60, "1 handful"], ["oil", 8, "2 teaspoons"]],
    steps: ["Boil the sweet potato in its skin, then peel.", "Fry the pepper mix, then add the greens.", "Stir in the beaten eggs until set."],
    why: "Four eggs do the protein work, and the greens add iron.",
  }),
  meal({
    id: "d-moimoi-plantain", name: "Moi moi, boiled plantain and eggs", slot: "dinner",
    load: "any", base: "plantain", veg: true, minutes: 20,
    portions: [["moimoi", 250, "2 wraps"], ["plantain", 120, "Half a large plantain"], ["egg", 100, "2 eggs"], ["greens", 60, "1 serving spoon"]],
    steps: ["Boil the plantain and eggs.", "Warm the moi moi. Leave the crayfish out of the batch to keep it vegetarian.", "Serve with the greens."],
    why: "Bean pudding and eggs make a filling plate without meat.",
  }),
];

const RECOVERY: Meal[] = [
  meal({
    id: "r-banana-groundnut", name: "Bananas and groundnuts", slot: "recovery",
    load: "any", base: "fruit", veg: true, minutes: 1,
    portions: [["banana", 200, "2 bananas"], ["groundnuts", 40, "1 handful"]],
    steps: ["Eat within a couple of hours of training."],
    why: "Sold everywhere, with quick carbohydrate and some protein.",
  }),
  meal({
    id: "r-boli-groundnut", name: "Boli and groundnuts", slot: "recovery",
    load: "heavy", base: "plantain", veg: true, minutes: 1,
    portions: [["boli", 150, "1 medium plantain"], ["groundnuts", 40, "1 handful"]],
    steps: ["Buy it roasted, or grill the plantain until soft inside."],
    why: "Street food that refuels you well after leg day.",
  }),
  meal({
    id: "r-eggs-banana", name: "Two boiled eggs and a banana", slot: "recovery",
    load: "any", base: "egg", veg: true, minutes: 10,
    portions: [["egg", 100, "2 eggs"], ["banana", 100, "1 banana"]],
    steps: ["Boil several eggs at once and keep them in the fridge."],
    why: "The easiest way to add 14 g of protein.",
  }),
  meal({
    id: "r-moimoi-egg", name: "One wrap of moi moi and an egg", slot: "recovery",
    load: "any", base: "beans", veg: true, minutes: 3,
    portions: [["moimoi", 125, "1 wrap"], ["egg", 50, "1 egg"]],
    steps: ["Eat cold, or warm it for a few minutes. Leave the crayfish out of the batch to keep it vegetarian."],
    why: "Uses up the batch of moi moi from breakfast.",
  }),
  meal({
    id: "r-garri-groundnut-milk", name: "Soaked garri, groundnuts and milk", slot: "recovery",
    load: "heavy", base: "cassava", veg: true, minutes: 2,
    portions: [["garri", 60, "Half a cup"], ["groundnuts", 40, "1 handful"], ["milk", 80, "Half a small tin"]],
    steps: ["Rinse the garri and add cold water.", "Stir in the milk and groundnuts."],
    why: "Garri has very little protein, so the groundnuts and milk matter here.",
  }),
  meal({
    id: "r-yoghurt-groundnut", name: "Yoghurt, banana and groundnuts", slot: "recovery",
    load: "any", base: "milk", veg: true, minutes: 2,
    portions: [["yoghurt", 250, "1 cup, unsweetened"], ["banana", 100, "1 banana"], ["groundnuts", 25, "1 small handful"]],
    steps: ["Slice the banana into the yoghurt and add the groundnuts."],
    why: "Choose plain yoghurt. Many sweetened drinks carry a lot of sugar.",
  }),
  meal({
    id: "r-corn-egg", name: "Boiled corn and two eggs", slot: "recovery",
    load: "any", base: "maize", veg: true, minutes: 25,
    portions: [["corn", 150, "1 large cob"], ["egg", 100, "2 eggs"]],
    steps: ["Boil the corn with a pinch of salt.", "Add the eggs for the last 10 minutes."],
    why: "A good choice in corn season.",
  }),
  meal({
    id: "r-akara-bread", name: "Akara in bread", slot: "recovery",
    load: "heavy", base: "bread", veg: true, minutes: 2,
    portions: [["akara", 120, "3 medium balls"], ["bread", 55, "2 slices"]],
    steps: ["Put the akara inside the bread."],
    why: "A roadside favourite with bean protein.",
  }),
  meal({
    id: "r-suya", name: "Small beef suya with onions and tomato", slot: "recovery",
    load: "light", base: "meat", veg: false, minutes: 1,
    portions: [["beef", 70, "2 sticks"], ["pepperMix", 60, "Sliced onion and tomato"], ["groundnuts", 10, "1 tablespoon, in the yaji spice"]],
    steps: ["Ask for lean pieces, and leave the burnt edges."],
    why: "High in protein with very little starch.",
  }),
];

export const MEALS: Meal[] = [...BREAKFAST, ...LUNCH, ...DINNER, ...RECOVERY];

export const NUTRITION_SOURCES = [
  { label: "How often Nigerian adults eat each dish, and usual portions (Ibadan, 2024)", url: "https://doi.org/10.1016/j.cdnut.2024.102135" },
  { label: "National household food survey review (2023)", url: "https://doi.org/10.3390/foods12030443" },
  { label: "Lab values for eba, fufu, jollof, egusi and okro (2019)", url: "https://doi.org/10.3390/foods8100500" },
  { label: "USDA FoodData Central, for single foods", url: "https://fdc.nal.usda.gov/" },
  { label: "Protein and muscle gain: 49-study review (2018)", url: "https://pubmed.ncbi.nlm.nih.gov/28698222/" },
] as const;
