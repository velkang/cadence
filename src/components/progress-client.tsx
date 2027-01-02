"use client";

import { useState } from "react";
import Link from "next/link";
import { IconArrowRight } from "./icons";
import { MetaLine } from "./meta-line";
import { StrengthChart } from "./strength-chart";
import type { StrengthHistory } from "@/lib/strength-change";

export type WeightPoint = {
  kg: number;
  loggedAt: string;
};

export type TrainingBlock = {
  cycleId: string;
  programName: string;
  blockIndex: number;
  completedDays: number;
  startedAt: string;
};

export type ProgressWorkoutDay = {
  dayIndex: number;
  dayNumber: number;
  week: number;
  kind: "workout" | "rest";
  focus: string;
  isCompleted: boolean;
  isToday: boolean;
  /** The next workout, open early from a rest day */
  isOpen: boolean;
  completedAt?: string;
};

export function ProgressClient({
  weights,
  heightCm,
  completedDayIndexes,
  cycles,
  programName,
  totalBlockDays = 28,
  days,
  strength,
}: {
  weights: WeightPoint[];
  heightCm: number | null;
  completedDayIndexes: number[];
  cycles: TrainingBlock[];
  programName: string;
  totalBlockDays?: number;
  days: ProgressWorkoutDay[];
  strength: StrengthHistory[];
}) {
  const [hoveredPoint, setHoveredPoint] = useState<{
    x: number;
    y: number;
    kg: number;
    date: string;
    delta: number;
  } | null>(null);

  const kgs = weights.map((w) => w.kg);
  const first = kgs[0];
  const latest = kgs[kgs.length - 1];
  const delta = kgs.length > 1 ? latest - first : null;
  const completedCount = completedDayIndexes.length;
  const adherence = Math.round((completedCount / totalBlockDays) * 100);

  // SVG dimensions for trend chart
  const svgWidth = 560;
  const svgHeight = 110;
  const paddingX = 16;
  const paddingY = 14;

  const minKg = Math.min(...(kgs.length ? kgs : [70]));
  const maxKg = Math.max(...(kgs.length ? kgs : [70]));
  const span = Math.max(maxKg - minKg, 0.8);

  const points = weights.map((w, i) => {
    const x =
      weights.length === 1
        ? svgWidth / 2
        : paddingX + (i / (weights.length - 1)) * (svgWidth - paddingX * 2);
    const y =
      svgHeight -
      paddingY -
      ((w.kg - minKg) / span) * (svgHeight - paddingY * 2);
    return {
      x,
      y,
      kg: w.kg,
      date: new Date(w.loggedAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
      }),
      delta: w.kg - first,
    };
  });

  const trainedBlocks = cycles.filter((c) => c.completedDays > 0).reverse();
  const polylineStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="pb-2">
        <h1 className="expanded text-[clamp(1.5rem,8vw,1.875rem)] leading-tight font-extrabold uppercase tracking-tight text-ink">
          Progress
        </h1>
        <p className="mt-2 text-sm text-ink-2">{programName}: your workouts and body weight.</p>
      </header>

      {/* Interactive Body Weight Trend Card */}
      <section aria-label="Body weight trend" className="border border-hairline bg-card p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="label-mono text-ink-2">Body weight</h2>
          {delta != null && (
            <p className="tnum font-mono text-sm">
              <span className={delta <= 0 ? "text-ink font-semibold" : "text-ink font-semibold"}>
                {delta > 0 ? "+" : ""}
                {delta.toFixed(1)} kg
              </span>
              <span className="ml-1 text-ink-2">net shift</span>
            </p>
          )}
        </div>

        <div className="mt-2 flex items-baseline gap-3">
          <p className="tnum font-mono text-4xl font-extrabold text-ink">
            {latest ?? "—"}
            <span className="ml-1 text-base font-normal text-ink-2">kg</span>
          </p>
          {hoveredPoint && (
            <div className="label-mono border border-hairline bg-paper px-2.5 py-1 text-xs text-ink">
              {hoveredPoint.date}: <strong className="font-mono font-bold">{hoveredPoint.kg.toFixed(1)} kg</strong> (
              {hoveredPoint.delta >= 0 ? `+${hoveredPoint.delta.toFixed(1)}` : hoveredPoint.delta.toFixed(1)} kg)
            </div>
          )}
        </div>

        {weights.length > 1 ? (
          <div className="relative mt-4">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full overflow-visible"
              role="img"
              aria-label={`Weight trend across ${weights.length} entries`}
            >
              {/* Baseline */}
              <line
                x1="0"
                y1={svgHeight - 10}
                x2={svgWidth}
                y2={svgHeight - 10}
                className="stroke-hairline"
                strokeWidth="1"
              />

              {/* Trend Polyline */}
              <polyline
                points={polylineStr}
                fill="none"
                className="stroke-ink"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data points */}
              {points.map((p, i) => {
                const isLast = i === points.length - 1;
                const isHovered = hoveredPoint?.date === p.date && hoveredPoint?.kg === p.kg;

                return (
                  <g
                    key={i}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPoint(p)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 6 : isLast ? 4.5 : 3}
                      className={`${
                        isHovered
                          ? "fill-signal stroke-paper stroke-2"
                          : isLast
                            ? "fill-signal"
                            : "fill-ink"
                      } transition-all`}
                    />
                    {/* Wider hit zone for touch */}
                    <circle cx={p.x} cy={p.y} r={16} fill="transparent" />
                  </g>
                );
              })}
            </svg>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-2">
            {weights.length === 0 ? "No weigh-ins yet." : "Add a second weigh-in to see your trend."}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-ink-2">
          <span className="label-mono">
            {weights.length} {weights.length === 1 ? "entry" : "entries"} on record
          </span>
          {heightCm != null && <span className="label-mono">Height: {Math.round(heightCm)} cm</span>}
        </div>
      </section>

      <StrengthChart history={strength} />

      {/* 28-Day Departure Punch Matrix (4 Weeks × 7 Days) */}
      <section aria-label="Departure punch grid" className="border border-hairline bg-card p-5">
        <h2 className="label-mono text-ink-2">This block</h2>
        <p className="condensed mt-1 text-xl font-bold uppercase text-ink">
          {completedCount} of {totalBlockDays} days done ({adherence}%)
        </p>

        {/* 4-Week Grid */}
        <div className="mt-5 space-y-2.5">
          {[1, 2, 3, 4].map((weekNum) => {
            const weekDays = days.filter((d) => d.week === weekNum);
            return (
              <div key={weekNum} className="flex items-center gap-2">
                <span className="label-mono w-8 shrink-0 whitespace-nowrap text-ink-2">
                  <span className="sr-only">Week </span>
                  <span aria-hidden>Wk</span> {weekNum}
                </span>
                <div className="grid flex-1 grid-cols-7 gap-1.5">
                  {weekDays.map((d) => {
                    const isDone = d.isCompleted;
                    const isToday = d.isToday;
                    const isRest = d.kind === "rest";

                    return (
                      <Link
                        key={d.dayIndex}
                        href={isDone || isToday || d.isOpen ? `/workout/${d.dayIndex}` : "#"}
                        aria-label={`Day ${d.dayNumber}: ${d.focus} (${isDone ? "Completed" : isToday ? "Today" : d.isOpen ? "Open now" : "Upcoming"})`}
                        className={`group relative flex h-10 flex-col items-center justify-center border transition-all ${
                          isToday
                            ? "border-signal bg-signal/10 ring-1 ring-signal"
                            : isDone
                              ? "border-ink bg-ink text-paper"
                              : "border-hairline bg-paper/40 text-ink-2 hover:border-hairline-strong"
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-bold leading-none ${
                            isDone ? "text-paper" : isToday ? "text-signal" : "text-ink"
                          }`}
                        >
                          {isDone ? "✓" : isRest ? "R" : d.dayNumber}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-hairline pt-4 font-mono text-xs text-ink-2">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 bg-ink inline-block" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 bg-signal inline-block" /> Today
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 border border-hairline bg-paper/40 inline-block" /> Upcoming
          </span>
        </div>
      </section>

      {trainedBlocks.length > 0 && (
        <section aria-label="Your blocks">
          <h2 className="label-mono text-ink-2">Your blocks</h2>
          <ul className="mt-4 space-y-3">
            {trainedBlocks.map((c) => (
              <li key={c.cycleId} className="flex items-center gap-5 border border-hairline bg-card p-5">
                <span className="expanded text-2xl leading-none font-black text-ink">
                  <span className="sr-only">Block </span>
                  {c.blockIndex}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15px] leading-snug font-semibold text-ink">{c.programName}</h3>
                  <MetaLine
                    className="mt-1 text-ink-2"
                    items={[
                      `${c.completedDays} ${c.completedDays === 1 ? "day" : "days"} done`,
                      `From ${new Date(c.startedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`,
                    ]}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Workout History List */}
      <section aria-label="Completed workouts in current block">
        <h2 className="label-mono text-ink-2">Workouts in this block</h2>
        {completedCount === 0 ? (
          <p className="mt-3 text-sm text-ink-2">
            Nothing here yet. Today&apos;s workout is on the Today page.
          </p>
        ) : (
          <ul className="mt-3 border-t border-hairline divide-y divide-hairline">
            {completedDayIndexes.map((idx) => {
              const day = days.find((d) => d.dayIndex === idx);
              return (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-4 py-4 hover:bg-card transition-colors"
                >
                  <span className="tnum w-16 font-mono text-sm font-bold text-ink">
                    Day {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] text-ink font-medium">
                    {day?.focus ?? "Workout Session"}
                  </span>
                  <Link
                    href={`/workout/${idx}`}
                    className="label-mono inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-ink underline decoration-hairline hover:text-signal"
                  >
                    View Log <IconArrowRight size={11} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
