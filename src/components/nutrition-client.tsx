"use client";

import { useState } from "react";
import type { Macros } from "@/lib/foods";
import {
  MEAL_SLOTS,
  NUTRITION_SOURCES,
  matchesFilter,
  shoppingList,
  swapSlots,
  type DayMeals,
  type Meal,
  type MealFilter,
  type MealSlot,
  type PlateGuide,
} from "@/lib/meals";
import type { MealFocus } from "@/lib/programs";
import { IconCheck, IconRefresh } from "./icons";
import { MacroPanel } from "./macro-panel";
import { MealCard } from "./meal-card";

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  recovery: "Snack after training",
};

const FILTERS: readonly { id: MealFilter; label: string }[] = [
  { id: "all", label: "All meals" },
  { id: "veg", label: "Vegetarian" },
  { id: "quick", label: "15 min or less" },
  { id: "high-protein", label: "High protein" },
];

function sumMacros(meals: readonly Meal[]): Macros {
  const sum = (key: keyof Macros) => meals.reduce((total, meal) => total + meal[key], 0);
  return { protein: sum("protein"), carbs: sum("carbs"), fat: sum("fat") };
}

export function NutritionClient({
  initialMeals,
  guide,
  focus,
  dayNumber,
  isRest,
}: {
  initialMeals: DayMeals;
  guide: PlateGuide;
  focus: MealFocus;
  dayNumber: number;
  isRest: boolean;
}) {
  const [meals, setMeals] = useState<DayMeals>(initialMeals);
  const [filter, setFilter] = useState<MealFilter>("all");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const today = MEAL_SLOTS.filter((slot) => !isRest || slot !== "recovery").map((slot) => meals[slot]);

  function chooseFilter(next: MealFilter) {
    setFilter(next);
    setMeals((prev) =>
      swapSlots(prev, MEAL_SLOTS.filter((slot) => !matchesFilter(prev[slot], next)), focus, next),
    );
  }

  async function copyShoppingList() {
    const lines = shoppingList(today).map(({ name, amounts }) => `[ ] ${name}: ${amounts.join(" + ")}`);
    try {
      await navigator.clipboard.writeText([`Food for day ${dayNumber} (amounts as served)`, ...lines, "Also check: onions, pepper, salt, seasoning"].join("\n"));
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), 2500);
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="expanded text-[clamp(1.5rem,8vw,1.875rem)] leading-tight font-extrabold tracking-tight text-ink uppercase">Nutrition</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          Everyday Nigerian meals for day {dayNumber}, matched to{" "}
          {isRest ? "a rest day" : "today's training"}.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:flex">
          <button
            type="button"
            onClick={() => setMeals((prev) => swapSlots(prev, MEAL_SLOTS, focus, filter))}
            className="press label-mono inline-flex min-h-11 items-center justify-center gap-2 border border-hairline-strong bg-card px-4 whitespace-nowrap text-ink hover:border-ink"
          >
            <IconRefresh size={14} /> Swap all
          </button>
          <button
            type="button"
            onClick={copyShoppingList}
            aria-live="polite"
            className="press label-mono inline-flex min-h-11 items-center justify-center gap-2 border border-ink bg-ink px-4 whitespace-nowrap text-paper hover:bg-ink/90"
          >
            {copyState === "copied" && <IconCheck size={14} />}
            {{ idle: "Copy list", copied: "Copied", failed: "Couldn't copy" }[copyState]}
          </button>
        </div>
      </header>

      <MacroPanel totals={sumMacros(today)} guide={guide} vegetarian={filter === "veg"} />

      <section aria-label="Meals" className="space-y-4">
        <div
          role="group"
          aria-label="Filter meals"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => chooseFilter(id)}
              aria-pressed={filter === id}
              className={`press label-mono min-h-10 shrink-0 border px-3.5 whitespace-nowrap ${
                filter === id ? "border-ink bg-ink text-paper" : "border-hairline bg-card text-ink-2 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {today.map((meal) => (
          <MealCard
            key={meal.slot}
            label={SLOT_LABELS[meal.slot]}
            meal={meal}
            onSwap={() => setMeals((prev) => swapSlots(prev, [meal.slot], focus, filter))}
          />
        ))}
      </section>

      <footer className="space-y-4 border-t border-hairline pt-6 text-[13px] leading-relaxed text-ink-2">
        <p>
          Cooking times assume your soup, stew, beans, jollof and moi moi are already made. Nutrition figures are estimates, because
          recipes differ from kitchen to kitchen.
        </p>
        <details>
          <summary className="cursor-pointer text-ink underline decoration-hairline-strong underline-offset-4">
            Where the numbers come from
          </summary>
          <ul className="mt-3 space-y-2">
            {NUTRITION_SOURCES.map(({ label, url }) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-hairline-strong underline-offset-4"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </footer>
    </div>
  );
}
