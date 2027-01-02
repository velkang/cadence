import Link from "next/link";
import { requireUser } from "@/lib/identity";
import { getState, getProgress } from "@/lib/repo";
import { getProgram } from "@/lib/programs";
import { workoutAfterRest } from "@/lib/progress";
import { strengthHistory } from "@/lib/strength";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { ProgressClient, type ProgressWorkoutDay } from "@/components/progress-client";

export const dynamic = "force-dynamic";

export const metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const [state, progress] = await Promise.all([getState(user.id), getProgress(user.id)]);

  if (!state.profile) {
    return (
      <>
        <StationHeader />
        <DesktopNav />
        <main className="mx-auto max-w-2xl px-5 py-16">
          <p className="font-mono text-sm text-signal">
            No active program —{" "}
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
  const aheadIndex = program && state.today ? workoutAfterRest(program.days, state.today.dayIndex) : null;
  const doneSet = new Set(state.completedDayIndexes);

  const days: ProgressWorkoutDay[] = (program?.days ?? []).map((d) => ({
    dayIndex: d.day - 1,
    dayNumber: d.day,
    week: d.week,
    kind: d.kind,
    focus: d.kind === "workout" ? d.focus : "Rest & Recovery",
    isCompleted: doneSet.has(d.day - 1),
    isToday: state.today?.dayIndex === d.day - 1,
    isOpen: d.day - 1 === aheadIndex,
  }));

  const weights = progress.weights.map((w) => ({
    kg: w.kg,
    loggedAt: typeof w.loggedAt === "string" ? w.loggedAt : new Date(w.loggedAt).toISOString(),
  }));

  const cycles = progress.cycles.map((c) => ({
    cycleId: c.cycleId,
    programName: getProgram(c.programSlug)?.name ?? c.programSlug,
    blockIndex: c.blockIndex,
    completedDays: c.completedDays,
    startedAt: typeof c.startedAt === "string" ? c.startedAt : new Date(c.startedAt).toISOString(),
  }));

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        <ProgressClient
          weights={weights}
          heightCm={state.profile.heightCm}
          completedDayIndexes={state.completedDayIndexes}
          cycles={cycles}
          programName={program?.name ?? state.profile.programSlug}
          totalBlockDays={program?.days.length ?? 28}
          days={days}
          strength={strengthHistory(progress.days)}
        />
      </main>
      <PlatformNav />
    </>
  );
}
