"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExerciseFigure } from "./exercise-figure";
import { IconPause, IconPlay, IconArrowRight, IconClock } from "./icons";

export type PlayerExercise = {
  slug: string;
  name: string;
  muscle: string;
  equipment: string;
  description?: string;
  sets: number;
  reps?: number;
  seconds?: number;
};

function fmt(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function WorkoutPlayer({
  dayIndex,
  dayNumber,
  focus,
  exercises,
}: {
  dayIndex: number;
  dayNumber: number;
  focus: string;
  exercises: PlayerExercise[];
}) {
  const router = useRouter();
  const [exIdx, setExIdx] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  const [rest, setRest] = useState<number | null>(null);
  const [cycling, setCycling] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const ex = exercises[exIdx];
  const completed = done[ex.slug] ?? 0;
  const restActive = rest != null;

  useEffect(() => {
    if (!restActive) return;
    const t = setInterval(() => {
      setRest((r) => (r == null || r <= 1 ? null : r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [restActive]);

  function landSet() {
    if (completed >= ex.sets) {
      if (exIdx < exercises.length - 1) {
        setExIdx((i) => i + 1);
        setRest(null);
      } else {
        finish();
      }
      return;
    }
    const next = completed + 1;
    setDone((d) => ({ ...d, [ex.slug]: next }));
    if (next < ex.sets) {
      setRest(60);
    } else {
      setRest(null);
    }
  }

  function resetSets() {
    setDone((d) => ({ ...d, [ex.slug]: 0 }));
    setRest(null);
  }

  function finish() {
    setError(null);
    start(async () => {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dayIndex,
          results: exercises.map((e) => ({
            slug: e.slug,
            setsDone: done[e.slug] ?? 0,
          })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Could not close the service.");
        return;
      }
      router.push("/");
    });
  }

  const allDone = exercises.every((e) => (done[e.slug] ?? 0) >= e.sets);

  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between">
        <p className="label-mono text-ink-2">
          Day {dayNumber} · {focus}
        </p>
        <p className="tnum label-mono text-ink-2">
          Exercise {exIdx + 1} of {exercises.length}
        </p>
      </div>

      <section aria-label="Current exercise" className="border border-hairline bg-card">
        <div className="flex items-center justify-between border-b border-hairline px-4 py-2">
          <span className="label-mono text-ink-2">{ex.equipment}</span>
          <button
            type="button"
            onClick={() => setCycling((c) => !c)}
            aria-pressed={cycling}
            aria-label={cycling ? "Pause illustration" : "Play illustration"}
            className="press flex items-center gap-1.5 border border-hairline px-2 py-1 text-ink-2"
          >
            {cycling ? <IconPause size={12} /> : <IconPlay size={12} />}
            <span className="label-mono text-[10px]">{cycling ? "Hold" : "Run"}</span>
          </button>
        </div>
        <div className="flex items-center gap-4 p-4">
          <ExerciseFigure slug={ex.slug} name={ex.name} size={132} cycling={cycling} />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg leading-tight font-bold">{ex.name}</h2>
            <p className="label-mono mt-1 text-ink-2">{ex.muscle}</p>
            <p className="tnum mt-2 font-mono text-2xl font-semibold">
              {ex.seconds
                ? `${ex.sets} × ${ex.seconds}s`
                : `${ex.sets} × ${ex.reps}`}
            </p>
            {ex.description && (
              <p className="mt-2.5 border-t border-hairline pt-2.5 text-[13px] leading-snug text-ink-2">
                {ex.description}
              </p>
            )}
          </div>
        </div>
        <div className="border-t border-hairline p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="label-mono text-ink-2">Sets</span>
            <div className="flex items-center gap-3">
              <span className="tnum font-mono text-xs font-semibold text-ink">
                {completed} of {ex.sets} landed
              </span>
              {completed > 0 && (
                <button
                  type="button"
                  onClick={resetSets}
                  className="label-mono text-[10px] text-ink-2 underline decoration-hairline hover:text-ink"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div
            className="flex gap-1.5"
            role="progressbar"
            aria-valuenow={completed}
            aria-valuemin={0}
            aria-valuemax={ex.sets}
            aria-label={`${completed} of ${ex.sets} sets completed`}
          >
            {Array.from({ length: ex.sets }, (_, s) => {
              const isDone = s < completed;
              const isCurrent = s === completed;
              return (
                <div
                  key={s}
                  className={`h-2 flex-1 rounded-[1px] transition-colors ${
                    isDone
                      ? "bg-ink"
                      : isCurrent
                        ? "bg-signal"
                        : "bg-hairline-strong"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={landSet}
            className={`press w-full border py-3.5 px-4 font-mono text-sm font-bold uppercase tracking-[0.09em] text-paper transition-colors ${
              completed < ex.sets
                ? "border-ink bg-signal"
                : exIdx < exercises.length - 1
                  ? "border-ink bg-ink"
                  : "border-ink bg-signal"
            }`}
          >
            {completed < ex.sets
              ? `Start set ${completed + 1}`
              : exIdx < exercises.length - 1
                ? "Next exercise →"
                : "Close service"}
          </button>
        </div>
      </section>

      {rest != null && (
        <section
          aria-label="Rest clock"
          aria-live="polite"
          className="flex items-center justify-between border border-hairline bg-board px-4 py-3 text-paper"
        >
          <div className="flex items-center gap-3">
            <span className="text-amber">
              <IconClock size={20} />
            </span>
            <span className="tnum font-mono text-3xl font-semibold text-amber">{fmt(rest)}</span>
          </div>
          <div className="flex gap-px">
            <button
              type="button"
              onClick={() => setRest((r) => (r ?? 0) + 30)}
              className="press-amber label-mono border border-board-line bg-board px-3 py-2 text-paper"
            >
              +30s
            </button>
            <button
              type="button"
              onClick={() => setRest(null)}
              className="press-amber label-mono border border-l-0 border-board-line bg-board px-3 py-2 text-paper"
            >
              Skip
            </button>
          </div>
        </section>
      )}

      <nav aria-label="Exercises" className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExIdx((i) => Math.max(0, i - 1))}
          disabled={exIdx === 0}
          className="press label-mono border border-hairline-strong bg-card px-4 py-3 text-ink disabled:opacity-40"
        >
          Back
        </button>
        <div className="flex gap-1.5" aria-hidden>
          {exercises.map((e, i) => (
            <span
              key={e.slug}
              className={`h-1.5 w-4 ${
                i === exIdx ? "bg-signal" : (done[e.slug] ?? 0) >= e.sets ? "bg-ink" : "bg-hairline-strong"
              }`}
            />
          ))}
        </div>
        {exIdx < exercises.length - 1 ? (
          <button
            type="button"
            onClick={() => setExIdx((i) => Math.min(exercises.length - 1, i + 1))}
            className="press label-mono inline-flex items-center gap-1.5 border border-hairline-strong bg-card px-4 py-3 text-ink"
          >
            Next <IconArrowRight size={13} />
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            disabled={pending}
            className={`press label-mono border px-4 py-3 ${
              allDone ? "border-ink bg-signal text-paper" : "border-hairline-strong bg-card text-ink"
            } disabled:opacity-60`}
          >
            {pending ? "Closing…" : "Close service"}
          </button>
        )}
      </nav>

      {error && (
        <p role="alert" className="font-mono text-xs text-signal">
          {error}
        </p>
      )}
    </div>
  );
}
