import { solvePose, type Figure, type Limb, type Point, type Pose } from "./rig";

type Pair = readonly [Point, Point];

const FLOOR_FOOT = 140;
const STEP_HEIGHT = 7;
const STEP_MIN = 12;
const STEP_LEAD = 1.8;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPoint = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const mixPair = (a: Pair, b: Pair, t: number): Pair => [mixPoint(a[0], b[0], t), mixPoint(a[1], b[1], t)];
const moved = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5;

/** Turns one bone the short way round, keeping its length. */
function turnBone(a: Pair, b: Pair, from: Point, t: number): Point {
  const angle = ([p, q]: Pair) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const length = ([p, q]: Pair) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const start = angle(a);
  const difference = angle(b) - start;
  const turn = Math.atan2(Math.sin(difference), Math.cos(difference));
  const reach = mix(length(a), length(b), t);
  return [from[0] + Math.cos(start + turn * t) * reach, from[1] + Math.sin(start + turn * t) * reach];
}

/** Swings a free arm or leg by its joints, so hands travel in arcs. */
function swing(a: Limb, b: Limb, root: Point, t: number): Limb {
  const joint = turnBone([a[0], a[1]], [b[0], b[1]], root, t);
  return [root, joint, turnBone([a[1], a[2]], [b[1], b[2]], joint, t)];
}

/** Which foot steps. When both travel equally, as in walking, it is the one going forward. */
function steppingFoot(start: Pose, finish: Pose, direction: 1 | -1): 0 | 1 | null {
  const travel = [0, 1].map((i) => finish.feet[i][0] - start.feet[i][0]);
  const [first, second] = travel.map(Math.abs);
  if (Math.max(first, second) < STEP_MIN) return null;
  if (Math.abs(first - second) < 1) return travel[0] * direction > 0 ? 0 : 1;
  return first > second ? 0 : 1;
}

function stepFeet(start: Pose, finish: Pose, t: number, direction: 1 | -1): Pair {
  const stepping = steppingFoot(start, finish, direction);
  const lunging = start.feet.some((foot, i) => !moved(foot, finish.feet[i]));
  // In a lunge the foot travels ahead of the body, so the hips sink onto a leg that is already out.
  const ahead = lunging ? 1 - (1 - t) ** STEP_LEAD : t;
  const place = (i: 0 | 1): Point => {
    if (i !== stepping) return mixPoint(start.feet[i], finish.feet[i], t);
    const [x, y] = mixPoint(start.feet[i], finish.feet[i], ahead);
    return [x, y - Math.sin(Math.PI * ahead) * STEP_HEIGHT];
  };
  return [place(0), place(1)];
}

/**
 * The hips ride on the planted leg: its shin and thigh turn, and that carries the body.
 * When both feet travel, as in walking, the hips rise slightly as the legs pass.
 */
function hipAt(start: Pose, finish: Pose, a: Figure, b: Figure, t: number): Point {
  const planted = ([0, 1] as const).find((i) => !moved(start.feet[i], finish.feet[i]));
  if (start.view === "front") return mixPoint(start.hip, finish.hip, t);
  if (planted === undefined) {
    const [x, y] = mixPoint(start.hip, finish.hip, t);
    return [x, y - Math.sin(Math.PI * t) * 2];
  }
  const [hipA, kneeA, ankle] = a.legs[planted];
  const [hipB, kneeB, ankleB] = b.legs[planted];
  const knee = turnBone([ankle, kneeA], [ankleB, kneeB], ankle, t);
  return turnBone([kneeA, hipA], [kneeB, hipB], knee, t);
}

/** From the front, a bending knee comes towards the viewer, so it is placed between its two ends. */
function frontLeg(a: Limb, b: Limb, hip: Point, shift: Point, t: number): Limb {
  const [kneeX, kneeY] = mixPoint(a[1], b[1], t);
  const [footX, footY] = mixPoint(a[2], b[2], t);
  return [hip, [kneeX + shift[0] / 2, kneeY + shift[1] / 2], [footX + shift[0], footY + shift[1]]];
}

/** The figure part-way through a movement: 0 is the start and 1 is the finish. */
export function figureAt(start: Pose, finish: Pose, t: number, direction: 1 | -1 = 1): Figure {
  const near = t < 0.5 ? start : finish;
  const [a, b] = [solvePose(start), solvePose(finish)];
  const feet = stepFeet(start, finish, t, direction);
  const between = solvePose({
    ...near,
    hip: hipAt(start, finish, a, b, t),
    lean: mix(start.lean ?? 0, finish.lean ?? 0, t),
    headLean: mix(start.headLean ?? start.lean ?? 0, finish.headLean ?? finish.lean ?? 0, t),
    shrug: mix(start.shrug ?? 0, finish.shrug ?? 0, t),
    hands: mixPair(start.hands, finish.hands, t),
    feet,
  });
  const arm = (i: 0 | 1) =>
    moved(start.hands[i], finish.hands[i]) ? swing(a.arms[i], b.arms[i], between.arms[i][0], t) : between.arms[i];
  const leg = (i: 0 | 1): Limb => {
    const [hip] = between.legs[i];
    if (start.view === "front") {
      const [x, y] = mixPoint(start.feet[i], finish.feet[i], t);
      return frontLeg(a.legs[i], b.legs[i], hip, [feet[i][0] - x, feet[i][1] - y], t);
    }
    const raised = Math.min(start.feet[i][1], finish.feet[i][1]) < FLOOR_FOOT;
    return raised ? swing(a.legs[i], b.legs[i], hip, t) : between.legs[i];
  };
  const arms = [arm(0), arm(1)] as const;
  const legs = [leg(0), leg(1)] as const;
  const follow = (end: Point, from: Pair, to: Pair): Point =>
    [0, 1].map((k) => end[k] + mix(from[1][k] - from[0][k], to[1][k] - to[0][k], t)) as unknown as Point;
  const hand = (i: 0 | 1) => follow(arms[i][2], [a.arms[i][2], a.hands[i]], [b.arms[i][2], b.hands[i]]);
  const toe = (i: 0 | 1) => follow(legs[i][2], [a.legs[i][2], a.toes[i]], [b.legs[i][2], b.toes[i]]);
  return { ...between, arms, legs, hands: [hand(0), hand(1)], toes: [toe(0), toe(1)] };
}

const PHASES = { rest: 500, lift: 1100, hold: 500, lower: 1500 } as const;
export const CYCLE_MS = PHASES.rest + PHASES.lift + PHASES.hold + PHASES.lower;

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

export type Rep = { t: number; direction: 1 | -1 };

/** Where a repetition is at a given time: pause, move, pause, then return more slowly. */
export function repAt(ms: number): Rep {
  const time = ms % CYCLE_MS;
  const top = PHASES.rest + PHASES.lift;
  if (time < PHASES.rest) return { t: 0, direction: 1 };
  if (time < top) return { t: ease((time - PHASES.rest) / PHASES.lift), direction: 1 };
  if (time < top + PHASES.hold) return { t: 1, direction: -1 };
  return { t: ease(1 - (time - top - PHASES.hold) / PHASES.lower), direction: -1 };
}
