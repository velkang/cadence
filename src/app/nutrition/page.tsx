import Link from "next/link";
import { requireUser } from "@/lib/identity";
import { getState } from "@/lib/repo";
import { getProgram, resolveDay } from "@/lib/programs";
import { pickMeals, plateGuide, mealKcal, MEAL_SLOTS, type MealSlot } from "@/lib/meals";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { IconRefresh } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dining car" };

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "First service",
  lunch: "Midday service",
  dinner: "Evening service",
  recovery: "Buffet car · post-session",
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
            The dining car opens once a ticket is issued —{" "}
            <Link href="/" className="underline">
              the ticket office
            </Link>{" "}
            is on the board.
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
            <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight">Dining car</h1>
            <p className="label-mono mt-1 text-ink-2">
              Day {day.day} · {day.focus} · meals follow the service
            </p>
          </div>
          <Link
            href={`/nutrition?v=${salt + 1}`}
            className="press label-mono inline-flex items-center gap-1.5 border border-hairline-strong bg-card px-3 py-2 text-ink"
          >
            <IconRefresh size={13} /> Different stops
          </Link>
        </header>

        <section aria-label="Plate math" className="band pt-4">
          <div className="flex items-baseline justify-between">
            <h2 className="label-mono text-ink-2">Plate math · today&aposs fuel</h2>
            <p className="label-mono text-ink-2">
              {day.kind === "rest" ? "maintenance service" : `${day.focus.toLowerCase()} service`}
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
                {guide.weightKg != null && ` · ${Math.round(guide.weightKg)} kg on file`}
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
                {day.kind === "rest" ? "eased back" : "loaded for service"}
              </p>
            </div>
          </dl>
          <p className="label-mono mt-2 text-ink-2">
            {day.kind === "rest"
              ? "maintenance window — carbs ease back, protein holds the line"
              : "carbs scale with today&aposs service · protein rides constant"}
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
                      ? "Buffet car · optional today"
                      : SLOT_LABELS[slot]}
                  </h2>
                  <p className="tnum font-mono text-[11px] text-ink-2">
                    ~{mealKcal(meal)} kcal · {meal.minutes} min{meal.veg ? " · veg" : ""}
                  </p>
                </div>
                <p className="mt-1.5 text-[15px] leading-snug font-semibold">{meal.name}</p>
                <p className="tnum label-mono mt-1 text-ink-2">
                  {meal.protein}P · {meal.carbs}C · {meal.fat}F
                </p>
                <p className="mt-1 text-[13px] leading-snug text-ink-2">{meal.why}</p>
              </article>
            );
          })}
        </div>

        <p className="label-mono mt-6 text-center text-ink-2">
          Suggestions, not prescriptions — swap freely within the day&aposs focus; the menu
          avoids repeats for five days where the kitchen allows
        </p>
      </main>
      <PlatformNav />
    </>
  );
}
