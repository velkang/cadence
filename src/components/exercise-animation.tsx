"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { Diagram } from "@/lib/diagrams";
import { CYCLE_MS, figureAt, repAt, type Rep } from "@/lib/diagrams/motion";
import { FLOOR, type Figure } from "@/lib/diagrams/rig";
import { FigureDrawing } from "./diagram-figure";
import { IconPause, IconPlay } from "./icons";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
}

/** True while the element is on screen, so nothing runs when it can't be seen. */
function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}

/** Position in the current repetition. Pausing keeps the place. */
function useRep(playing: boolean): Rep {
  const [rep, setRep] = useState<Rep>(() => repAt(0));
  const elapsed = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let last: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      elapsed.current = (elapsed.current + (last === null ? 0 : Math.min(now - last, 100))) % CYCLE_MS;
      last = now;
      const next = repAt(elapsed.current);
      setRep((current) => (current.t === next.t && current.direction === next.direction ? current : next));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  return rep;
}

/** The highest point of the whole movement, with room for a dumbbell. */
function highest(figures: readonly Figure[]): number {
  return Math.floor(Math.min(...figures.flatMap((f) => [f.head, ...f.arms.flat(), ...f.legs.flat(), ...f.hands].map(([, y]) => y))) - 18);
}

/** One repetition after another, moving smoothly between the start and finish positions. */
export function ExerciseAnimation({ diagram }: { diagram: Diagram }) {
  const { start, finish, motion, grip, finishGrip = grip, prop } = diagram;
  const [from, to] = motion ?? [start, finish];
  const box = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(box);
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;
  const { t, direction } = useRep(playing && onScreen);
  const top = useMemo(
    () => highest(Array.from({ length: 11 }, (_, i) => figureAt(from, to, i / 10))),
    [from, to],
  );
  const angle =
    typeof grip.angle === "number" && typeof finishGrip.angle === "number"
      ? grip.angle + (finishGrip.angle - grip.angle) * t
      : (t < 0.5 ? grip : finishGrip).angle;

  return (
    <div ref={box} className="relative border border-hairline bg-card px-4 pt-4 pb-2">
      <svg viewBox={`0 ${top} 160 ${FLOOR + 8 - top}`} className="mx-auto block max-h-52 w-full sm:max-h-64" aria-hidden>
        <FigureDrawing
          figure={figureAt(from, to, t, direction)}
          front={from.view === "front"}
          grip={{ ...grip, angle }}
          prop={prop}
        />
      </svg>
      <button
        type="button"
        onClick={() => setChoice(!playing)}
        aria-label={playing ? "Pause the movement" : "Play the movement"}
        className="press absolute top-0 right-0 flex h-11 w-11 items-center justify-center text-ink-2 hover:text-ink"
      >
        {playing ? <IconPause size={16} /> : <IconPlay size={16} />}
      </button>
    </div>
  );
}
