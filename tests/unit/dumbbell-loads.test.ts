import { describe, expect, it } from "vitest";
import { allExercises } from "@/lib/catalog";
import { dumbbellLoad, latestWeights } from "@/lib/dumbbell-loads";

const PLATE_STEPS = [2.5, 4, 5, 6.5, 7.5, 9, 10];

describe("dumbbell weights", () => {
  it("suggests a start for every dumbbell exercise, reachable with a 20 kg set", () => {
    for (const { slug } of allExercises.filter((e) => e.equipment === "Dumbbell")) {
      expect.soft(PLATE_STEPS, slug).toContain(dumbbellLoad(slug)?.kg);
    }
  });

  it("has nothing to say about other exercises", () => {
    expect(allExercises.filter((e) => e.equipment !== "Dumbbell" && dumbbellLoad(e.slug))).toEqual([]);
  });

  it("tells one dumbbell from a pair", () => {
    expect(dumbbellLoad("goblet-squat")).toEqual({ kg: 10, pair: false, source: "suggested" });
    expect(dumbbellLoad("bicep-curl")).toEqual({ kg: 5, pair: true, source: "suggested" });
  });

  it("prefers the weight used last time", () => {
    expect(dumbbellLoad("bicep-curl", 6.5)).toEqual({ kg: 6.5, pair: true, source: "last" });
  });
});

describe("mistyped weights", () => {
  it("never turns a missing decimal point into advice", () => {
    expect(dumbbellLoad("dumbbell-floor-press", 75)).toMatchObject({ kg: 7.5, source: "suggested" });
    expect(dumbbellLoad("lateral-raise", 25)).toMatchObject({ kg: 2.5, source: "suggested" });
    expect(dumbbellLoad("dumbbell-floor-press", 40)).toMatchObject({ kg: 40, source: "last" });
  });
});

describe("latestWeights", () => {
  const log = (slug: string, ...kgs: (number | undefined)[]) => ({
    results: [{ slug, sets: kgs.map((weightKg, i) => ({ setNumber: i + 1, reps: 10, weightKg })) }],
  });

  it("takes the heaviest set of the newest workout that recorded a weight", () => {
    const newestFirst = [log("bicep-curl", undefined), log("bicep-curl", 5, 7.5, 6.5), log("bicep-curl", 10)];
    expect(latestWeights(newestFirst)).toEqual({ "bicep-curl": 7.5 });
  });

  it("copes with old logs that have no sets, and ignores zero", () => {
    expect(latestWeights([{ results: [{ slug: "plank" }] }, log("hammer-curl", 0)])).toEqual({});
  });
});
