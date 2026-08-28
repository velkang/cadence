"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExerciseFigure } from "./exercise-figure";
import {
  IconPause,
  IconPlay,
  IconArrowRight,
  IconClock,
  IconActivity,
  IconFlame,
} from "./icons";
import type { WarmupItem } from "@/lib/warmups";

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
  warmups = [],
}: {
  dayIndex: number;
  dayNumber: number;
  focus: string;
  exercises: PlayerExercise[];
  warmups?: WarmupItem[];
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<"warmup" | "workout">(
    warmups.length > 0 ? "warmup" : "workout",
  );
  const [warmupIdx, setWarmupIdx] = useState(0);
  const [warmupTimer, setWarmupTimer] = useState<number>(
    warmups[0]?.seconds ?? 30,
  );
  const [warmupRunning, setWarmupRunning] = useState(false);

  const [exIdx, setExIdx] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  const [rest, setRest] = useState<number | null>(null);
  const [cycling, setCycling] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const currentWarmup = warmups[warmupIdx];
  const ex = exercises[exIdx];
  const completed = done[ex?.slug] ?? 0;
  const restActive = rest != null;

  // Warmup timer countdown
  useEffect(() => {
    if (!warmupRunning || phase !== "warmup") return;
    const t = setInterval(() => {
      setWarmupTimer((prev) => {
        if (prev <= 1) {
          setWarmupRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [warmupRunning, phase]);

  // Reset warmup timer when changing warmup exercise
  function selectWarmup(idx: number) {
    setWarmupIdx(idx);
    setWarmupTimer(warmups[idx]?.seconds ?? 30);
    setWarmupRunning(false);
  }

  // Rest timer countdown
  useEffect(() => {
    if (!restActive) return;
    const t = setInterval(() => {
      setRest((r) => (r == null || r <= 1 ? null : r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [restActive]);

  function landSet() {
    if (!ex) return;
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
    if (!ex) return;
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
        setError(data?.error ?? "Could not complete workout.");
        return;
      }
      router.push("/");
    });
  }

  const allDone = exercises.every((e) => (done[e.slug] ?? 0) >= e.sets);

  // ==================== PHASE 1: PRE-WORKOUT DYNAMIC MOBILITY ====================
  if (phase === "warmup" && currentWarmup) {
    return (
      <div className="space-y-5">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="label-mono text-ink-2">Pre-Workout Mobility</span>
            <p className="text-sm font-semibold text-ink">
              Day {dayNumber} · {focus}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPhase("workout")}
            className="label-mono text-ink underline decoration-hairline-strong underline-offset-4 hover:text-ink/70"
          >
            Skip to workout →
          </button>
        </div>

        <section
          aria-label="Dynamic Warmup Drill"
          className="border border-hairline bg-card"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
            <span className="label-mono flex items-center gap-1.5 text-ink">
              <IconActivity size={14} className="text-ink-2" />
              {currentWarmup.category} · {currentWarmup.target}
            </span>
            <span className="label-mono text-[10px] text-ink-2">
              Drill {warmupIdx + 1} of {warmups.length}
            </span>
          </div>

          {/* Drill Details */}
          <div className="p-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-bold tracking-tight text-ink">
                {currentWarmup.name}
              </h2>
              <span className="tnum font-mono text-xs font-semibold text-ink-2">
                {currentWarmup.seconds}s flow
              </span>
            </div>

            {/* How to perform (Cues) */}
            <div className="mt-4 space-y-2">
              <p className="label-mono text-[11px] text-ink-2 uppercase tracking-wide">
                How to perform
              </p>
              <ul className="space-y-2 text-[13px] leading-snug">
                {currentWarmup.cues.map((cue, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-ink">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-hairline-strong font-mono text-[10px] font-bold text-ink">
                      {idx + 1}
                    </span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Biomechanical Benefit */}
            <div className="mt-4 border-t border-hairline pt-3">
              <div className="flex items-start gap-2.5 border border-hairline bg-paper/60 p-3">
                <span className="mt-0.5 shrink-0 text-ink-2">
                  <IconFlame size={15} />
                </span>
                <p className="text-xs leading-snug text-ink-2">
                  <strong className="font-semibold text-ink">
                    Why this works:{" "}
                  </strong>
                  {currentWarmup.why}
                </p>
              </div>
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="border-t border-hairline bg-board p-4 text-paper">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-amber">
                  <IconClock size={22} />
                </span>
                <span className="tnum font-mono text-3xl font-bold text-amber">
                  {fmt(warmupTimer)}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setWarmupRunning((r) => !r)}
                  className="press-amber label-mono border border-amber bg-amber px-4 py-2 font-mono font-bold uppercase text-board"
                >
                  {warmupRunning
                    ? "Pause"
                    : warmupTimer === 0
                      ? "Restart"
                      : "Start timer"}
                </button>
                <button
                  type="button"
                  onClick={() => setWarmupTimer((t) => t + 15)}
                  className="press-amber label-mono border border-board-line px-3 py-2 text-paper"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => setWarmupTimer(currentWarmup.seconds)}
                  className="press-amber label-mono border border-board-line px-3 py-2 text-paper"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Warmup Stepper Controls */}
          <div className="flex flex-col gap-3 border-t border-hairline p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1.5" aria-label="Warmup progress">
              {warmups.map((w, i) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => selectWarmup(i)}
                  className={`h-2 flex-1 rounded-[1px] transition-colors ${
                    i === warmupIdx
                      ? "w-10 bg-ink"
                      : i < warmupIdx
                        ? "w-6 bg-ink/40"
                        : "w-6 bg-hairline-strong"
                  }`}
                  aria-label={`Go to drill ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {warmupIdx < warmups.length - 1 ? (
                <button
                  type="button"
                  onClick={() => selectWarmup(warmupIdx + 1)}
                  className="press label-mono border border-hairline-strong bg-card px-4 py-3 text-ink hover:bg-hairline/10"
                >
                  Next drill →
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setPhase("workout")}
                className="press label-mono flex-1 border border-ink bg-ink px-5 py-3 font-mono font-bold uppercase tracking-[0.09em] text-paper hover:bg-ink/90 sm:flex-initial"
              >
                Start Workout →
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== PHASE 2: MAIN RESISTANCE WORKOUT ====================
  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="label-mono text-ink-2">
            Day {dayNumber} · {focus}
          </p>
          <p className="tnum text-xs text-ink-2">
            Exercise {exIdx + 1} of {exercises.length}
          </p>
        </div>
        {warmups.length > 0 && (
          <button
            type="button"
            onClick={() => setPhase("warmup")}
            className="label-mono text-ink underline decoration-hairline-strong underline-offset-4 hover:text-ink/70"
          >
            Warmup routine
          </button>
        )}
      </div>

      <section
        aria-label="Current exercise"
        className="border border-hairline bg-card"
      >
        <div className="flex items-center justify-between border-b border-hairline px-4 py-2">
          <span className="label-mono text-ink-2">{ex?.equipment}</span>
          <button
            type="button"
            onClick={() => setCycling((c) => !c)}
            aria-pressed={cycling}
            aria-label={cycling ? "Pause illustration" : "Play illustration"}
            className="press flex items-center gap-1.5 border border-hairline px-2 py-1 text-ink-2 hover:text-ink"
          >
            {cycling ? <IconPause size={12} /> : <IconPlay size={12} />}
            <span className="label-mono text-[10px]">
              {cycling ? "Hold" : "Run"}
            </span>
          </button>
        </div>
        <div className="flex items-center gap-4 p-4">
          <ExerciseFigure
            slug={ex?.slug ?? ""}
            name={ex?.name ?? ""}
            size={132}
            cycling={cycling}
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg leading-tight font-bold text-ink">{ex?.name}</h2>
            <p className="label-mono mt-1 text-ink-2">{ex?.muscle}</p>
            <p className="tnum mt-2 font-mono text-2xl font-semibold text-ink">
              {ex?.seconds
                ? `${ex.sets} × ${ex.seconds}s`
                : `${ex?.sets} × ${ex?.reps}`}
            </p>
            {ex?.description && (
              <p className="mt-2.5 border-t border-hairline pt-2.5 text-[13px] leading-snug text-ink-2">
                {ex.description}
              </p>
            )}
          </div>
        </div>
        <div className="space-y-3 border-t border-hairline p-4">
          <div className="flex items-center justify-between">
            <span className="label-mono text-ink-2">Sets</span>
            <div className="flex items-center gap-3">
              <span className="tnum font-mono text-xs font-semibold text-ink">
                {completed} of {ex?.sets} landed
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
            aria-valuemax={ex?.sets ?? 1}
            aria-label={`${completed} of ${ex?.sets} sets completed`}
          >
            {Array.from({ length: ex?.sets ?? 1 }, (_, s) => {
              const isDone = s < completed;
              const isCurrent = s === completed;
              return (
                <div
                  key={s}
                  className={`h-2 flex-1 rounded-[1px] transition-colors ${
                    isDone
                      ? "bg-ink"
                      : isCurrent
                        ? "bg-ink/35"
                        : "bg-hairline"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={landSet}
            className="press w-full border border-ink bg-ink py-3.5 px-4 font-mono text-sm font-bold uppercase tracking-[0.09em] text-paper hover:bg-ink/90 active:scale-[0.99] transition-all"
          >
            {completed < (ex?.sets ?? 1) ? (
              `Start set ${completed + 1}`
            ) : exIdx < exercises.length - 1 ? (
              <span className="inline-flex items-center justify-center gap-1.5">
                Next exercise <IconArrowRight size={13} />
              </span>
            ) : (
              "Complete Workout"
            )}
          </button>
        </div>
      </section>

      {/* Rest Timer */}
      {rest != null && (
        <section
          aria-label="Rest timer"
          aria-live="polite"
          className="flex items-center justify-between border border-hairline bg-board px-4 py-3 text-paper"
        >
          <div className="flex items-center gap-3">
            <span className="text-amber">
              <IconClock size={20} />
            </span>
            <div>
              <p className="label-mono text-[10px] text-amber">Rest Timer</p>
              <span className="tnum font-mono text-3xl font-semibold text-amber">
                {fmt(rest)}
              </span>
            </div>
          </div>
          <div className="flex gap-px">
            <button
              type="button"
              onClick={() => setRest((r) => (r ?? 0) + 30)}
              className="press-amber label-mono border border-board-line bg-board px-3 py-2 text-paper hover:bg-paper/10"
            >
              +30s
            </button>
            <button
              type="button"
              onClick={() => setRest(null)}
              className="press-amber label-mono border border-l-0 border-board-line bg-board px-3 py-2 text-amber hover:bg-amber/10"
            >
              Skip
            </button>
          </div>
        </section>
      )}

      {/* Exercise Navigation Footer */}
      <nav
        aria-label="Exercises"
        className="flex items-center justify-between gap-3"
      >
        <button
          type="button"
          onClick={() => setExIdx((i) => Math.max(0, i - 1))}
          disabled={exIdx === 0}
          className="press label-mono border border-hairline-strong bg-card px-4 py-3 text-ink disabled:opacity-40 hover:bg-hairline/10"
        >
          Back
        </button>
        <div className="flex items-center gap-1.5" aria-hidden>
          {exercises.map((e, i) => (
            <span
              key={e.slug}
              className={`h-1.5 transition-all ${
                i === exIdx
                  ? "w-5 bg-ink"
                  : (done[e.slug] ?? 0) >= e.sets
                    ? "w-3 bg-ink/40"
                    : "w-3 bg-hairline-strong"
              }`}
            />
          ))}
        </div>
        {exIdx < exercises.length - 1 ? (
          <button
            type="button"
            onClick={() =>
              setExIdx((i) => Math.min(exercises.length - 1, i + 1))
            }
            className="press label-mono inline-flex items-center gap-1.5 border border-hairline-strong bg-card px-4 py-3 text-ink hover:bg-hairline/10"
          >
            Next <IconArrowRight size={13} />
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            disabled={pending}
            className="press label-mono border border-ink bg-ink text-paper px-4 py-3 hover:bg-ink/90 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Complete Workout"}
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
