"use client";

import { useEffect, useRef } from "react";

export type Stop = {
  day: number;
  kind: "workout" | "rest";
  state: "done" | "today" | "upcoming";
};

export function RouteStrip({ stops }: { stops: Stop[] }) {
  const ref = useRef<HTMLDivElement>(null);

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
    <div
      ref={ref}
      className="overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="list"
      aria-label="28-day training block progress"
    >
      <div className="flex min-w-max items-end px-[40vw] pb-1 md:px-[calc(50%-340px)]">
        {stops.map((s) => (
          <div
            key={s.day}
            role="listitem"
            data-today={s.state === "today"}
            className="flex w-7 flex-col items-center"
            aria-label={`Day ${s.day}: ${s.kind === "rest" ? "rest day" : "workout"}, ${s.state}`}
          >
            <div className="relative flex h-9 w-full items-end justify-center">
              <div className="absolute top-0 right-1/2 left-1/2 h-full border-l border-hairline" />
              <span
                className={`relative z-10 flex items-center justify-center rounded-full border ${
                  s.state === "today"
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
              className={`label-mono mt-0.5 text-[9px] leading-none ${
                s.state === "today" ? "font-semibold text-signal" : "text-ink-2"
              }`}
            >
              {s.kind === "rest" ? "R" : s.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
