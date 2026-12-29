import type { Macros } from "@/lib/foods";
import { mealKcal, proteinTopUps, type PlateGuide } from "@/lib/meals";

const PARTS = [
  { key: "protein", label: "Protein", color: "bg-signal", kcalPerGram: 4 },
  { key: "carbs", label: "Carbs", color: "bg-amber", kcalPerGram: 4 },
  { key: "fat", label: "Fat", color: "bg-ink/40", kcalPerGram: 9 },
] as const;

function Target({ label, grams, perKg }: { label: string; grams: [number, number] | null; perKg: [number, number] }) {
  const [low, high] = grams ?? perKg;
  return (
    <div className="bg-card p-4">
      <dt className="label-mono text-ink-2">{label}</dt>
      <dd className="tnum mt-1.5 font-mono text-xl font-semibold whitespace-nowrap text-ink">
        {low}–{high}
        <span className="ml-1 text-xs font-normal text-ink-2">{grams ? "g" : "g/kg"}</span>
      </dd>
    </div>
  );
}

export function MacroPanel({ totals, guide, vegetarian }: { totals: Macros; guide: PlateGuide; vegetarian: boolean }) {
  const kcal = mealKcal(totals);
  const gap = guide.proteinGrams ? guide.proteinGrams[0] - totals.protein : 0;
  const topUps = proteinTopUps(gap, vegetarian);

  return (
    <section aria-label="Today's totals" className="border border-hairline bg-card">
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="label-mono whitespace-nowrap text-ink-2">Total</h2>
          <p className="tnum font-mono text-sm whitespace-nowrap text-ink-2">
            about <strong className="font-semibold text-ink">{kcal.toLocaleString("en-GB")}</strong> kcal
          </p>
        </div>
        <div className="mt-4 flex h-3 overflow-hidden" aria-hidden>
          {PARTS.map(({ key, color, kcalPerGram }) => (
            <div key={key} className={color} style={{ width: `${(totals[key] * kcalPerGram * 100) / kcal}%` }} />
          ))}
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-3">
          {PARTS.map(({ key, label, color }) => (
            <div key={key}>
              <dt className="flex items-center gap-2 text-xs text-ink-2">
                <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${color}`} />
                {label}
              </dt>
              <dd className="tnum mt-1 font-mono text-lg font-semibold text-ink">{totals[key]} g</dd>
            </div>
          ))}
        </dl>
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-hairline bg-hairline">
        <Target label="Protein guide" grams={guide.proteinGrams} perKg={guide.proteinPerKg} />
        <Target label="Carb guide" grams={guide.carbsGrams} perKg={guide.carbsPerKg} />
      </dl>

      {topUps.length > 0 && (
        <p className="border-t border-hairline p-5 text-sm leading-relaxed text-ink">
          <strong className="font-semibold">Want more protein?</strong>{" "}
          <span className="text-ink-2">Add {topUps.join(", or ")}.</span>
        </p>
      )}
    </section>
  );
}
