"use client";

import { useEffect, useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getDiagram } from "@/lib/diagrams";
import { ExerciseDiagram } from "./exercise-diagram";
import { LoadLine } from "./load-line";
import type { DumbbellLoad } from "@/lib/dumbbell-loads";
import { ExerciseFigure } from "./exercise-figure";
import { MetaLine } from "./meta-line";
import { RestTimer } from "./rest-timer";
import { WarmupOffer } from "./warmup-offer";
import {
  IconPause,
  IconPlay,
  IconArrowRight,
  IconClock,
  IconActivity,
  IconFlame,
  IconVolume,
  IconVolumeMute,
  IconPlus,
} from "./icons";
import { soundFx } from "@/lib/audio-cues";
import { hasIllustration } from "@/lib/catalog";
import { formatSetLog, parseSetEntry, type SetLog } from "@/lib/set-logs";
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
  restSeconds?: number;
  perSide?: boolean;
  load?: DumbbellLoad;
};

const DEFAULT_REST_SECONDS = 60;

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
  const [phase, setPhase] = useState<"warmup" | "workout">("workout");
  const [warmupIdx, setWarmupIdx] = useState(0);
  const [warmupTimer, setWarmupTimer] = useState<number>(
    warmups[0]?.seconds ?? 30,
  );
  const [warmupRunning, setWarmupRunning] = useState(false);

  const [exIdx, setExIdx] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  const [setDetails, setSetDetails] = useState<Record<string, SetLog[]>>({});
  const [rest, setRest] = useState<number | null>(null);
  const [activeFrame, setActiveFrame] = useState<1 | 2 | 3 | undefined>(undefined);
  const [cycling, setCycling] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [showLogSheet, setShowLogSheet] = useState(false);
  const [currentKg, setCurrentKg] = useState<string>("");
  const [currentReps, setCurrentReps] = useState<string>("");
  const [entryError, setEntryError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const currentWarmup = warmups[warmupIdx];
  const ex = exercises[exIdx];
  const hasDiagram = getDiagram(ex?.slug ?? "") !== undefined;
  const completed = done[ex?.slug] ?? 0;
  const setsRemaining = completed < (ex?.sets ?? 0);
  const restActive = rest != null;
  const offerWarmup = warmups.length > 0 && Object.values(done).every((sets) => sets === 0);

  // Sound preference on mount
  useEffect(() => {
    setSoundOn(soundFx.isEnabled());
  }, []);

  function toggleSound() {
    const next = soundFx.toggle();
    setSoundOn(next);
  }

  // Warmup timer countdown with audio
  useEffect(() => {
    if (!warmupRunning || phase !== "warmup") return;
    const t = setInterval(() => {
      setWarmupTimer((prev) => {
        if (prev <= 1) {
          setWarmupRunning(false);
          soundFx.chime();
          soundFx.vibrate([100, 50, 100]);
          return 0;
        }
        if (prev <= 4 && prev > 1) {
          soundFx.beep(520, 0.08);
          soundFx.vibrate(40);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [warmupRunning, phase]);

  function selectWarmup(idx: number) {
    setWarmupIdx(idx);
    setWarmupTimer(warmups[idx]?.seconds ?? 30);
    setWarmupRunning(false);
  }

  function startWarmup() {
    selectWarmup(0);
    setPhase("warmup");
    window.scrollTo({ top: 0 });
  }

  function leaveWarmup() {
    setWarmupRunning(false);
    setPhase("workout");
    window.scrollTo({ top: 0 });
  }

  // Rest timer countdown with audio & haptics
  useEffect(() => {
    if (!restActive) return;
    const t = setInterval(() => {
      setRest((r) => {
        if (r == null || r <= 1) {
          soundFx.chime();
          soundFx.vibrate([120, 60, 180]);
          return null;
        }
        if (r <= 4 && r > 1) {
          soundFx.beep(587, 0.08);
          soundFx.vibrate(40);
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [restActive]);

  const finish = useCallback(() => {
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
            sets: setDetails[e.slug] ?? [],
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
  }, [dayIndex, done, exercises, router, setDetails]);

  // Load entries belong to one exercise, so they never carry over to the next
  const goToExercise = useCallback((idx: number) => {
    setExIdx(idx);
    setActiveFrame(undefined);
    setCycling(true);
    setCurrentKg("");
    setCurrentReps("");
    setEntryError(null);
    setError(null);
  }, []);

  const landSet = useCallback(() => {
    if (!ex) return;
    if (completed >= ex.sets) {
      if (exIdx < exercises.length - 1) {
        goToExercise(exIdx + 1);
        setRest(null);
      } else {
        finish();
      }
      return;
    }
    const next = completed + 1;
    const entry = parseSetEntry(next, currentKg, currentReps, ex.reps);
    if (!entry.ok) {
      setEntryError(entry.error);
      setShowLogSheet(true);
      return;
    }
    const { log } = entry;
    setEntryError(null);
    setDone((d) => ({ ...d, [ex.slug]: next }));

    // Record optional set log if entered
    if (log) {
      setSetDetails((prev) => ({
        ...prev,
        [ex.slug]: [...(prev[ex.slug] ?? []), log],
      }));
    }

    soundFx.beep(660, 0.12);
    soundFx.vibrate(60);

    if (next < ex.sets) {
      setRest(ex.restSeconds ?? DEFAULT_REST_SECONDS);
    } else {
      setRest(null);
    }
  }, [completed, currentKg, currentReps, ex, exIdx, exercises.length, finish, goToExercise]);

  function resetSets() {
    if (!ex) return;
    setDone((d) => ({ ...d, [ex.slug]: 0 }));
    setSetDetails((d) => ({ ...d, [ex.slug]: [] }));
    setRest(null);
  }

  // Keyboard shortcut listener (Space = Set / Pause, Arrow keys = Navigation)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      // Space presses a focused accordion, the warm-up offer, or any warm-up button
      const ownSpace = phase === "warmup" ? "summary, button" : "summary, [data-warmup-offer]";
      if (e.code === "Space" && e.target instanceof Element && e.target.closest(ownSpace)) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (phase === "workout") {
          landSet();
        } else if (phase === "warmup") {
          setWarmupRunning((r) => !r);
        }
      } else if (e.code === "ArrowRight") {
        if (phase === "workout" && exIdx < exercises.length - 1) {
          goToExercise(exIdx + 1);
        }
      } else if (e.code === "ArrowLeft") {
        if (phase === "workout" && exIdx > 0) {
          goToExercise(exIdx - 1);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exIdx, exercises.length, goToExercise, landSet, phase]);

  // ==================== OPTIONAL WARM-UP ====================
  if (phase === "warmup" && currentWarmup) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="label-mono text-ink-2">Day {dayNumber} warm-up</p>
            <p className="text-lg leading-snug font-semibold text-ink">{focus}</p>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={toggleSound}
              className="press flex h-10 w-10 shrink-0 items-center justify-center border border-hairline bg-card text-ink"
              aria-label={soundOn ? "Mute audio cues" : "Unmute audio cues"}
            >
              {soundOn ? <IconVolume size={14} /> : <IconVolumeMute size={14} />}
            </button>
            <button
              type="button"
              onClick={leaveWarmup}
              className="label-mono py-2 whitespace-nowrap text-ink underline decoration-hairline-strong underline-offset-4 hover:text-ink/70"
            >
              Skip
            </button>
          </div>
        </div>

        <section
          aria-label="Dynamic Warmup Drill"
          className="border border-hairline bg-card"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3">
            <span className="label-mono flex items-center gap-2 whitespace-nowrap text-ink">
              <IconActivity size={14} className="text-ink-2" />
              {currentWarmup.category}
            </span>
            <span className="label-mono whitespace-nowrap text-ink-2">
              {warmupIdx + 1} of {warmups.length}
            </span>
          </div>

          {/* Drill Details */}
          <div className="p-5">
            <h2 className="text-xl leading-tight font-bold tracking-tight text-ink">
              {currentWarmup.name}
            </h2>
            <p className="mt-1.5 text-sm text-ink-2">
              {currentWarmup.target}, {currentWarmup.seconds} seconds
            </p>

            {/* How to perform (Cues) */}
            <div className="mt-6 space-y-3">
              <p className="label-mono text-ink-2">
                How to perform
              </p>
              <ul className="space-y-3 text-sm leading-relaxed">
                {currentWarmup.cues.map((cue, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-ink">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-hairline-strong font-mono text-[11px] font-bold text-ink">
                      {idx + 1}
                    </span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            <details key={warmupIdx} className="group mt-6 border border-hairline bg-paper/60">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-2 text-[13px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <IconFlame size={15} className="shrink-0 text-ink-2" />
                <span className="flex-1">Why this works</span>
                <IconPlus size={14} className="shrink-0 text-ink-2 transition-transform group-open:rotate-45" />
              </summary>
              <p className="px-4 pt-1 pb-4 text-[13px] leading-relaxed text-ink-2">{currentWarmup.why}</p>
            </details>
          </div>

          {/* Countdown Timer */}
          <div className="border-t border-hairline bg-board p-5 text-board-ink">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="text-amber">
                  <IconClock size={22} />
                </span>
                <span className="tnum font-mono text-4xl leading-none font-bold text-amber">
                  {fmt(warmupTimer)}
                </span>
              </div>
              <div className="grid grid-cols-[2fr_1fr_1fr] gap-2">
                <button
                  type="button"
                  onClick={() => setWarmupRunning((r) => !r)}
                  className="press-amber label-mono min-h-11 border border-amber bg-amber px-4 font-bold whitespace-nowrap text-board"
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
                  className="press-amber label-mono min-h-11 border border-board-line px-3 whitespace-nowrap text-board-ink"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => setWarmupTimer(currentWarmup.seconds)}
                  className="press-amber label-mono min-h-11 border border-board-line px-3 whitespace-nowrap text-board-ink"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Warmup Stepper Controls */}
          <div className="flex flex-col gap-5 border-t border-hairline p-5 sm:flex-row sm:items-center sm:justify-between">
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

            <div className="grid grid-cols-2 gap-2 sm:flex">
              {warmupIdx < warmups.length - 1 ? (
                <button
                  type="button"
                  onClick={() => selectWarmup(warmupIdx + 1)}
                  className="press label-mono min-h-12 border border-hairline-strong bg-card px-4 whitespace-nowrap text-ink hover:bg-hairline/10"
                >
                  Next drill
                </button>
              ) : null}
              <button
                type="button"
                onClick={leaveWarmup}
                className="press label-mono min-h-12 border border-ink bg-ink px-4 font-bold whitespace-nowrap text-paper only:col-span-2 hover:bg-ink/90"
              >
                Start workout
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== WORKOUT ====================
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <MetaLine
            className="tnum text-ink-2"
            items={[`Day ${dayNumber}`, `Exercise ${exIdx + 1} of ${exercises.length}`]}
          />
          <p className="text-lg leading-snug font-semibold text-ink">{focus}</p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <button
            type="button"
            onClick={toggleSound}
            className="press flex h-10 w-10 shrink-0 items-center justify-center border border-hairline bg-card text-ink"
            aria-label={soundOn ? "Mute audio cues" : "Unmute audio cues"}
          >
            {soundOn ? <IconVolume size={14} /> : <IconVolumeMute size={14} />}
          </button>
        </div>
      </div>

      {offerWarmup && <WarmupOffer warmups={warmups} onStart={startWarmup} />}

      <section
        aria-label="Current exercise"
        className="border border-hairline bg-card"
      >
        <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3">
          <span className="label-mono whitespace-nowrap text-ink-2">{ex?.equipment}</span>
          
          {/* Frame Stepper / Scrubber Controls */}
          {!hasDiagram && hasIllustration(ex?.slug ?? "") && <div className="flex items-center gap-1">
                        {([1, 2, 3] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setActiveFrame(f);
                  setCycling(false);
                }}
                className={`press flex h-9 w-9 items-center justify-center font-mono text-xs border transition-colors ${
                  activeFrame === f && !cycling
                    ? "border-ink bg-ink text-paper"
                    : "border-hairline bg-card text-ink-2 hover:border-hairline-strong"
                }`}
              >
                {f}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setActiveFrame(undefined);
                setCycling((c) => !c);
              }}
              aria-pressed={cycling}
              aria-label={cycling ? "Pause cycling" : "Auto play frames"}
              className="press ml-1 flex h-9 items-center gap-1.5 border border-hairline px-3 text-ink-2 hover:text-ink"
            >
              {cycling ? <IconPause size={10} /> : <IconPlay size={10} />}
              <span className="label-mono">Auto</span>
            </button>
          </div>}
        </div>

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
          {!hasDiagram && <div className="flex justify-center">
            <ExerciseFigure
              slug={ex?.slug ?? ""}
              name={ex?.name ?? ""}
              size={140}
              cycling={cycling}
              activeFrame={activeFrame}
            />
          </div>}
          <div className="min-w-0 flex-1">
            <h2 className="text-xl leading-tight font-bold text-ink">{ex?.name}</h2>
            <p className="label-mono mt-1 text-ink-2">{ex?.muscle}</p>
            <p className="tnum mt-3 font-mono text-3xl font-semibold whitespace-nowrap text-ink">
              {ex?.seconds
                ? `${ex.sets} × ${ex.seconds}s`
                : `${ex?.sets} × ${ex?.reps ?? 10}`}
              {ex?.perSide && <span className="label-mono ml-2 text-ink-2">per side</span>}
            </p>
            {ex?.load && <LoadLine load={ex.load} />}
            {!hasDiagram && ex?.description && (
              <p className="mt-4 border-t border-hairline pt-4 text-sm leading-relaxed text-ink-2">
                {ex.description}
              </p>
            )}
          </div>
        </div>

        {hasDiagram && (
          <div className="px-5 pb-6">
            <ExerciseDiagram slug={ex.slug} name={ex.name} />
          </div>
        )}

        {/* Optional Weight & Rep Logging Section */}
        <div className="border-t border-hairline bg-paper/30 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {setsRemaining && (
              <button
                type="button"
                onClick={() => setShowLogSheet((s) => !s)}
                className="label-mono inline-flex min-h-8 items-center gap-2 whitespace-nowrap text-ink-2 underline decoration-hairline underline-offset-4 hover:text-ink"
              >
                <IconPlus size={12} />
                {showLogSheet ? "Hide weight entry" : "Log weight (optional)"}
              </button>
            )}
            {(setDetails[ex?.slug ?? ""] ?? []).length > 0 && (
              <span className="tnum font-mono text-xs text-ink">
                Logged: {(setDetails[ex?.slug ?? ""] ?? []).map(formatSetLog).join(" · ")}
              </span>
            )}
          </div>

          {showLogSheet && setsRemaining && (
            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-hairline pt-4">
              <div className="space-y-2">
                <label htmlFor="set-weight" className="label-mono block text-ink-2">
                  Set {completed + 1} weight{ex?.load?.pair && ", each"}
                </label>
                <div className="flex items-stretch border border-hairline-strong bg-card">
                  <input
                    id="set-weight"
                    inputMode="decimal"
                    value={currentKg}
                    onChange={(e) => setCurrentKg(e.target.value)}
                    placeholder={ex?.load ? `e.g. ${ex.load.kg}` : "—"}
                    className="tnum min-h-11 w-full min-w-0 bg-transparent px-3 font-mono"
                  />
                  <span className="flex items-center border-l border-hairline px-3 font-mono text-sm text-ink-2">
                    kg
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="set-reps" className="label-mono block text-ink-2">
                  Reps
                </label>
                <input
                  id="set-reps"
                  inputMode="numeric"
                  value={currentReps}
                  onChange={(e) => setCurrentReps(e.target.value)}
                  placeholder={ex?.reps ? String(ex.reps) : "—"}
                  className="tnum min-h-11 w-full min-w-0 border border-hairline-strong bg-card px-3 font-mono"
                />
              </div>
              {entryError && (
                <p role="alert" className="col-span-2 font-mono text-xs text-signal">
                  {entryError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sets Progress Bar & Action */}
        <div className="space-y-4 border-t border-hairline p-5">
          <div className="flex items-center justify-between gap-4">
            <span className="label-mono text-ink-2">Sets</span>
            <div className="flex items-center gap-3">
              <span className="tnum font-mono text-xs font-semibold text-ink">
                {completed} of {ex?.sets} done
              </span>
              {completed > 0 && (
                <button
                  type="button"
                  onClick={resetSets}
                  className="label-mono text-ink-2 underline decoration-hairline hover:text-ink"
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
            className="press w-full border border-ink bg-ink min-h-13 px-4 font-mono text-sm font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink/90 active:scale-[0.99] transition-all"
          >
            {completed < (ex?.sets ?? 1) ? (
              <>
                Finish set {completed + 1}
                <span className="ml-2 hidden font-normal opacity-70 sm:inline">Space</span>
              </>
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

      {rest != null && (
        <RestTimer
          display={fmt(rest)}
          onAdjust={(seconds) => setRest((r) => Math.max(0, (r ?? 0) + seconds))}
          onSet={setRest}
          onSkip={() => setRest(null)}
        />
      )}

      {/* Exercise Navigation Footer */}
      <nav
        aria-label="Exercises"
        className="flex items-center justify-between gap-3"
      >
        <button
          type="button"
          onClick={() => goToExercise(Math.max(0, exIdx - 1))}
          disabled={exIdx === 0}
          className="press label-mono min-h-11 border border-hairline-strong bg-card px-4 text-ink disabled:opacity-40 hover:bg-hairline/10"
        >
          Back
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5" aria-hidden>
          {exercises.map((e, i) => (
            <span
              key={e.slug}
              className={`h-1.5 transition-all ${
                i === exIdx
                  ? "w-5 shrink-0 bg-ink"
                  : (done[e.slug] ?? 0) >= e.sets
                    ? "max-w-3 flex-1 bg-ink/40"
                    : "max-w-3 flex-1 bg-hairline-strong"
              }`}
            />
          ))}
        </div>
        {exIdx < exercises.length - 1 ? (
          <button
            type="button"
            onClick={() => goToExercise(Math.min(exercises.length - 1, exIdx + 1))}
            className="press label-mono inline-flex min-h-11 items-center gap-1.5 border border-hairline-strong bg-card px-4 text-ink hover:bg-hairline/10"
          >
            Next <IconArrowRight size={13} />
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            disabled={pending}
            className="press label-mono min-h-11 whitespace-nowrap border border-ink bg-ink text-paper px-4 hover:bg-ink/90 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Finish"}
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
