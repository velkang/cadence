import { describe, it, expect } from "vitest";
import { exercises } from "@bryllim/workout-guide";
import { exerciseDescription, EXERCISE_DESCRIPTIONS } from "@/lib/descriptions";

describe("exercise descriptions", () => {
  it("every exercise in the catalog resolves a non-empty description", () => {
    for (const e of exercises) {
      const desc = exerciseDescription(e.slug);
      expect(desc).toBeDefined();
      expect(typeof desc).toBe("string");
      expect(desc.length).toBeGreaterThan(15);
    }
  });

  it("covers major anchor exercises with curated descriptions", () => {
    const sample = [
      "bench-press",
      "squat",
      "deadlift",
      "overhead-press",
      "barbell-row",
      "pull-up",
      "hip-thrust",
      "bulgarian-split-squat",
      "plank",
      "childs-pose",
    ];
    for (const slug of sample) {
      expect(EXERCISE_DESCRIPTIONS[slug]).toBeDefined();
      expect(exerciseDescription(slug)).toBe(EXERCISE_DESCRIPTIONS[slug]);
    }
  });

  it("handles unknown slugs with a sensible fallback", () => {
    const fallback = exerciseDescription("unknown-exercise-xyz");
    expect(fallback).toContain("Follow the illustrated movement sequence");
  });
});
