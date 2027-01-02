"use client";

import { useState } from "react";
import { strengthChange, type StrengthHistory, type StrengthPoint } from "@/lib/strength-change";

const WIDTH = 560;
const HEIGHT = 120;
const PAD_X = 16;
const PAD_Y = 16;
const RECENT_WORKOUTS = 5;
/** Beyond this the dots would run together, so only the latest is drawn. */
const MAX_DOTS = 40;

function formatSet({ kg, reps }: StrengthPoint): string {
  if (kg === null) return `${reps} reps`;
  return reps === null ? `${kg} kg` : `${kg} kg × ${reps}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

function changeText(percent: number, since: string): string {
  if (percent === 0) return `Same as ${since}`;
  return `${percent > 0 ? "Up" : "Down"} ${Math.abs(percent)}% since ${since}`;
}

function TrendLine({ name, points }: { name: string; points: StrengthPoint[] }) {
  const scores = points.map((p) => p.score);
  const low = Math.min(...scores);
  const span = Math.max(...scores) - low || 1;
  const spots = points.map((p, i) => ({
    x: PAD_X + (i / (points.length - 1)) * (WIDTH - PAD_X * 2),
    y: HEIGHT - PAD_Y - ((p.score - low) / span) * (HEIGHT - PAD_Y * 2),
    point: p,
  }));
  const last = spots.length - 1;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="mt-4 w-full overflow-visible"
      role="img"
      aria-label={`${name}: ${formatSet(points[0])} on ${formatDate(points[0].date)}, ${formatSet(points[last])} on ${formatDate(points[last].date)}`}
    >
      <line x1="0" y1={HEIGHT - 4} x2={WIDTH} y2={HEIGHT - 4} className="stroke-hairline" strokeWidth="1" />
      <polyline
        points={spots.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
        fill="none"
        className="stroke-ink"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.length <= MAX_DOTS &&
        spots
          .slice(0, last)
          .map(({ x, y, point }) => <circle key={point.date} cx={x} cy={y} r={3.5} className="fill-ink" />)}
      <circle cx={spots[last].x} cy={spots[last].y} r={5} className="fill-signal" />
    </svg>
  );
}

/** How much stronger each exercise is getting, from the sets logged during workouts. */
export function StrengthChart({ history }: { history: StrengthHistory[] }) {
  const [slug, setSlug] = useState(history[0]?.slug);
  const exercise = history.find((h) => h.slug === slug) ?? history[0];
  return (
    <section aria-label="Strength" className="border border-hairline bg-card p-5">
      <h2 className="label-mono text-ink-2">Strength</h2>
      {exercise ? (
        <ExerciseStrength exercise={exercise} history={history} onSelect={setSlug} />
      ) : (
        <p className="mt-3 text-sm text-ink-2">
          Log your weight or reps during a workout and your progress shows up here.
        </p>
      )}
    </section>
  );
}

function ExerciseStrength({
  exercise: { slug, name, points },
  history,
  onSelect,
}: {
  exercise: StrengthHistory;
  history: StrengthHistory[];
  onSelect: (slug: string) => void;
}) {
  const change = strengthChange(points);
  return (
    <>
      <select
        aria-label="Exercise"
        value={slug}
        onChange={(e) => onSelect(e.target.value)}
        className="mt-3 min-h-11 w-full border border-hairline-strong bg-card px-3 text-sm font-semibold text-ink"
      >
        {history.map((h) => (
          <option key={h.slug} value={h.slug}>
            {h.name}
          </option>
        ))}
      </select>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="tnum font-mono text-2xl font-semibold whitespace-nowrap text-ink">
          {formatSet(points[points.length - 1])}
        </p>
        {change?.newBest && (
          <span className="label-mono bg-signal px-2 py-1 whitespace-nowrap text-paper">New best</span>
        )}
      </div>
      <p className="mt-1 text-[13px] text-ink-2">
        {change
          ? changeText(change.percent, formatDate(points[0].date))
          : "Log it in one more workout to see your trend."}
      </p>
      {change && <TrendLine name={name} points={points} />}
      <ul className="mt-4 divide-y divide-hairline border-t border-hairline">
        {points
          .slice(-RECENT_WORKOUTS)
          .reverse()
          .map((p) => (
            <li key={p.date} className="tnum flex justify-between gap-4 py-2.5 font-mono text-xs">
              <span className="text-ink-2">{formatDate(p.date)}</span>
              <span className="text-ink">{formatSet(p)}</span>
            </li>
          ))}
      </ul>
      <p className="mt-2 text-[13px] leading-snug text-ink-2">
        Best set of each workout. Extra reps count as progress too.
      </p>
    </>
  );
}
