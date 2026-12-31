"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IconArrowRight } from "./icons";

export type Stop = {
  day: number;
  kind: "workout" | "rest";
  state: "done" | "today" | "upcoming";
  /** An upcoming workout that can be started now, from a rest day */
  open?: boolean;
  focus?: string;
  note?: string;
};

export function RouteStrip({ stops }: { stops: Stop[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Stop | null>(null);

  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>("[data-today='true']");
    const wrap = ref.current;
    if (el && wrap) {
      const delta =
        el.getBoundingClientRect().left - wrap.getBoundingClientRect().left;
      wrap.scrollLeft += delta - wrap.clientWidth / 2 + el.offsetWidth / 2;
    }
  }, []);

  return (
    <div className="space-y-3">
      <div
        ref={ref}
        className="overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="list"
        aria-label="28-day training block progress"
      >
        <div className="flex min-w-max items-end pb-1">
          {stops.map((s) => {
            const isToday = s.state === "today";
            const isSelected = selected?.day === s.day;

            return (
              <button
                key={s.day}
                type="button"
                role="listitem"
                data-today={isToday}
                onClick={() => setSelected((prev) => (prev?.day === s.day ? null : s))}
                className="group flex w-9 flex-col items-center focus:outline-none"
                aria-label={`Day ${s.day}: ${s.kind === "rest" ? "rest day" : "workout"}, ${s.state}`}
              >
                <div className="relative flex h-10 w-full items-end justify-center">
                  <div className="absolute top-0 right-1/2 left-1/2 h-full border-l border-hairline" />
                  
                  {isToday && (
                    <span
                      aria-hidden
                      className="beacon-pulse absolute z-0 h-5 w-5 rounded-full bg-signal/25"
                    />
                  )}

                  <span
                    className={`relative z-10 flex items-center justify-center rounded-full border transition-transform group-hover:scale-125 ${
                      isSelected
                        ? "ring-2 ring-ink ring-offset-2 ring-offset-paper"
                        : ""
                    } ${
                      isToday
                        ? "h-4 w-4 border-signal bg-signal"
                        : s.state === "done"
                          ? s.kind === "rest"
                            ? "h-2.5 w-2.5 border-ink-2 bg-ink-2"
                            : "h-2.5 w-2.5 border-ink bg-ink"
                          : s.kind === "rest"
                            ? "h-2.5 w-2.5 border-ink-2 bg-paper"
                            : "h-2.5 w-2.5 border-ink bg-paper"
                    }`}
                  />
                </div>
                <span
                  className={`label-mono mt-1.5 text-[11px] leading-none transition-colors ${
                    isToday
                      ? "font-bold text-signal"
                      : isSelected
                        ? "font-bold text-ink"
                        : "text-ink-2"
                  }`}
                >
                  {s.kind === "rest" ? "R" : s.day}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Day Preview Drawer */}
      {selected && (
        <div className="border border-hairline bg-card p-5">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <span className="label-mono text-ink-2">
                Day {selected.day} · {selected.kind === "rest" ? "Rest & Recovery" : "Workout"}
              </span>
              <p className="mt-0.5 text-sm font-bold uppercase tracking-tight text-ink">
                {selected.focus ?? (selected.kind === "rest" ? "Mobility & Rest" : `Day ${selected.day}`)}
              </p>
            </div>
            <span
              className={`label-mono shrink-0 px-2 py-1 whitespace-nowrap ${
                selected.state === "done"
                  ? "bg-ink/10 text-ink"
                  : selected.state === "today"
                    ? "bg-signal text-paper"
                    : "border border-hairline text-ink-2"
              }`}
            >
              {selected.state === "done"
                ? "Completed"
                : selected.state === "today"
                  ? "Today"
                  : "Upcoming"}
            </span>
          </div>

          {selected.note && (
            <p className="mt-1 text-xs text-ink-2">{selected.note}</p>
          )}

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-hairline pt-4">
            {selected.state === "done" || selected.state === "today" || selected.open ? (
              <Link
                href={`/workout/${selected.day - 1}`}
                className="label-mono inline-flex items-center gap-1 text-xs text-ink underline decoration-hairline-strong underline-offset-4"
              >
                {selected.state === "done" ? "View session log" : selected.open ? "Start workout" : "Go to session"} <IconArrowRight size={12} />
              </Link>
            ) : (
              <span className="label-mono text-[11px] text-ink-2">
                Unlocks when you reach Day {selected.day}
              </span>
            )}
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="label-mono text-ink-2 hover:text-ink"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
