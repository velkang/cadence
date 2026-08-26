import { describe, it, expect } from "vitest";
import { PROGRAMS, programSummary, getProgram, resolveDay, dayDurationLabel } from "@/lib/programs";
import { exercises, getExercise } from "@bryllim/workout-guide";

describe("programs", () => {
  it("every program has exactly 30 days", () => {
    for (const p of PROGRAMS) {
      expect(p.days).toHaveLength(30);
      expect(p.days.map((d) => d.day)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    }
  });

  it("every workout day has a nonempty prescription of valid exercise slugs", () => {
    const slugs = new Set(exercises.map((e) => e.slug));
    for (const p of PROGRAMS) {
      for (const day of p.days) {
        if (day.kind !== "workout") continue;
        expect(day.exercises.length).toBeGreaterThan(0);
        for (const ex of day.exercises) {
          expect(slugs.has(ex.slug)).toBe(true);
          expect(getExercise(ex.slug)).not.toBeNull();
          expect(ex.sets).toBeGreaterThan(0);
          if (ex.seconds == null) {
            expect(ex.reps).toBeGreaterThan(0);
          } else {
            expect(ex.seconds).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("rest and workout counts match the summaries", () => {
    for (const p of PROGRAMS) {
      const summary = programSummary().find((s) => s.slug === p.slug)!;
      const train = p.days.filter((d) => d.kind === "workout").length;
      const rest = p.days.filter((d) => d.kind === "rest").length;
      expect(train + rest).toBe(30);
      expect(summary.trainDays).toBe(train);
      expect(summary.restDays).toBe(rest);
    }
  });

  it("generation is deterministic", () => {
    for (const p of PROGRAMS) {
      const rebuilt = getProgram(p.slug)!;
      expect(rebuilt.days).toEqual(p.days);
    }
  });

  it("no exercise repeats within a two-day window where pools allow", () => {
    for (const p of PROGRAMS) {
      const workouts = p.days.filter((d): d is Extract<typeof d, { kind: "workout" }> => d.kind === "workout");
      for (let i = 2; i < workouts.length; i++) {
        const recent = [...workouts[i - 1].exercises, ...workouts[i - 2].exercises].map((e) => e.slug);
        const overlap = workouts[i].exercises.filter((e) => recent.includes(e.slug));
        expect.soft(overlap.length).toBeLessThanOrEqual(1);
      }
    }
  });

  it("resolveDay clamps to the 30-day range", () => {
    const p = getProgram("core-line")!;
    expect(resolveDay(p, -5).day).toBe(1);
    expect(resolveDay(p, 0).day).toBe(1);
    expect(resolveDay(p, 29).day).toBe(30);
    expect(resolveDay(p, 99).day).toBe(30);
  });

  it("duration label estimates minutes only for workout days", () => {
    const p = getProgram("core-line")!;
    const rest = p.days.find((d) => d.kind === "rest")!;
    const workout = p.days.find((d) => d.kind === "workout")!;
    expect(dayDurationLabel(rest)).toBe("—");
    expect(dayDurationLabel(workout)).toMatch(/^~\d+ MIN$/);
  });
});
