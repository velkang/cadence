import { describe, it, expect } from "vitest";
import { getWarmupProtocol, MAX_WARMUPS } from "@/lib/warmups";
import type { MealFocus } from "@/lib/programs";

describe("research-backed dynamic warmups", () => {
  const focuses: MealFocus[] = ["push", "legs", "pull", "core", "full", "rest"];

  it("provides comprehensive dynamic mobility protocols for each session split", () => {
    for (const focus of focuses) {
      const warmups = getWarmupProtocol(focus);
      expect(warmups.length).toBeGreaterThanOrEqual(3);
      for (const w of warmups) {
        expect(w.id).toBeDefined();
        expect(w.name).toBeDefined();
        expect(w.category).toBeDefined();
        expect(w.target).toBeDefined();
        expect(w.seconds).toBeGreaterThanOrEqual(20);
        expect(w.cues.length).toBeGreaterThanOrEqual(2);
        expect(w.why).toBeDefined();
        expect(w.why.length).toBeGreaterThan(20);
      }
    }
  });

  it("never asks for more than three moves", () => {
    expect(MAX_WARMUPS).toBe(3);
    for (const focus of focuses) {
      for (const tier of ["home", "dumbbells"] as const) {
        expect(getWarmupProtocol(focus, tier)).toHaveLength(MAX_WARMUPS);
      }
    }
  });

  it("matches specific anatomical targets to the training day focus", () => {
    const legWarmups = getWarmupProtocol("legs");
    expect(legWarmups.some((w) => w.id === "90-90-hips")).toBe(true);
    expect(legWarmups.some((w) => w.id === "worlds-greatest")).toBe(true);
    expect(legWarmups.some((w) => w.id === "deep-squat-pry")).toBe(true);

    const pushWarmups = getWarmupProtocol("push");
    expect(pushWarmups.some((w) => w.id === "tspine-rotations")).toBe(true);
    expect(pushWarmups.some((w) => w.id === "wall-slides")).toBe(true);
    expect(pushWarmups.some((w) => w.id === "wrist-rolls")).toBe(true);

    const pullWarmups = getWarmupProtocol("pull");
    expect(pullWarmups.some((w) => w.id === "cat-cow-flow")).toBe(true);
    expect(pullWarmups.some((w) => w.id === "shoulder-dislocates")).toBe(true);
  });
});
