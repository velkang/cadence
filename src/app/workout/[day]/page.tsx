import { redirect } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/identity";
import { getActiveDayLog, getLastLifts, getState, getActiveProgram } from "@/lib/repo";
import { resolveDay, DAYS_PER_BLOCK, type WorkoutDay } from "@/lib/programs";
import { workoutAfterRest } from "@/lib/progress";
import { exerciseDescription } from "@/lib/descriptions";
import { formatSetLog } from "@/lib/set-logs";
import { getWarmupForFocus } from "@/lib/warmups";
import { getExercise } from "@/lib/catalog";
import { DELOAD_WEEK, dumbbellLoad } from "@/lib/dumbbell-loads";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { WorkoutPlayer, type PlayerExercise } from "@/components/workout-player";
import { TrainAhead } from "@/components/train-ahead";
import { RestComplete } from "@/components/rest-complete";
import { ExerciseFigure } from "@/components/exercise-figure";
import { IconArrowRight } from "@/components/icons";

export const dynamic = "force-dynamic";

function CompletedWorkout({
  day,
  log,
}: {
  day: WorkoutDay;
  log: NonNullable<Awaited<ReturnType<typeof getActiveDayLog>>>;
}) {
  const resultBySlug = new Map(log.results.map((result) => [result.slug, result]));
  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <p className="label-mono text-ink-2">Day {day.day}</p>
          <p className="text-lg leading-snug font-semibold">{day.focus}</p>
        </div>
        <Link href="/progress" className="label-mono whitespace-nowrap text-ink underline decoration-hairline-strong underline-offset-4">
          Back to Progress
        </Link>
      </div>
      <section className="border border-hairline bg-board p-5 text-board-ink">
        <p className="label-mono text-amber">{log.status === "completed" ? "All sets done" : "Some sets done"}</p>
        <p className="tnum mt-1 font-mono text-sm text-board-ink/70">
          {new Date(log.completedAt).toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </section>
      <ul className="border-t border-hairline">
        {day.exercises.map((exercise) => {
          const result = resultBySlug.get(exercise.slug);
          const desc = exerciseDescription(exercise.slug);
          return (
            <li key={exercise.slug} className="flex items-start gap-4 border-b border-hairline py-5">
              <ExerciseFigure slug={exercise.slug} name={exercise.name} size={72} cycling={false} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{exercise.name}</p>
                <p className="tnum label-mono mt-0.5 text-ink-2">
                  {result?.setsDone ?? 0} of {result?.setsPlanned ?? exercise.sets} sets done
                </p>
                {result && result.sets.length > 0 && (
                  <p className="tnum mt-1 font-mono text-xs text-ink">
                    {result.sets.map(formatSetLog).join(" · ")}
                  </p>
                )}
                <p className="mt-1 text-xs leading-snug text-ink-2">
                  {desc}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ day: string }>;
}) {
  const { day: dayParam } = await params;
  const dayIndex = Number(dayParam);
  if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex >= DAYS_PER_BLOCK) {
    redirect("/");
  }
  const user = await requireUser();
  const state = await getState(user.id);
  if (!state.profile) {
    redirect("/");
  }
  const program = await getActiveProgram(user.id);
  if (!program) redirect("/");
  const log = await getActiveDayLog(user.id, dayIndex);
  const isCurrentDay = state.today?.dayIndex === dayIndex;
  const aheadIndex = state.today ? workoutAfterRest(program.days, state.today.dayIndex) : null;
  if (!isCurrentDay && dayIndex !== aheadIndex && !log) redirect("/");
  const day = resolveDay(program, dayIndex);
  const lastLifts =
    day.kind === "workout" && !log ? await getLastLifts(user.id, day.exercises.map((e) => e.slug)) : {};

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        {day.kind === "rest" ? (
          <div className="space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <p className="label-mono whitespace-nowrap text-ink-2">Day {day.day}</p>
              <Link href="/" className="label-mono text-ink underline decoration-hairline-strong underline-offset-4">
                Back to Today
              </Link>
            </div>
            <section className="border border-hairline bg-board p-5 text-board-ink">
              <h1 className="condensed text-3xl font-bold tracking-wide uppercase">
                Rest & Recovery Day
              </h1>
              <p className="mt-2 max-w-prose text-[13px] leading-snug text-board-ink/75">{day.note}</p>
              {!log && aheadIndex != null && (
                <div className="mt-5 border-t border-board-line pt-5">
                  <TrainAhead program={program} dayIndex={aheadIndex} />
                </div>
              )}
            </section>
            <section aria-label="Recommended stretches" className="band pt-4">
              <h2 className="label-mono text-ink-2">Stretches (optional)</h2>
              <ul className="mt-3 border-t border-hairline">
                {day.stretchSlugs.map((slug) => {
                  const ex = getExercise(slug);
                  if (!ex) return null;
                  return (
                    <li key={slug} className="flex items-center gap-4 border-b border-hairline py-3">
                      <ExerciseFigure slug={slug} name={ex.name} size={72} cycling={false} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{ex.name}</p>
                        <p className="label-mono mt-0.5 text-ink-2">
                          Hold 45s each side · {ex.primaryMuscle}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-ink-2">
                          {exerciseDescription(slug)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
            {day.day < program.days.length ? (
              <p className="label-mono text-center text-ink-2">
                Next: Day {day.day + 1} ·{" "}
                {program.days[day.day].kind === "workout"
                  ? program.days[day.day].focus
                  : "Rest & Recovery"}
                <IconArrowRight size={11} className="ml-1 inline align-middle" />
              </p>
            ) : (
              <p className="label-mono text-center text-ink-2">Final rest day of block · Complete!</p>
            )}
            {log ? (
              <p className="label-mono border-t border-hairline pt-5 text-center text-ink-2">
                Rest day logged · {new Date(log.completedAt).toLocaleDateString("en-GB")}
              </p>
            ) : (
              <div className="border-t border-hairline pt-5 text-center">
                <RestComplete dayIndex={day.day - 1} />
              </div>
            )}
          </div>
        ) : log ? (
          <CompletedWorkout day={day} log={log} />
        ) : (
          <WorkoutPlayer
            dayIndex={day.day - 1}
            dayNumber={day.day}
            focus={day.focus}
            warmups={getWarmupForFocus(day.mealFocus, state.profile.equipmentTier)}
            exercises={day.exercises.map((e) => {
              const ex = getExercise(e.slug);
              return {
                slug: e.slug,
                name: e.name,
                muscle: ex?.primaryMuscle ?? "—",
                equipment: ex?.equipment ?? "—",
                description: exerciseDescription(e.slug),
                sets: e.sets,
                reps: e.reps,
                seconds: e.seconds,
                restSeconds: e.restSeconds,
                perSide: e.perSide,
                load: dumbbellLoad(e.slug, lastLifts[e.slug], { reps: e.reps, deload: day.week === DELOAD_WEEK }),
              } satisfies PlayerExercise;
            })}
          />
        )}
      </main>
      <PlatformNav />
    </>
  );
}
