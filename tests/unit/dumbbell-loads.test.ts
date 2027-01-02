import { describe, expect, it } from "vitest";
import { allExercises } from "@/lib/catalog";
import { dumbbellLoad, latestLifts, type LastLift } from "@/lib/dumbbell-loads";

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
    expect(dumbbellLoad("bicep-curl", lift(6.5, { minReps: 9 }))).toEqual({ kg: 6.5, pair: true, source: "last" });
  });
});

const lift = (kg: number, over: Partial<LastLift> = {}): LastLift => ({
  kg, everySet: true, minReps: 12, repsPlanned: 12, ...over,
});

describe("when to go heavier", () => {
  it("moves up one step after every rep of every set", () => {
    expect(dumbbellLoad("dumbbell-floor-press", lift(7.5), { reps: 12 })).toEqual({
      kg: 9, pair: true, source: "heavier", fromKg: 7.5,
    });
  });

  it("stays put when a rep or a set was missed", () => {
    for (const missed of [lift(7.5, { minReps: 11 }), lift(7.5, { everySet: false })]) {
      expect(dumbbellLoad("dumbbell-floor-press", missed, { reps: 12 })).toMatchObject({ kg: 7.5, source: "last" });
    }
  });

  it("does not reward missed reps just because today asks for fewer", () => {
    expect(dumbbellLoad("bicep-curl", lift(5, { minReps: 8 }), { reps: 8 })).toMatchObject({ source: "last" });
  });

  it("stays put when today asks for more reps than were done", () => {
    const eights = lift(5, { minReps: 8, repsPlanned: 8 });
    expect(dumbbellLoad("bicep-curl", eights, { reps: 12 })).toMatchObject({ kg: 5, source: "last" });
  });

  it("never adds weight in a deload week", () => {
    expect(dumbbellLoad("bicep-curl", lift(5), { reps: 12, deload: true })).toMatchObject({ kg: 5, source: "deload" });
  });

  it("asks for more reps once a pair is as heavy as the set goes", () => {
    expect(dumbbellLoad("dumbbell-shrug", lift(10), { reps: 12 })).toMatchObject({ kg: 10, source: "top" });
    expect(dumbbellLoad("dumbbell-shrug", lift(14), { reps: 12 })).toMatchObject({ kg: 14, source: "top" });
  });

  it("lets a single dumbbell borrow plates from the other one", () => {
    expect(dumbbellLoad("goblet-squat", lift(10), { reps: 12 })).toMatchObject({ kg: 12.5, source: "heavier" });
    expect(dumbbellLoad("goblet-squat", lift(17.5), { reps: 12 })).toMatchObject({ kg: 17.5, source: "top" });
  });

  it("counts finished sets when the exercise is timed", () => {
    const carried = lift(7.5, { minReps: undefined, repsPlanned: undefined });
    expect(dumbbellLoad("farmer-carry", carried)).toMatchObject({ kg: 9, source: "heavier" });
  });
});

describe("mistyped weights", () => {
  it("never turns a missing decimal point into advice", () => {
    expect(dumbbellLoad("dumbbell-floor-press", lift(75))).toMatchObject({ kg: 7.5, source: "suggested" });
    expect(dumbbellLoad("lateral-raise", lift(25))).toMatchObject({ kg: 2.5, source: "suggested" });
  });
});

describe("latestLifts", () => {
  const log = (slug: string, ...kgs: (number | undefined)[]) => ({
    results: [
      { slug, setsPlanned: 3, repsPlanned: 10, sets: kgs.map((weightKg, i) => ({ setNumber: i + 1, reps: 10 + i, weightKg })) },
    ],
  });

  it("takes the heaviest set of the newest workout that recorded a weight", () => {
    const newestFirst = [log("bicep-curl", undefined), log("bicep-curl", 5, 7.5, 6.5), log("bicep-curl", 10)];
    expect(latestLifts(newestFirst)).toEqual({
      "bicep-curl": { kg: 7.5, everySet: false, minReps: 11, repsPlanned: 10 },
    });
  });

  it("knows when every planned set used the same weight", () => {
    expect(latestLifts([log("bicep-curl", 5, 5, 5)])["bicep-curl"]).toMatchObject({ everySet: true, minReps: 10 });
    expect(latestLifts([log("bicep-curl", 5, 5)])["bicep-curl"]).toMatchObject({ everySet: false });
  });

  it("looks past an easy deload workout, unless it is all there is", () => {
    const deload = { ...log("bicep-curl", 4, 4, 4), deload: true };
    expect(latestLifts([deload, log("bicep-curl", 7.5, 7.5, 7.5)])["bicep-curl"]).toMatchObject({ kg: 7.5 });
    expect(latestLifts([deload])["bicep-curl"]).toMatchObject({ kg: 4 });
  });

  it("skips a mistyped set without losing the real ones", () => {
    expect(latestLifts([log("bicep-curl", 75), log("bicep-curl", 7.5, 75, 7.5)])["bicep-curl"]).toMatchObject({
      kg: 7.5,
    });
  });

  it("does not count a set with no reps as done when reps were planned", () => {
    const sets = [{ setNumber: 1, reps: 10, weightKg: 5 }, { setNumber: 2, weightKg: 5 }];
    const results = [{ slug: "bicep-curl", setsPlanned: 2, repsPlanned: 10, sets }];
    expect(latestLifts([{ results }])["bicep-curl"]).toMatchObject({ everySet: false });
  });

  it("copes with old logs that have no sets, and ignores zero", () => {
    expect(latestLifts([{ results: [{ slug: "plank" }] }, log("hammer-curl", 0)])).toEqual({});
  });
});
