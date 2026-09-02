import Link from "next/link";
import { requireUser } from "@/lib/identity";
import { getState } from "@/lib/repo";
import { getProgram, resolveDay } from "@/lib/programs";
import { pickMeals, plateGuide, mealKcal, MEAL_SLOTS, type MealSlot } from "@/lib/meals";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { NutritionClient } from "@/components/nutrition-client";

export const dynamic = "force-dynamic";

export const metadata = { title: "Nutrition" };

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
        <NutritionClient
          initialMeals={meals}
          guide={guide}
          focus={day.mealFocus}
          dayNumber={day.day}
          isRest={day.kind === "rest"}
        />
      </main>
      <PlatformNav />
    </>
  );
}
