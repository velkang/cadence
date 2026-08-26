import Link from "next/link";
import { getDeviceId } from "@/lib/session";
import { getState } from "@/lib/repo";
import { getProgram, resolveDay } from "@/lib/programs";
import { pickMeals, type MealSlot } from "@/lib/meals";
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
  const state = await getState(await getDeviceId());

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
  const slots: MealSlot[] = ["breakfast", "lunch", "dinner", "recovery"];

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

        <div className="border border-hairline bg-card">
          {slots.map((slot, i) => {
            const meal = meals[slot];
            return (
              <article
                key={slot}
                className={`p-5 ${i > 0 ? "border-t border-hairline" : ""}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="label-mono text-ink-2">{SLOT_LABELS[slot]}</h2>
                  <p className="tnum font-mono text-[11px] text-ink-2">
                    {meal.protein}P · {meal.carbs}C · {meal.fat}F
                  </p>
                </div>
                <p className="mt-1.5 text-[15px] leading-snug font-semibold">{meal.name}</p>
                <p className="mt-1 text-[13px] leading-snug text-ink-2">{meal.why}</p>
              </article>
            );
          })}
        </div>

        <p className="label-mono mt-6 text-center text-ink-2">
          Suggestions, not prescriptions — swap freely within the day&aposs focus
        </p>
      </main>
      <PlatformNav />
    </>
  );
}
