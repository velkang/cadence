import Link from "next/link";
import { requireUser } from "@/lib/identity";
import { getState } from "@/lib/repo";
import { getProgram, resolveDay } from "@/lib/programs";
import { pickMeals, plateGuide, mealKcal, MEAL_SLOTS, type MealSlot } from "@/lib/meals";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { IconRefresh } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata = { title: "Nutrition" };

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  recovery: "Post-Workout Recovery Snack",
};

export default async function NutritionPage({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>;
}) {
  const { v } = await searchParams;
  const salt = Number.parseInt(v ?? "0", 10) || 0;
  const user = await requireUser();
  const state = await getState(user.id);

  if (!state.profile || !state.today) {
    return (
      <>
        <StationHeader />
        <DesktopNav />
        <main className="mx-auto max-w-2xl px-5 py-16">
          <p className="font-mono text-sm text-signal">
            Personalized meal suggestions unlock once your program is started —{" "}
            <Link href="/" className="underline">
              get started on the home page
            </Link>
            .
          </p>
        </main>
        <PlatformNav />
      </>
    );
  }

  const program = getProgram(state.profile.programSlug);
  if (!program) return null;
  const day = resolveDay(program, state.today.dayIndex);
  const meals = pickMeals(day.mealFocus, day.day, salt);
  const guide = plateGuide(state.latestWeightKg, day.mealFocus);

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        <header className="flex items-end justify-between gap-4 pb-5">
          <div>
            <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight">Nutrition</h1>
            <p className="label-mono mt-1 text-ink-2">
              Day {day.day} · {day.focus} · Meals matched to today&apos;s training
            </p>
          </div>
          <Link
            href={`/nutrition?v=${salt + 1}`}
            className="press label-mono inline-flex items-center gap-1.5 border border-hairline-strong bg-card px-3 py-2 text-ink"
          >
            <IconRefresh size={13} /> Shuffle meals
          </Link>
        </header>

        <section aria-label="Target macros" className="band pt-4">
          <div className="flex items-baseline justify-between">
            <h2 className="label-mono text-ink-2">Target Macros · Daily Fuel</h2>
            <p className="label-mono text-ink-2">
              {day.kind === "rest" ? "Recovery day targets" : `${day.focus} workout targets`}
            </p>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-px border border-hairline bg-hairline">
            <div className="bg-card p-4">
              <dt className="label-mono text-ink-2">Protein</dt>
              <dd className="tnum mt-1.5 font-mono text-3xl font-semibold">
                {guide.proteinGrams
                  ? `${guide.proteinGrams[0]}–${guide.proteinGrams[1]}`
                  : `${guide.proteinPerKg[0]}–${guide.proteinPerKg[1]}`}
                <span className="ml-1 text-sm font-normal text-ink-2">
                  {guide.proteinGrams ? "g" : "g/kg"}
                </span>
              </dd>
              <p className="label-mono mt-1 text-ink-2">
                {guide.proteinPerKg[0]}–{guide.proteinPerKg[1]} g/kg
                {guide.weightKg != null && ` · ${Math.round(guide.weightKg)} kg bodyweight`}
              </p>
            </div>
            <div className="bg-card p-4">
              <dt className="label-mono text-ink-2">Carbs</dt>
              <dd className="tnum mt-1.5 font-mono text-3xl font-semibold">
                {guide.carbsGrams
                  ? `${guide.carbsGrams[0]}–${guide.carbsGrams[1]}`
                  : `${guide.carbsPerKg[0]}–${guide.carbsPerKg[1]}`}
                <span className="ml-1 text-sm font-normal text-ink-2">
                  {guide.carbsGrams ? "g" : "g/kg"}
                </span>
              </dd>
              <p className="label-mono mt-1 text-ink-2">
                {guide.carbsPerKg[0]}–{guide.carbsPerKg[1]} g/kg ·{" "}
                {day.kind === "rest" ? "reduced for rest" : "fueled for training"}
              </p>
            </div>
          </dl>
          <p className="label-mono mt-2 text-ink-2">
            {day.kind === "rest"
              ? "Rest day — carbs taper down, protein holds steady for muscle recovery"
              : "Training day — carbs scale with volume demands, protein drives muscle repair"}
          </p>
        </section>

        <div className="border border-hairline bg-card">
          {MEAL_SLOTS.map((slot, i) => {
            const meal = meals[slot];
            return (
              <article
                key={slot}
                className={`p-5 ${i > 0 ? "border-t border-hairline" : ""}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="label-mono text-ink-2">
                    {slot === "recovery" && day.kind === "rest"
                      ? "Optional Recovery Snack"
                      : SLOT_LABELS[slot]}
                  </h2>
                  <p className="tnum font-mono text-[11px] text-ink-2">
                    ~{mealKcal(meal)} kcal · {meal.minutes} min{meal.veg ? " · vegetarian" : ""}
                  </p>
                </div>
                <p className="mt-1.5 text-[15px] leading-snug font-semibold">{meal.name}</p>
                <p className="tnum label-mono mt-1 text-ink-2">
                  {meal.protein}g Protein · {meal.carbs}g Carbs · {meal.fat}g Fat
                </p>
                <p className="mt-1 text-[13px] leading-snug text-ink-2">{meal.why}</p>
              </article>
            );
          })}
        </div>

        <p className="label-mono mt-6 text-center text-ink-2">
          Suggestions, not strict prescriptions — adjust portions to your appetite and swap freely within the day&apos;s focus
        </p>
      </main>
      <PlatformNav />
    </>
  );
}
