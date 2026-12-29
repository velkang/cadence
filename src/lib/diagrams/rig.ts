/**
 * A jointed figure for exercise diagrams. A pose places the hips, back, hands and feet,
 * and the elbows and knees are worked out from fixed limb lengths.
 * Units are SVG units: the floor is y = 156 and a standing figure is about 134 tall.
 */
export type Point = readonly [x: number, y: number];

export const FLOOR = 156;
const TORSO = 42;
const UPPER_ARM = 23;
const FOREARM = 22;
const THIGH = 34;
const SHIN = 33;
const NECK = 15;

export type Pose = {
  /** Side views face right. Front views look at the viewer. */
  view: "side" | "front";
  hip: Point;
  /** Back angle in degrees from upright. 90 lies flat with the head to the right. */
  lean?: number;
  /** Head angle, when it differs from the back. */
  headLean?: number;
  /** Shorter back and neck, for a hinged body seen from the front. */
  hinged?: boolean;
  /** How far the shoulders are lifted. */
  shrug?: number;
  /** Near arm first in side views; the viewer's left first in front views. */
  hands: readonly [Point, Point];
  feet: readonly [Point, Point];
  /** Where the weight sits from the wrist, for moves where only the wrist bends. */
  palm?: Point;
  /** Which way each joint points: 1 or -1. */
  elbows?: readonly [1 | -1, 1 | -1];
  knees?: readonly [1 | -1, 1 | -1];
  /** Front views: how far each knee points out to the side. 1 is fully sideways, 0 is towards the viewer. */
  kneeOut?: readonly [number, number];
  /** Foot angles in degrees. 0 points right and 180 points left. */
  toes?: readonly [number, number];
};

export type Limb = readonly [Point, Point, Point];
export type Figure = {
  head: Point;
  shoulder: Point;
  hip: Point;
  arms: readonly [Limb, Limb];
  /** Where each hand holds the weight. */
  hands: readonly [Point, Point];
  legs: readonly [Limb, Limb];
  toes: readonly [Point, Point];
};

export const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const rad = (deg: number) => (deg * Math.PI) / 180;

function along([x, y]: Point, deg: number, length: number): Point {
  return [x + Math.sin(rad(deg)) * length, y - Math.cos(rad(deg)) * length];
}

/** Two-bone limb from `from` towards `to`, bending to the given side. */
export function solveLimb(from: Point, to: Point, a: number, b: number, bend: 1 | -1): Limb {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const distance = Math.hypot(dx, dy) || 0.001;
  const reach = Math.min(Math.max(distance, Math.abs(a - b) + 0.01), a + b - 0.01);
  const [ux, uy] = [dx / distance, dy / distance];
  const end: Point = [from[0] + ux * reach, from[1] + uy * reach];
  const forward = (a * a - b * b + reach * reach) / (2 * reach);
  const side = Math.sqrt(Math.max(0, a * a - forward * forward)) * bend;
  return [from, [from[0] + ux * forward - uy * side, from[1] + uy * forward + ux * side], end];
}

/** How far the pose asks a hand or foot to go beyond what the limb can reach. */
export function overreach(pose: Pose): number {
  const { arms, legs } = solvePose(pose);
  const miss = (limb: Limb, want: Point) => Math.hypot(limb[2][0] - want[0], limb[2][1] - want[1]);
  return Math.max(
    ...arms.map((limb, i) => miss(limb, pose.hands[i])),
    ...legs.map((limb, i) => miss(limb, pose.feet[i])),
  );
}

/** The highest point drawn, leaving room for a dumbbell or number above it. */
export function topOf(poses: readonly Pose[]): number {
  const heights = poses.map(solvePose).flatMap(({ head, arms, legs }) =>
    [head, ...arms.flat(), ...legs.flat()].map(([, y]) => y),
  );
  return Math.floor(Math.min(...heights)) - 24;
}

export function solvePose(pose: Pose): Figure {
  const { hip, lean = 0, view } = pose;
  const shoulder = along(hip, lean, pose.hinged ? 24 : TORSO);
  const head = along(shoulder, pose.headLean ?? lean, pose.hinged ? 2 : NECK);
  const armRoot: Point = [shoulder[0], shoulder[1] - (pose.shrug ?? 0)];
  const front = view === "front";
  const spread = (at: Point, width: number, i: number): Point =>
    front ? [at[0] + (i === 0 ? -width : width), at[1]] : at;
  const elbows = pose.elbows ?? (front ? [1, -1] : [1, 1]);
  const knees = pose.knees ?? (front ? [1, -1] : [-1, -1]);
  const toeAngles = pose.toes ?? (front ? [155, 25] : [0, 0]);
  const arm = (i: 0 | 1) => solveLimb(spread(armRoot, 13, i), pose.hands[i], UPPER_ARM, FOREARM, elbows[i]);
  const leg = (i: 0 | 1): Limb => {
    const [from, knee, to] = solveLimb(spread(hip, 7, i), pose.feet[i], THIGH, SHIN, knees[i]);
    const out = pose.kneeOut?.[i] ?? 1;
    const share = THIGH / (THIGH + SHIN);
    const straight = [0, 1].map((k) => from[k] + (to[k] - from[k]) * share);
    return [from, [straight[0] + (knee[0] - straight[0]) * out, straight[1] + (knee[1] - straight[1]) * out], to];
  };
  const legs = [leg(0), leg(1)] as const;
  const toe = (i: 0 | 1): Point => {
    const [x, y] = legs[i][2];
    return [x + Math.cos(rad(toeAngles[i])) * 10, y + Math.sin(rad(toeAngles[i])) * (front ? 4 : 10)];
  };
  const arms = [arm(0), arm(1)] as const;
  const [px, py] = pose.palm ?? [0, 0];
  const hold = ([, , [x, y]]: Limb): Point => [x + px, y + py];
  return { head, shoulder, hip, arms, hands: [hold(arms[0]), hold(arms[1])], legs, toes: [toe(0), toe(1)] };
}
