import Link from "next/link";
import { requireUser } from "@/lib/identity";
import { getState, getProgress } from "@/lib/repo";
import { getProgram, resolveDay } from "@/lib/programs";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const [state, progress] = await Promise.all([getState(user.id), getProgress(user.id)]);
  const weights = progress.weights;
  const kgs = weights.map((w) => w.kg);
  const first = kgs[0];
  const latest = kgs[kgs.length - 1];
  const delta = kgs.length > 1 ? latest - first : null;

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        <header className="pb-5">
          <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight">Progress</h1>
          <p className="label-mono mt-1 text-ink-2">Body weight trend & workout history</p>
        </header>

        {!state.profile ? (
          <p className="font-mono text-sm text-signal">
            No active program —{" "}
            <Link href="/" className="underline">
              get started on the home page
            </Link>
            .
          </p>
        ) : (
          <div className="space-y-6">
            <section aria-label="Weight trend" className="border border-hairline bg-card p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="label-mono text-ink-2">Body Weight</h2>
                {delta != null && (
                  <p className="tnum font-mono text-sm">
                    <span className={delta <= 0 ? "text-ink-2" : "text-ink"}>
                      {delta > 0 ? "+" : ""}
                      {delta.toFixed(1)} kg
                    </span>
                    <span className="ml-1 text-ink-2">since start</span>
                  </p>
                )}
              </div>
              <p className="tnum mt-2 font-mono text-4xl font-semibold">
                {latest ?? "—"}
                <span className="ml-1 text-base font-normal text-ink-2">kg</span>
              </p>
              {weights.length > 1 ? (
                <svg
                  viewBox="0 0 600 90"
                  className="mt-4 w-full"
                  role="img"
                  aria-label={`Weight trend across ${weights.length} entries, from ${first} to ${latest} kilograms`}
                >
                  <line x1="0" y1="82" x2="600" y2="82" className="stroke-hairline" />
                  {(() => {
                    const min = Math.min(...kgs);
                    const max = Math.max(...kgs);
                    const span = Math.max(max - min, 0.6);
                    const pts = weights.map((w, i) => {
                      const x = weights.length === 1 ? 300 : 8 + (i / (weights.length - 1)) * 584;
                      const y = 82 - 8 - ((w.kg - min) / span) * 62;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    });
                    return (
                      <>
                        <polyline
                          points={pts.join(" ")}
                          fill="none"
                          className="stroke-ink"
                          strokeWidth="1.5"
                        />
                        {weights.map((w, i) => {
                          const [x, y] = pts[i].split(",").map(Number);
                          return (
                            <circle
                              key={i}
                              cx={x}
                              cy={y}
                              r={i === weights.length - 1 ? 4 : 2.5}
                              className={i === weights.length - 1 ? "fill-signal" : "fill-ink"}
                            />
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              ) : (
                <p className="label-mono mt-3 text-ink-2">
                  One weigh-in recorded — line trend appears after two entries
                </p>
              )}
              <p className="label-mono mt-3 text-ink-2">
                {weights.length} {weights.length === 1 ? "entry" : "entries"} · height{" "}
                {Math.round(state.profile.heightCm)} cm
              </p>
            </section>

            {progress.cycles.length > 0 && (
              <section aria-label="Completed training blocks">
                <h2 className="label-mono text-ink-2">Completed Training Blocks</h2>
                <ul className="mt-3 border-t border-hairline">
                  {[...progress.cycles].reverse().map((c) => {
                    const program = getProgram(c.programSlug);
                    return (
                      <li
                        key={c.cycleId}
                        className="flex items-baseline justify-between gap-3 border-b border-hairline py-2.5"
                      >
                        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">
                          {program?.name ?? c.programSlug}
                          {c.cycleId === "legacy" && (
                            <span className="label-mono ml-2 text-ink-2">previous</span>
                          )}
                        </span>
                        <span className="tnum label-mono shrink-0 text-ink-2">
                          Block {c.blockIndex} · {c.completedDays} days ·{" "}
                          {new Date(c.startedAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          })}
                          –{new Date(c.lastAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <section aria-label="Completed workouts">
              <h2 className="label-mono text-ink-2">Workout History · Current Block</h2>
              {state.completedDayIndexes.length === 0 ? (
                <p className="label-mono mt-3 text-ink-2">
                  No sessions logged yet — today&apos;s workout is ready on the home screen
                </p>
              ) : (
                <ul className="mt-3 border-t border-hairline">
                  {state.completedDayIndexes.map((idx) => {
                    const program = getProgram(state.profile!.programSlug);
                    const day = program ? resolveDay(program, idx) : null;
                    return (
                      <li
                        key={idx}
                        className="flex items-baseline justify-between gap-3 border-b border-hairline py-2.5"
                      >
                        <span className="tnum w-16 font-mono text-sm font-semibold">
                          Day {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1 text-[13px]">
                          {day?.kind === "workout" ? day.focus : "Rest & Recovery"}
                        </span>
                        <span className="label-mono text-ink-2">
                          <Link
                            href={`/workout/${idx}`}
                            className="underline decoration-hairline-strong underline-offset-4"
                          >
                            View
                          </Link>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </main>
      <PlatformNav />
    </>
  );
}
