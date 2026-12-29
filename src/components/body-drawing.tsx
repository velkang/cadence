import type { ReactNode } from "react";
import {
  FIST, FOOT, FOREARM, HEAD_FRONT, HEAD_SIDE, NECK, PELVIS_FRONT, PELVIS_SIDE, SHIN_FRONT, SHIN_SIDE, SHORTS_LEG,
  THIGH, TORSO_FRONT, TORSO_HINGED, TORSO_SIDE, UPPER_ARM, linePaths, outlinePath, type Bone, type Shape,
} from "@/lib/diagrams/anatomy";
import type { Figure, Limb, Point } from "@/lib/diagrams/rig";

type Part = readonly [Bone, Shape];

const OUTLINE = 1.5;
const DETAIL = 0.85;

/** Parts of one limb share a single outline: all the edges go down first, then the fills cover the seams. */
function Merged({ parts, far }: { parts: readonly Part[]; far?: boolean }) {
  const outlines = parts.map(([bone, shape]) => outlinePath(bone, shape));
  // Limbs on the far side stay plain, so they read as further away.
  const lines = far ? "" : parts.flatMap(([bone, shape]) => linePaths(bone, shape)).join("");
  const edge = far ? "stroke-ink-2" : "stroke-ink";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={outlines.join("")} className={`fill-none ${edge}`} strokeWidth={OUTLINE * 2} />
      {outlines.map((d, i) => <path key={i} d={d} className="fill-card" />)}
      <path d={lines} className={`fill-none ${edge}`} strokeWidth={DETAIL} />
    </g>
  );
}

type Side = 1 | -1;

const armParts = ([shoulder, elbow, wrist]: Limb, side: Side): Part[] => [
  [{ from: elbow, to: wrist, side }, FOREARM],
  [{ from: shoulder, to: elbow, side }, UPPER_ARM],
];

function legParts([hip, knee, ankle]: Limb, toe: Point, side: Side, front: boolean): Part[] {
  const footSide: Side = front && toe[0] < ankle[0] ? -1 : 1;
  return [
    [{ from: ankle, to: toe, side: footSide }, FOOT],
    [{ from: knee, to: ankle, side }, front ? SHIN_FRONT : SHIN_SIDE],
    [{ from: hip, to: knee, side }, THIGH],
  ];
}

const shortsLeg = ([hip, knee]: Limb, side: Side): Part => [{ from: hip, to: knee, side }, SHORTS_LEG];

/** A closed hand, following on from the forearm. */
export function Fist({ limb, hand, side = 1, far }: { limb: Limb; hand: Point; side?: Side; far?: boolean }) {
  const [, elbow, wrist] = limb;
  const bent = Math.hypot(hand[0] - wrist[0], hand[1] - wrist[1]) > 1;
  const [dx, dy] = bent ? [hand[0] - wrist[0], hand[1] - wrist[1]] : [wrist[0] - elbow[0], wrist[1] - elbow[1]];
  const length = Math.hypot(dx, dy) || 1;
  const reach = (n: number): Point => [hand[0] + (dx / length) * n, hand[1] + (dy / length) * n];
  const from = bent ? wrist : reach(-3);
  return (
    <g data-part="hand">
      <Merged far={far} parts={[[{ from, to: reach(2.6), side }, FIST]]} />
    </g>
  );
}

/** Opens the inner edge of the shoulder, so the arm flows into the chest. */
function ShoulderBlend({ limb: [shoulder, elbow], side }: { limb: Limb; side: Side }) {
  const raised = elbow[1] < shoulder[1];
  const [x, y] = [shoulder[0] - side * 4.6, shoulder[1] + (raised ? 3.4 : 1.6)];
  return <ellipse cx={x.toFixed(1)} cy={y.toFixed(1)} rx={3.4} ry={raised ? 4 : 5} className="fill-card" />;
}

function Head({ figure, front }: { figure: Figure; front: boolean }) {
  const bone: Bone = { from: figure.shoulder, to: figure.head, side: front ? 1 : -1 };
  return <Merged parts={[[bone, front ? HEAD_FRONT : HEAD_SIDE]]} />;
}

function FrontBody({ figure, hinged }: { figure: Figure; hinged: boolean }) {
  const { shoulder, hip, head, arms, legs, toes } = figure;
  const torso: Bone = { from: shoulder, to: hip };
  return (
    <>
      <Merged parts={legParts(legs[1], toes[1], 1, true)} />
      <Merged parts={legParts(legs[0], toes[0], -1, true)} />
      <Merged parts={[[torso, hinged ? TORSO_HINGED : TORSO_FRONT], ...(hinged ? [] : [[{ from: shoulder, to: head }, NECK] as Part])]} />
      <Merged parts={[shortsLeg(legs[1], 1), shortsLeg(legs[0], -1), [torso, PELVIS_FRONT]]} />
      <Merged parts={armParts(arms[1], 1)} />
      <Merged parts={armParts(arms[0], -1)} />
      <ShoulderBlend limb={arms[1]} side={1} />
      <ShoulderBlend limb={arms[0]} side={-1} />
      <Head figure={hinged ? { ...figure, shoulder: [head[0], head[1] + 15], head } : figure} front />
    </>
  );
}

function SideBody({ figure, farArm }: { figure: Figure; farArm?: ReactNode }) {
  const { shoulder, hip, head, arms, legs, toes } = figure;
  const torso: Bone = { from: shoulder, to: hip };
  return (
    <>
      <Merged far parts={legParts(legs[1], toes[1], 1, false)} />
      <Merged far parts={[shortsLeg(legs[1], 1)]} />
      {farArm}
      <Merged parts={[[torso, TORSO_SIDE], [{ from: shoulder, to: head, side: -1 }, NECK]]} />
      <Head figure={figure} front={false} />
      <Merged parts={legParts(legs[0], toes[0], 1, false)} />
      <Merged parts={[shortsLeg(legs[0], 1), [torso, PELVIS_SIDE]]} />
      <Merged parts={armParts(arms[0], 1)} />
    </>
  );
}

/** An outlined, muscled body around the figure's joints. A far arm given here rests on the far leg. */
export function BodyDrawing({ figure, front, farArm }: { figure: Figure; front: boolean; farArm?: ReactNode }) {
  const { shoulder, hip } = figure;
  const hinged = front && Math.hypot(shoulder[0] - hip[0], shoulder[1] - hip[1]) < 30;
  return front ? <FrontBody figure={figure} hinged={hinged} /> : <SideBody figure={figure} farArm={farArm} />;
}

export function FarArm({ figure }: { figure: Figure }) {
  return <Merged far parts={armParts(figure.arms[1], 1)} />;
}
