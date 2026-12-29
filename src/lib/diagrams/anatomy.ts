import type { Point } from "./rig";

/**
 * Body shapes in bone space: `u` runs along the bone (0 to 1) and `v` is the distance to the side.
 * Positive `v` is the front of the body in side views, and the outside of a limb in front views.
 */
type Mark = readonly [u: number, v: number];
export type Bone = { from: Point; to: Point; side?: 1 | -1 };
export type Shape = { outline: readonly Mark[]; lines?: readonly (readonly Mark[])[] };

const place = ({ from, to, side = 1 }: Bone, [u, v]: Mark): Point => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dy) || 1;
  const across = (v * side) / length;
  return [from[0] + dx * u + dy * across, from[1] + dy * u - dx * across];
};

const write = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** A smooth curve through the points. */
function curve(points: readonly Point[], closed: boolean): string {
  const count = points.length;
  const get = (i: number) => (closed ? points[(i + count) % count] : points[Math.max(0, Math.min(count - 1, i))]);
  const segments = Array.from({ length: closed ? count : count - 1 }, (_, i) => {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const first: Point = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const second: Point = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
    return `C${write(first)} ${write(second)} ${write(c)}`;
  });
  return `M${write(points[0])}${segments.join("")}${closed ? "Z" : ""}`;
}

export const outlinePath = (bone: Bone, shape: Shape) => curve(shape.outline.map((m) => place(bone, m)), true);
export const linePaths = (bone: Bone, shape: Shape) =>
  (shape.lines ?? []).map((line) => curve(line.map((m) => place(bone, m)), false));

const mirror = (half: readonly Mark[]): Mark[] => [...half, ...[...half].reverse().map(([u, v]): Mark => [u, -v])];
const bothSides = (line: readonly Mark[]) => [line, line.map(([u, v]): Mark => [u, -v])];

export const UPPER_ARM: Shape = {
  outline: [
    [-0.2, 2], [-0.1, 5.2], [0.12, 6.6], [0.36, 5.6], [0.6, 5.8], [0.85, 4.4], [1.04, 3.2],
    [1.04, -3.2], [0.85, -4.2], [0.55, -5.6], [0.32, -5.2], [0.1, -6], [-0.1, -4.8], [-0.2, -2],
  ],
  lines: [[[0.24, 5.2], [0.46, 1.6], [0.38, -2.8]], [[0.52, 1.2], [0.74, 2.4], [0.92, 1.6]], [[0.6, -3.4], [0.82, -1.8]]],
};
export const FOREARM: Shape = {
  outline: [
    [-0.1, 2.4], [0.02, 3.7], [0.22, 4.8], [0.52, 3.8], [0.85, 2.4], [1.02, 2.2],
    [1.02, -2.2], [0.82, -2.5], [0.5, -3.6], [0.2, -4.4], [0, -3.5], [-0.1, -2.2],
  ],
  lines: [[[0.12, 1.6], [0.36, 1.4], [0.62, 0.4]]],
};
export const THIGH: Shape = {
  outline: [
    [-0.08, 5], [0.12, 8.4], [0.42, 8.8], [0.72, 7], [0.92, 5.6], [1.06, 4],
    [1.06, -3.8], [0.9, -5], [0.6, -7.2], [0.3, -8.4], [0.06, -8], [-0.08, -5],
  ],
  lines: [[[0.52, 3], [0.7, 1.8], [0.84, 0.2]], [[0.66, 5.4], [0.82, 4], [0.92, 1.8]], [[0.96, 3], [1.03, 0.4], [0.97, -2]], [[0.56, -4], [0.8, -2.8]]],
};
export const SHIN_SIDE: Shape = {
  outline: [
    [-0.06, 4], [0.08, 5], [0.4, 4], [0.78, 2.9], [1.02, 2.8],
    [1.02, -2.7], [0.8, -2.9], [0.56, -5.4], [0.32, -7.4], [0.1, -5.8], [-0.06, -3.8],
  ],
  lines: [[[0.14, -1.6], [0.36, -2.8], [0.6, -2]], [[0.2, 2], [0.5, 1.5]]],
};
export const SHIN_FRONT: Shape = {
  outline: [
    [-0.06, 3.6], [0.08, 4.4], [0.32, 5.6], [0.6, 4], [0.82, 2.6], [1.02, 2.6],
    [1.02, -2.4], [0.82, -2.6], [0.62, -3.8], [0.36, -5.2], [0.1, -4.2], [-0.06, -3.4],
  ],
  lines: [[[0.16, 1.8], [0.4, 2.4], [0.62, 1.4]], [[0.18, -1.8], [0.42, -1.8]]],
};
/** A shorts leg, over the top half of the thigh. */
export const SHORTS_LEG: Shape = {
  outline: [[-0.16, 5], [0.05, 8.8], [0.26, 9.2], [0.44, 9], [0.46, 0], [0.42, -8.6], [0.24, -8.8], [0.02, -8.4], [-0.16, -5]],
  lines: [[[0.1, 3], [0.2, 0.5], [0.26, -2.6]], [[0.28, 6], [0.36, 3]]],
};
export const FOOT: Shape = {
  outline: [[-0.36, -3.2], [-0.42, -0.6], [-0.24, 2.4], [0.2, 2.6], [0.62, 0.6], [1.08, -1], [1.2, -2.8], [0.8, -3.6], [0.2, -3.4]],
  lines: [[[0.86, -0.6], [0.92, -2]]],
};
export const FIST: Shape = {
  outline: [[-0.1, 2.6], [0.4, 3.9], [1, 3.4], [1.25, 0.6], [1.1, -2.8], [0.5, -3.6], [-0.1, -2.4]],
  lines: [[[0.5, 2.2], [0.95, 1.8]], [[0.5, 0.2], [1.02, 0]], [[0.5, -1.8], [0.95, -1.7]]],
};

export const TORSO_FRONT: Shape = {
  outline: mirror([[-0.16, 3.6], [-0.07, 6], [-0.02, 12], [0.1, 15.4], [0.3, 14], [0.52, 11.6], [0.74, 9.4], [0.92, 10.2], [1.08, 9]]),
  lines: [
    [[0.08, 0], [0.36, 0]],
    ...bothSides([[0.02, 2], [0.03, 6], [0, 11]]),
    ...bothSides([[0.35, 0.8], [0.39, 5], [0.34, 9.6], [0.24, 11.6]]),
    [[0.42, 0], [0.8, 0]],
    ...bothSides([[0.5, 1], [0.49, 4.6]]),
    ...bothSides([[0.62, 1], [0.61, 4.4]]),
    ...bothSides([[0.42, 5.4], [0.6, 6], [0.8, 4.6]]),
    ...bothSides([[0.46, 10], [0.52, 8]]),
    ...bothSides([[0.55, 9.8], [0.61, 7.8]]),
  ],
};
/** A hinged body seen from the front: mostly shoulders and upper back. */
export const TORSO_HINGED: Shape = {
  outline: mirror([[-0.3, 4], [-0.12, 11], [0.14, 15.2], [0.5, 13.4], [0.85, 10.6], [1.1, 9]]),
  lines: [...bothSides([[0.3, 2], [0.46, 7], [0.36, 11]]), ...bothSides([[0.62, 3], [0.74, 7]])],
};
export const TORSO_SIDE: Shape = {
  outline: [
    [-0.18, 2.6], [-0.04, 4.6], [0.12, 8.4], [0.28, 9.6], [0.4, 8], [0.62, 6.8], [0.86, 7.2], [1.06, 5.6],
    [1.12, -4], [1.02, -8.4], [0.88, -8.2], [0.7, -5.8], [0.48, -7], [0.24, -9], [0.06, -8], [-0.08, -5], [-0.18, -3.2],
  ],
  lines: [
    [[0.4, 1.6], [0.41, 5], [0.34, 8.4]], [[0.52, 6.4], [0.52, 3.2]], [[0.62, 6.2], [0.62, 3]], [[0.73, 6.2], [0.73, 3]],
    [[0.5, 2], [0.66, 1.4], [0.8, 2]], [[0.3, -5.4], [0.5, -4], [0.68, -3]],
  ],
};
export const PELVIS_FRONT: Shape = {
  outline: mirror([[0.8, 9.6], [0.92, 10.8], [1.1, 11.6], [1.2, 5]]),
  lines: [[[0.88, -10], [0.91, 0], [0.88, 10]], [[0.94, 0], [1.12, 0.6]]],
};
export const PELVIS_SIDE: Shape = {
  outline: [[0.8, 7.2], [0.94, 7.8], [1.12, 6], [1.16, -4], [1.06, -9], [0.9, -8.8], [0.8, -7]],
  lines: [[[0.88, 7.2], [0.9, 0], [0.88, -8]]],
};

/** Bone runs from the base of the neck to the middle of the head. */
export const NECK: Shape = { outline: [[-0.2, 6], [0.1, 3.8], [0.5, 3.6], [0.9, 3], [0.9, -3], [0.5, -3.6], [0.1, -3.8], [-0.2, -6]] };
export const HEAD_FRONT: Shape = {
  outline: mirror([[0.5, 1.6], [0.6, 4.4], [0.84, 6], [0.94, 7], [1.12, 6.9], [1.2, 6.5], [1.46, 5.6], [1.62, 2.4]]),
  lines: [...bothSides([[0.86, 6], [1.14, 6.1]])],
};
export const HEAD_SIDE: Shape = {
  outline: [
    [0.5, 5.2], [0.62, 6.4], [0.8, 6.2], [0.92, 7], [1.1, 6.4], [1.34, 6], [1.54, 3.4], [1.64, -1],
    [1.5, -5.8], [1.22, -7.8], [0.94, -7], [0.72, -4.4], [0.62, -1],
  ],
  lines: [[[1.12, -2.6], [1.14, -1], [1, -0.8], [0.9, -1.8], [0.98, -2.8]], [[0.9, -1.4], [0.72, 0.4], [0.62, 3.6]]],
};
