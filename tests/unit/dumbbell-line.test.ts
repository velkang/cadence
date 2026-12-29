import { describe, expect, it } from "vitest";
import { exercises as packageExercises } from "@bryllim/workout-guide";
import { allExercises, getExercise, hasIllustration, isAvailableAt } from "@/lib/catalog";
import { exerciseDescription } from "@/lib/descriptions";
import { movementOf } from "@/lib/patterns";
import {
  dayDurationLabel,
  getProgram,
  getProgramPinned,
  programSummary,
  type WorkoutDay,
} from "@/lib/programs";
import { getWarmupForFocus } from "@/lib/warmups";

const SLUG = "dumbbell-line";
const BLOCKS = [1, 2, 3, 4, 5, 6];
const FLOOR_PRESS = "dumbbell-floor-press";

const workoutsIn = (block: number): WorkoutDay[] =>
  getProgram(SLUG, "dumbbells", block)!.days.filter((d): d is WorkoutDay => d.kind === "workout");

const weeklySets = (block: number, week: number, patterns: string[]) =>
  workoutsIn(block)
    .filter((d) => d.week === week)
    .flatMap((d) => d.exercises)
    .filter((e) => patterns.includes(movementOf(e.slug)!.pattern))
    .reduce((n, e) => n + e.sets, 0);

describe("floor press", () => {
  it("is a full exercise that works with dumbbells and no bench", () => {
    const exercise = getExercise(FLOOR_PRESS)!;
    expect(exercise).toMatchObject({ primaryMuscle: "Chest", equipment: "Dumbbell" });
    expect(isAvailableAt("dumbbells", exercise)).toBe(true);
    expect(isAvailableAt("none", exercise)).toBe(false);
    expect(exerciseDescription(FLOOR_PRESS)).toMatch(/floor/i);
    expect(allExercises.map((e) => e.slug)).toContain(FLOOR_PRESS);
    expect(new Set(allExercises.map((e) => e.slug)).size).toBe(packageExercises.length + 1);
  });

  it("is the only exercise without a catalog illustration", () => {
    expect(allExercises.filter((e) => !hasIllustration(e.slug)).map((e) => e.slug)).toEqual([FLOOR_PRESS]);
  });
});

describe("Dumbbell Line", () => {
  it("is offered to anyone with dumbbells, but not without equipment", () => {
    expect(programSummary("dumbbells").map((p) => p.slug)).toContain(SLUG);
    expect(programSummary("home").map((p) => p.slug)).toContain(SLUG);
    expect(programSummary("none").map((p) => p.slug)).not.toContain(SLUG);
  });

  it("trains the full body three times a week with a rest day after each session", () => {
    for (const block of BLOCKS) {
      const { days } = getProgram(SLUG, "dumbbells", block)!;
      for (let week = 0; week < 4; week++) {
        const shape = days.slice(week * 7, week * 7 + 7).map((d) => (d.kind === "workout" ? "W" : "R"));
        expect(shape.join("")).toBe("WRWRWRR");
      }
      for (const day of workoutsIn(block)) {
        const patterns = day.exercises.map((e) => movementOf(e.slug)!.pattern);
        expect(patterns.some((p) => p === "squat" || p === "lunge")).toBe(true);
        expect(patterns.some((p) => p === "hinge" || p === "thrust")).toBe(true);
        expect(patterns.some((p) => p === "push-h")).toBe(true);
        expect(patterns).toContain("pull-h");
      }
    }
  });

  it("gives every major muscle group at least nine sets in training weeks", () => {
    for (const block of BLOCKS) {
      for (const week of [1, 2, 3]) {
        expect(weeklySets(block, week, ["squat", "lunge"])).toBeGreaterThanOrEqual(9);
        expect(weeklySets(block, week, ["hinge", "thrust"])).toBeGreaterThanOrEqual(9);
        expect(weeklySets(block, week, ["push-h"])).toBeGreaterThanOrEqual(9);
        expect(weeklySets(block, week, ["pull-h"])).toBeGreaterThanOrEqual(9);
      }
      expect(weeklySets(block, 4, ["push-h"])).toBeLessThan(weeklySets(block, 1, ["push-h"]));
    }
  });

  it("only uses real exercises that need no bench, without repeats in a day", () => {
    for (const day of BLOCKS.flatMap(workoutsIn)) {
      const slugs = day.exercises.map((e) => e.slug);
      expect(slugs).toHaveLength(7);
      expect(new Set(slugs).size).toBe(slugs.length);
      expect(slugs.filter((s) => !getExercise(s) || !isAvailableAt("dumbbells", getExercise(s)!))).toEqual([]);
      for (const e of day.exercises) {
        const timed = getExercise(e.slug)!.exerciseType === "duration";
        expect(e.seconds !== undefined, e.slug).toBe(timed);
        expect(e.reps !== undefined, e.slug).toBe(!timed);
      }
    }
  });

  it("keeps the main lifts the same all block so weights can be compared", () => {
    for (const block of BLOCKS) {
      const mainLifts = (week: number) =>
        workoutsIn(block).filter((d) => d.week === week).map((d) => d.exercises.slice(0, 4).map((e) => e.slug));
      for (const week of [2, 3, 4]) expect(mainLifts(week)).toEqual(mainLifts(1));
    }
  });

  it("allows longer rests on the main lifts than on accessories", () => {
    for (const day of BLOCKS.flatMap(workoutsIn)) {
      expect(day.exercises.slice(0, 4).every((e) => e.restSeconds! >= 90)).toBe(true);
      expect(day.exercises.at(-1)!.restSeconds).toBe(60);
    }
    expect(dayDurationLabel(workoutsIn(1)[0])).toMatch(/^~(40|45|50|55) MIN$/);
  });

  it("says when reps are per side", () => {
    const all = BLOCKS.flatMap(workoutsIn).flatMap((d) => d.exercises);
    const flagged = new Set(all.filter((e) => e.perSide).map((e) => e.slug));
    const oneSided = all.map((e) => e.slug).filter((s) => /one-arm|single-leg|split-squat|lunge|concentration/.test(s));
    expect([...flagged].sort()).toEqual([...new Set(oneSided)].sort());
  });

  it("is the same for home gyms and on every plan version, and has a warmup", () => {
    const days = getProgram(SLUG, "dumbbells")!.days.filter((d) => d.kind === "workout");
    expect(getProgram(SLUG, "home")!.days.filter((d) => d.kind === "workout")).toEqual(days);
    expect(getProgramPinned(1, SLUG, "dumbbells")!.days).toEqual(getProgram(SLUG, "dumbbells")!.days);
    expect(getWarmupForFocus("full", "dumbbells").length).toBeGreaterThanOrEqual(2);
  });
});
