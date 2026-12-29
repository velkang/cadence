import type { ReactNode } from "react";
import type { Diagram } from "@/lib/diagrams";
import { FLOOR, middle, type Figure, type Point } from "@/lib/diagrams/rig";
import type { Grip } from "@/lib/diagrams/types";
import { BodyDrawing, FarArm, Fist } from "./body-drawing";

export const at = (points: readonly Point[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
/** Browsers and servers can differ in the last decimals, so coordinates are rounded. */
const round = (n: number) => Number(n.toFixed(2));

const GHOST = { className: "fill-none stroke-signal", strokeWidth: 1.5, strokeDasharray: "2.5 2.5" };
const SOLID = { className: "fill-card stroke-signal", strokeWidth: 1.6, strokeLinejoin: "round" } as const;

/** An outlined dumbbell, seen from its end or from the side. */
export function Dumbbell({ center, angle, ghost }: { center: Point; angle: Grip["angle"]; ghost?: boolean }) {
  const [x, y] = center.map(round);
  if (angle === "end") {
    return ghost ? (
      <circle cx={x} cy={y} r={7.5} {...GHOST} />
    ) : (
      <g>
        <circle cx={x} cy={y} r={7.6} {...SOLID} />
        <circle cx={x} cy={y} r={5} className="fill-none stroke-signal" strokeWidth={0.8} />
        <circle cx={x} cy={y} r={1.8} className="fill-signal" />
      </g>
    );
  }
  const plate = ghost ? GHOST : SOLID;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${round(angle)})`}>
      {!ghost && <rect x={-7} y={-1.6} width={14} height={3.2} {...SOLID} strokeWidth={1.2} />}
      <rect x={-13} y={-7} width={6.5} height={14} rx={2} {...plate} />
      <rect x={6.5} y={-7} width={6.5} height={14} rx={2} {...plate} />
      {!ghost && <path d="M-10.8 -4.5V4.5M10.8 -4.5V4.5" className="stroke-signal" strokeWidth={0.8} />}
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
  const sideOf = (i: 0 | 1) => (front && i === 0 ? -1 : 1);
  const free = grip.hold === "near";
  // Seen end-on, the plate hides the hand behind it, unless the wrist is what moves.
  const wristBends = Math.hypot(figure.hands[0][0] - figure.arms[0][2][0], figure.hands[0][1] - figure.arms[0][2][1]) > 1;
  const showsHand = (i: 0 | 1) => grip.angle !== "end" || wristBends || (free && i === 1);
  const fist = (i: 0 | 1) =>
    showsHand(i) && <Fist limb={figure.arms[i]} hand={figure.hands[i]} side={sideOf(i)} far={!front && i === 1} />;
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
        {!front && !free && <FarArm figure={figure} />}
        {!front && grip.hold === "each" && <Dumbbell center={weights[1]} angle={grip.angle} />}
        {(front ? free : !free) && fist(1)}
        <BodyDrawing figure={figure} front={front} farArm={free && !front && <><FarArm figure={figure} />{fist(1)}</>} />
        {children}
        {wristBends && fist(0)}
        {(front || grip.hold !== "each" ? weights : weights.slice(0, 1)).map((point, i) => (
          <Dumbbell key={i} center={point} angle={grip.angle} />
        ))}
        {front && !free && fist(1)}
        {!wristBends && fist(0)}
    </>
  );
}
