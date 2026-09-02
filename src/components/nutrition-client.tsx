"use client";

import { useState } from "react";
import {
  MEAL_SLOTS,
  type Meal,
  type MealSlot,
  type PlateGuide,
  mealKcal,
  MEALS,
} from "@/lib/meals";
import type { MealFocus } from "@/lib/programs";
import { IconRefresh, IconCheck, IconFlame } from "./icons";

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  recovery: "Post-Workout Recovery Snack",
};

export function NutritionClient({
  initialMeals,
  guide,
  focus,
  dayNumber,
  isRest,
}: {
  initialMeals: Record<MealSlot, Meal>;
  guide: PlateGuide;
  focus: MealFocus;
  dayNumber: number;
  isRest: boolean;
}) {
  const [meals, setMeals] = useState<Record<MealSlot, Meal>>(initialMeals);
  const [filter, setFilter] = useState<"all" | "veg" | "quick" | "high-protein">("all");
  const [copied, setCopied] = useState(false);
  const [expandedSlots, setExpandedSlots] = useState<Record<string, boolean>>({});

  // Re-roll single slot
  function shuffleSlot(slot: MealSlot) {
    let pool = MEALS.filter((m) => m.slot === slot && m.focuses.includes(focus));
    if (filter === "veg") pool = pool.filter((m) => m.veg);
    if (filter === "quick") pool = pool.filter((m) => m.minutes <= 15);
    if (filter === "high-protein") pool = pool.filter((m) => m.protein >= 30);

    if (pool.length <= 1) {
      // Fall back to broader pool if filtered pool is too narrow
      pool = MEALS.filter((m) => m.slot === slot);
    }
    const currentId = meals[slot]?.id;
    const candidates = pool.filter((m) => m.id !== currentId);
    const nextPick = candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : pool[0];

    if (nextPick) {
      setMeals((prev) => ({ ...prev, [slot]: nextPick }));
    }
  }

  // Shuffle all slots
  function shuffleAll() {
    MEAL_SLOTS.forEach((slot) => shuffleSlot(slot));
  }

  const activeSlots = MEAL_SLOTS.filter((s) => !isRest || s !== "recovery");
  const totalProtein = activeSlots.reduce((acc, s) => acc + (meals[s]?.protein ?? 0), 0);
  const totalCarbs = activeSlots.reduce((acc, s) => acc + (meals[s]?.carbs ?? 0), 0);
  const totalFat = activeSlots.reduce((acc, s) => acc + (meals[s]?.fat ?? 0), 0);
  const totalKcal = totalProtein * 4 + totalCarbs * 4 + totalFat * 9;

  const proteinPct = totalKcal > 0 ? Math.round(((totalProtein * 4) / totalKcal) * 100) : 30;
  const carbsPct = totalKcal > 0 ? Math.round(((totalCarbs * 4) / totalKcal) * 100) : 50;
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

  function copyGroceryList() {
    const list = activeSlots
      .map((slot) => {
        const m = meals[slot];
        return `[ ] ${SLOT_LABELS[slot]}: ${m.name} (~${m.protein}g Protein, ${m.minutes}m prep)`;
      })
      .join("\n");

    const text = `CADENCE NUTRITION · DAY ${dayNumber} (${focus.toUpperCase()})\nTotal: ~${totalKcal} kcal · ${totalProtein}g Protein · ${totalCarbs}g Carbs · ${totalFat}g Fat\n\n${list}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <header className="flex flex-wrap items-end justify-between gap-4 pb-2">
        <div>
          <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight text-ink">
            Nutrition
          </h1>
          <p className="label-mono mt-1 text-ink-2">
            Day {dayNumber} · {focus} · Meals calibrated to training demands
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={shuffleAll}
            className="press label-mono inline-flex items-center gap-1.5 border border-hairline-strong bg-card px-3 py-2 text-ink hover:border-ink"
          >
            <IconRefresh size={13} /> Shuffle all
          </button>
          <button
            type="button"
            onClick={copyGroceryList}
            className="press label-mono inline-flex items-center gap-1.5 border border-ink bg-ink px-3 py-2 text-paper hover:bg-ink/90"
          >
            {copied ? <IconCheck size={13} /> : <IconFlame size={13} />}
            {copied ? "Copied!" : "Copy Grocery"}
          </button>
        </div>
      </header>

      {/* Dietary Filters */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-hairline pb-4">
        <span className="label-mono mr-1 text-ink-2">Filter:</span>
        {(
          [
            { id: "all", label: "All Items" },
            { id: "veg", label: "Vegetarian" },
            { id: "quick", label: "Quick (<15m)" },
            { id: "high-protein", label: "High Protein (30g+)" },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`press label-mono border px-2.5 py-1 text-xs transition-colors ${
              filter === f.id
                ? "border-ink bg-ink text-paper"
                : "border-hairline bg-card text-ink-2 hover:border-hairline-strong hover:text-ink"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Target Macros & Proportional Distribution Bar */}
      <section aria-label="Target macros" className="border border-hairline bg-card p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="label-mono text-ink-2">Macro Distribution · Daily Fuel</h2>
          <p className="tnum font-mono text-xs text-ink-2">
            Today: <strong className="text-ink font-semibold">{totalKcal}</strong> kcal
          </p>
        </div>

        {/* Proportional Macro Distribution Bar */}
        <div className="mt-3">
          <div className="flex h-3 w-full overflow-hidden rounded-[1px] border border-hairline">
            <div
              style={{ width: `${proteinPct}%` }}
              className="bg-signal transition-all"
              title={`Protein: ${proteinPct}%`}
            />
            <div
              style={{ width: `${carbsPct}%` }}
              className="bg-amber transition-all"
              title={`Carbohydrates: ${carbsPct}%`}
            />
            <div
              style={{ width: `${fatPct}%` }}
              className="bg-ink/40 transition-all"
              title={`Fat: ${fatPct}%`}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-ink-2">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-signal" />
              Protein: {totalProtein}g ({proteinPct}%)
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber" />
              Carbs: {totalCarbs}g ({carbsPct}%)
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-ink/40" />
              Fat: {totalFat}g ({fatPct}%)
            </span>
          </div>
        </div>

        {/* Guide Grid */}
        <dl className="mt-4 grid grid-cols-2 gap-px border border-hairline bg-hairline">
          <div className="bg-paper/40 p-3.5">
            <dt className="label-mono text-ink-2">Target Protein</dt>
            <dd className="tnum mt-1 font-mono text-2xl font-semibold text-ink">
              {guide.proteinGrams
                ? `${guide.proteinGrams[0]}–${guide.proteinGrams[1]}`
                : `${guide.proteinPerKg[0]}–${guide.proteinPerKg[1]}`}
              <span className="ml-1 text-xs font-normal text-ink-2">
                {guide.proteinGrams ? "g" : "g/kg"}
              </span>
            </dd>
            <p className="label-mono mt-0.5 text-[10px] text-ink-2">
              {guide.proteinPerKg[0]}–{guide.proteinPerKg[1]} g/kg bodyweight
            </p>
          </div>
          <div className="bg-paper/40 p-3.5">
            <dt className="label-mono text-ink-2">Target Carbs</dt>
            <dd className="tnum mt-1 font-mono text-2xl font-semibold text-ink">
              {guide.carbsGrams
                ? `${guide.carbsGrams[0]}–${guide.carbsGrams[1]}`
                : `${guide.carbsPerKg[0]}–${guide.carbsPerKg[1]}`}
              <span className="ml-1 text-xs font-normal text-ink-2">
                {guide.carbsGrams ? "g" : "g/kg"}
              </span>
            </dd>
            <p className="label-mono mt-0.5 text-[10px] text-ink-2">
              {isRest ? "tapered for recovery" : "scaled for training session"}
            </p>
          </div>
        </dl>
      </section>

      {/* Meal Slots List with Individual Shuffle and Ingredient Expander */}
      <div className="border border-hairline bg-card">
        {activeSlots.map((slot, i) => {
          const meal = meals[slot];
          if (!meal) return null;
          const isExpanded = !!expandedSlots[slot];

          return (
            <article
              key={slot}
              className={`p-5 transition-colors ${i > 0 ? "border-t border-hairline" : ""}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="label-mono text-ink-2">
                  {slot === "recovery" && isRest
                    ? "Optional Recovery Snack"
                    : SLOT_LABELS[slot]}
                </span>
                <div className="flex items-center gap-2">
                  <span className="tnum font-mono text-[11px] text-ink-2">
                    ~{mealKcal(meal)} kcal · {meal.minutes} min{meal.veg ? " · veg" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => shuffleSlot(slot)}
                    title={`Reroll ${SLOT_LABELS[slot]}`}
                    aria-label={`Reroll ${SLOT_LABELS[slot]}`}
                    className="press flex h-6 w-6 items-center justify-center border border-hairline text-ink-2 hover:border-ink hover:text-ink"
                  >
                    <IconRefresh size={11} />
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-baseline justify-between gap-4">
                <h3 className="text-[15px] font-semibold leading-snug text-ink">{meal.name}</h3>
                <span className="tnum shrink-0 font-mono text-xs font-semibold text-ink">
                  {meal.protein}g P
                </span>
              </div>

              <p className="tnum label-mono mt-1 text-ink-2">
                {meal.protein}g Protein · {meal.carbs}g Carbs · {meal.fat}g Fat
              </p>
              
              <p className="mt-1 text-[13px] leading-snug text-ink-2">{meal.why}</p>

              {/* Recipe / Ingredients Expander */}
              <div className="mt-3 border-t border-hairline/60 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedSlots((prev) => ({ ...prev, [slot]: !prev[slot] }))
                  }
                  className="label-mono text-[11px] text-ink-2 underline decoration-hairline hover:text-ink"
                >
                  {isExpanded ? "Hide ingredients" : "View ingredients & prep cues"}
                </button>

                {isExpanded && (
                  <div className="mt-2 bg-paper/50 p-3 border border-hairline">
                    <p className="label-mono text-[10px] text-ink-2 uppercase">Key Ingredients</p>
                    <p className="mt-1 text-xs text-ink">{meal.name.split(",").map((s) => s.trim()).join(" · ")}</p>
                    <p className="mt-2 text-xs text-ink-2">
                      <strong className="text-ink">Prep estimate:</strong> ~{meal.minutes} minutes. Season with natural herbs, garlic, and sea salt to taste.
                    </p>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <p className="label-mono text-center text-ink-2">
        Suggestions follow today&apos;s physical load — adjust portions to your appetite and swap freely
      </p>
    </div>
  );
}
