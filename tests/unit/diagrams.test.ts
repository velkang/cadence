import { describe, expect, it } from "vitest";
import { allExercises, getExercise, isAvailableAt } from "@/lib/catalog";
import { DIAGRAMS, getDiagram } from "@/lib/diagrams";
import { CYCLE_MS, figureAt, repAt } from "@/lib/diagrams/motion";
import { FLOOR, overreach, solveLimb, solvePose, topOf, type Figure } from "@/lib/diagrams/rig";

const entries = Object.entries(DIAGRAMS);

describe("limb solver", () => {
  it("keeps limb lengths and bends to the chosen side", () => {
    const [from, left, to] = solveLimb([0, 0], [0, 30], 20, 20, 1);
    const [, right] = solveLimb([0, 0], [0, 30], 20, 20, -1);
    expect(Math.hypot(left[0] - from[0], left[1] - from[1])).toBeCloseTo(20);
    expect(Math.hypot(to[0] - left[0], to[1] - left[1])).toBeCloseTo(20);
    expect(left[0]).toBeCloseTo(-right[0]);
  });

  it("stops at full stretch when the target is too far", () => {
    const [, , end] = solveLimb([0, 0], [100, 0], 20, 20, 1);
    expect(end[0]).toBeCloseTo(40, 0);
  });
});

describe("exercise diagrams", () => {
  it("cover every dumbbell exercise that needs only dumbbells", () => {
    const needed = allExercises.filter((e) => e.equipment === "Dumbbell" && isAvailableAt("dumbbells", e));
    expect(needed.map((e) => e.slug).filter((slug) => !getDiagram(slug))).toEqual([]);
  });

  it("belong to real exercises", () => {
    expect(entries.map(([slug]) => slug).filter((slug) => !getExercise(slug))).toEqual([]);
    expect(getDiagram("not-an-exercise")).toBeUndefined();
  });

  it.each(entries)("%s has reachable poses inside the picture", (_, { start, finish }) => {
    for (const pose of [start, finish]) {
      expect.soft(overreach(pose)).toBeLessThan(3);
      const { head, arms, legs } = solvePose(pose);
      for (const [x, y] of [head, ...arms.flat(), ...legs.flat()]) {
        expect.soft(x).toBeGreaterThan(5);
        expect.soft(x).toBeLessThan(155);
        expect.soft(y).toBeLessThanOrEqual(FLOOR);
      }
    }
    expect(topOf([start, finish])).toBeLessThan(FLOOR - 60);
  });

  it.each(entries)("%s shows a real change between start and finish", (_, { start, finish }) => {
    const before = solvePose(start);
    const after = solvePose(finish);
    const moved = [[before.hip, after.hip], [before.hands[0], after.hands[0]], [before.legs[0][2], after.legs[0][2]]];
    expect(Math.max(...moved.map(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1])))).toBeGreaterThan(7);
  });
});

describe("moving figures", () => {
  const STEPS = 40;
  const joints = (f: Figure) => [f.head, f.hip, f.shoulder, ...f.arms.flat(), ...f.legs.flat(), ...f.hands];
  const bones = (f: Figure) =>
    [...f.arms, ...f.legs].flatMap(([a, b, c]) => [Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1])]);

  it.each(entries)("%s moves smoothly without stretching or leaving the picture", (_, diagram) => {
    const [from, to] = diagram.motion ?? [diagram.start, diagram.finish];
    const frames = Array.from({ length: STEPS + 1 }, (_, i) => figureAt(from, to, i / STEPS));
    const ends = [solvePose(from), solvePose(to)];
    [frames[0], frames[STEPS]].forEach((frame, i) => {
      joints(frame).forEach((p, j) => {
        expect.soft(p[0]).toBeCloseTo(joints(ends[i])[j][0], 1);
        expect.soft(p[1]).toBeCloseTo(joints(ends[i])[j][1], 1);
      });
    });
    frames.forEach((frame, i) => {
      // From the front, a leg may look shorter as the knee comes forward, but never longer.
      const front = from.view === "front";
      bones(frame).forEach((length, j) => {
        const isLeg = j >= 4;
        const full = Math.max(bones(ends[0])[j], bones(ends[1])[j]);
        if (front && isLeg) {
          expect.soft(length).toBeLessThan(full + 1.5);
          expect.soft(length).toBeGreaterThan(18);
        } else expect.soft(length).toBeCloseTo(bones(ends[0])[j], 0);
      });
      for (const [x, y] of joints(frame)) {
        expect.soft(x).toBeGreaterThan(5);
        expect.soft(x).toBeLessThan(155);
        expect.soft(y).toBeLessThanOrEqual(FLOOR);
      }
      if (i === 0) return;
      const before = joints(frames[i - 1]);
      const jump = Math.max(...joints(frame).map(([x, y], j) => Math.hypot(x - before[j][0], y - before[j][1])));
      expect.soft(jump, `step ${i}`).toBeLessThan(9);
    });
  });

  it.each(entries)("%s keeps planted feet still in both directions", (_, diagram) => {
    const [from, to] = diagram.motion ?? [diagram.start, diagram.finish];
    for (const i of [0, 1] as const) {
      const [a, b] = [from.feet[i], to.feet[i]];
      const travel = Math.hypot(a[0] - b[0], a[1] - b[1]);
      expect.soft(travel === 0 || travel > 12, `foot ${i} shifts by ${travel}`).toBe(true);
      if (travel > 0) continue;
      for (const direction of [1, -1] as const) for (const t of [0.25, 0.5, 0.75]) {
        expect.soft(figureAt(from, to, t, direction).legs[i][2][1]).toBeCloseTo(a[1], 0);
      }
    }
  });

  it("lifts the foot that steps, both out and back", () => {
    const { start, finish } = DIAGRAMS["reverse-lunge"];
    for (const direction of [1, -1] as const) {
      const { legs } = figureAt(start, finish, 0.5, direction);
      expect(legs[0][2][1]).toBeCloseTo(start.feet[0][1], 0);
      expect(legs[1][2][1]).toBeLessThan(start.feet[1][1] - 4);
    }
  });

  /** How far a knee sits from the straight line between hip and foot. */
  const kneeBend = ([hip, knee, foot]: Figure["legs"][number]) => {
    const [dx, dy] = [foot[0] - hip[0], foot[1] - hip[1]];
    return Math.abs(dx * (knee[1] - hip[1]) - dy * (knee[0] - hip[0])) / Math.hypot(dx, dy);
  };
  const TIMES = [0, 0.2, 0.4, 0.6, 0.8, 1];

  it("keeps the trailing leg straight all the way through a lateral lunge", () => {
    const { start, finish } = DIAGRAMS["dumbbell-lateral-lunge"];
    for (const t of TIMES) expect.soft(kneeBend(figureAt(start, finish, t).legs[1]), `at ${t}`).toBeLessThan(6);
  });

  it("never splays the knees in a curtsy lunge", () => {
    const { start, finish } = DIAGRAMS["dumbbell-curtsy-lunge"];
    for (const t of TIMES) for (const leg of figureAt(start, finish, t).legs) {
      expect.soft(kneeBend(leg), `at ${t}`).toBeLessThan(11);
    }
  });

  it.each(["reverse-lunge", "walking-lunge"])("%s steps before it sinks", (slug) => {
    const { start, finish } = DIAGRAMS[slug];
    const { legs, hip } = figureAt(start, finish, 0.4);
    const foot = Math.abs(start.feet[0][0] - finish.feet[0][0]) > 12 ? 0 : 1;
    const stepped = (legs[foot][2][0] - start.feet[foot][0]) / (finish.feet[foot][0] - start.feet[foot][0]);
    const sunk = (hip[1] - start.hip[1]) / (finish.hip[1] - start.hip[1]);
    expect(stepped).toBeGreaterThan(sunk + 0.15);
  });

  it("repeats: rests at the start, reaches the finish, then returns", () => {
    expect(repAt(0).t).toBe(0);
    expect(repAt(1700).t).toBe(1);
    expect(repAt(CYCLE_MS - 1).t).toBeCloseTo(0, 2);
    expect(repAt(CYCLE_MS + 100)).toEqual(repAt(100));
    expect(repAt(2500).direction).toBe(-1);
  });
});
