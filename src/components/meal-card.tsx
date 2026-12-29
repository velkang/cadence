import { FOODS } from "@/lib/foods";
import { mealKcal, type Meal } from "@/lib/meals";
import { IconRefresh } from "./icons";
import { MetaLine } from "./meta-line";

export function MealCard({ label, meal, onSwap }: { label: string; meal: Meal; onSwap: () => void }) {
  return (
    <article className="border border-hairline bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="label-mono text-ink-2">{label}</h2>
        <button
          type="button"
          onClick={onSwap}
          aria-label={`Swap ${label.toLowerCase()}`}
          className="press label-mono -my-2 inline-flex min-h-10 items-center gap-2 border border-hairline px-3 text-ink-2 hover:border-ink hover:text-ink"
        >
          <IconRefresh size={13} /> Swap
        </button>
      </div>

      <h3 className="mt-4 text-lg leading-snug font-semibold text-ink">{meal.name}</h3>
      <MetaLine
        className="tnum mt-2 text-ink-2"
        items={[`${meal.protein} g protein`, `${mealKcal(meal)} kcal`, `${meal.minutes} min`, meal.veg && "Veg"]}
      />
      <p className="mt-3 text-sm leading-relaxed text-ink-2">{meal.why}</p>

      <details className="group mt-4 border-t border-hairline pt-4">
        <summary className="label-mono cursor-pointer list-none text-ink underline decoration-hairline-strong underline-offset-4 [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Portions and method</span>
          <span className="hidden group-open:inline">Hide portions and method</span>
        </summary>
        <ul className="mt-4 divide-y divide-hairline text-sm">
          {meal.portions.map(({ food, grams, measure }) => (
            <li key={food} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="text-ink">
                {FOODS[food].name}
                <span className="block text-[13px] text-ink-2">{measure}</span>
              </span>
              <span className="tnum shrink-0 font-mono text-xs text-ink-2">{grams} g</span>
            </li>
          ))}
        </ul>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink marker:font-mono marker:text-ink-2">
          {meal.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="tnum mt-4 text-[13px] text-ink-2">
          {meal.carbs} g carbs and {meal.fat} g fat.
        </p>
      </details>
    </article>
  );
}
