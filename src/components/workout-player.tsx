"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExerciseFigure } from "./exercise-figure";
import { IconCheck, IconPause, IconPlay, IconArrowRight, IconClock } from "./icons";

export type PlayerExercise = {
  slug: string;
  name: string;
  muscle: string;
  equipment: string;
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

  function toggleSet() {
    const next = completed >= ex.sets ? 0 : completed + 1;
    setDone((d) => ({ ...d, [ex.slug]: next }));
    if (next > completed && next < ex.sets + (exIdx < exercises.length - 1 ? 0 : 1)) {
      setRest(60);
    }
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
          <div className="min-w-0">
            <h2 className="text-lg leading-tight font-bold">{ex.name}</h2>
            <p className="label-mono mt-1 text-ink-2">{ex.muscle}</p>
            <p className="tnum mt-3 font-mono text-2xl font-semibold">
              {ex.seconds
                ? `${ex.sets} × ${ex.seconds}s`
                : `${ex.sets} × ${ex.reps}`}
            </p>
          </div>
        </div>
        <div className="border-t border-hairline p-3">
          <div className="flex gap-px bg-hairline" role="group" aria-label="Sets">
            {Array.from({ length: ex.sets }, (_, s) => {
              const setDone = s < completed;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={toggleSet}
                  aria-pressed={setDone}
                  className={`press flex min-h-[48px] flex-1 items-center justify-center gap-1.5 font-mono text-xs font-semibold tracking-[0.08em] uppercase ${
                    setDone ? "!bg-ink !text-paper" : "bg-card text-ink-2"
                  }`}
                >
                  {setDone && <IconCheck size={13} />}
                  Set {s + 1}
                </button>
              );
            })}
          </div>
          <p className="label-mono mt-2 text-ink-2">
            Tap a set as you land it — the clock starts between sets
          </p>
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
