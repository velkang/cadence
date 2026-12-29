import type { ReactNode } from "react";
import type { Diagram } from "@/lib/diagrams";
import { FLOOR, type Figure, type Point } from "@/lib/diagrams/rig";
import type { Grip } from "@/lib/diagrams/types";

export const at = (points: readonly Point[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
/** Browsers and servers can differ in the last decimals, so coordinates are rounded. */
const round = (n: number) => Number(n.toFixed(2));
export const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** Every limb gets a card-coloured edge, so crossing limbs stay readable. */
function Stroke({ points, width, far }: { points: readonly Point[]; width: number; far?: boolean }) {
  const common = { points: at(points), fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <>
      <polyline {...common} className="stroke-card" strokeWidth={width + 3} />
      <polyline {...common} className={far ? "stroke-figure-far" : "stroke-ink"} strokeWidth={width} />
    </>
  );
}

export function Dumbbell({ center, angle, ghost }: { center: Point; angle: Grip["angle"]; ghost?: boolean }) {
  const [x, y] = center.map(round);
  if (angle === "end") {
    return ghost ? (
      <circle cx={x} cy={y} r={7.5} className="fill-none stroke-signal" strokeWidth={1.5} strokeDasharray="2.5 2.5" />
    ) : (
      <g>
        <circle cx={x} cy={y} r={8} className="fill-signal stroke-card" strokeWidth={1.5} />
        <circle cx={x} cy={y} r={2.5} className="fill-card" />
      </g>
    );
  }
  const plate = ghost
    ? { className: "fill-none stroke-signal", strokeWidth: 1.5, strokeDasharray: "2.5 2.5" }
    : { className: "fill-signal stroke-card", strokeWidth: 1 };
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${round(angle)})`}>
      {!ghost && <path d="M-9 0H9" className="stroke-signal" strokeWidth={4} />}
      <rect x={-13} y={-7} width={7} height={14} rx={2} {...plate} />
      <rect x={6} y={-7} width={7} height={14} rx={2} {...plate} />
    </g>
  );
}

export function gripPoints(figure: Figure, { hold }: Grip): Point[] {
  const [first, second] = figure.hands;
  if (hold === "both") return [middle(first, second)];
  return hold === "near" ? [first] : [first, second];
}

/** The floor, any prop, the body and the weights. Children are drawn between body and weights. */
export function FigureDrawing({ figure, front, grip, prop, children }: {
  figure: Figure;
  front: boolean;
  grip: Grip;
  prop?: Diagram["prop"];
  children?: ReactNode;
}) {
  const weights = gripPoints(figure, grip);
  const leg = (i: 0 | 1) => (
    <Stroke points={[...figure.legs[i], figure.toes[i]]} width={8} far={!front && i === 1} />
  );
  const arm = (i: 0 | 1) => (
    <Stroke points={[...figure.arms[i], figure.hands[i]]} width={6.5} far={!front && i === 1} />
  );
  const torso: readonly Point[] = [figure.shoulder, figure.hip];
  return (
    <>
        <path d={`M8 ${FLOOR + 1.5}H152`} className="stroke-hairline-strong" strokeWidth={2} />
        {prop?.kind === "book" && (
          <rect x={prop.at[0] - 8} y={prop.at[1]} width={14} height={FLOOR - prop.at[1]} className="fill-ink-2" />
        )}
        {prop?.kind === "chair" && (
          <path
            d={`M${prop.at[0] - 18} ${prop.at[1]}h32M${prop.at[0] - 15} ${prop.at[1]}V${FLOOR}M${prop.at[0] + 11} ${prop.at[1]}V${FLOOR}`}
            className="fill-none stroke-ink-2"
            strokeWidth={3}
          />
        )}
        {!front && arm(1)}
        {!front && grip.hold === "each" && <Dumbbell center={weights[1]} angle={grip.angle} />}
        {leg(1)}
        {leg(0)}
        {front ? (
          <path
            d={`M${at([[figure.shoulder[0] - 14, figure.shoulder[1] - 1]])} L${at([[figure.shoulder[0] + 14, figure.shoulder[1] - 1]])} L${at([[figure.hip[0] + 8, figure.hip[1]]])} L${at([[figure.hip[0] - 8, figure.hip[1]]])}Z`}
            className="fill-ink stroke-ink"
            strokeWidth={6}
            strokeLinejoin="round"
          />
        ) : (
          <Stroke points={torso} width={15} />
        )}
        <circle cx={round(figure.head[0])} cy={round(figure.head[1])} r={9} className="fill-ink stroke-card" strokeWidth={1.5} />
        {front && arm(1)}
        {arm(0)}
        {children}
        {(front || grip.hold !== "each" ? weights : weights.slice(0, 1)).map((point, i) => (
          <Dumbbell key={i} center={point} angle={grip.angle} />
        ))}
    </>
  );
}
