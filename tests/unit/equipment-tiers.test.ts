import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { exercises, getExercise, isAvailableAt, type EquipmentTier } from "@/lib/catalog";
import { getProgram, getProgramPinned, programSummary, type Program } from "@/lib/programs";
import { exerciseDescription } from "@/lib/descriptions";
import { getWarmupForFocus } from "@/lib/warmups";

const BLOCKS = [1, 2, 3, 4, 5, 6];
const SLUGS = ["core-line", "lower-line", "press-line", "the-network", "branch-line"];

const workoutsOf = (p: Program) =>
  p.days.filter((d): d is Extract<typeof d, { kind: "workout" }> => d.kind === "workout");

const fingerprint = (version: number, tier: EquipmentTier) =>
  createHash("sha256")
    .update(
      JSON.stringify(
        SLUGS.flatMap((slug) => BLOCKS.map((block) => getProgramPinned(version, slug, tier, block)?.days ?? null)),
      ),
    )
    .digest("hex");

describe("released plan versions", () => {
  // Blocks in progress are regenerated on every request, so any change here
  // would swap exercises under people mid-block. Add a plan version instead.
  it("still generates exactly the blocks people have in progress", () => {
    expect(fingerprint(1, "none")).toBe("d91aaef7b91c2b6939547a0e0ed9adadcf0a42ad363324641c2af978eee9d55f");
    expect(fingerprint(1, "home")).toBe("a3b4762e3eec402b88fae78bbc1fed1b2d96c5b75fbafd03d9484f4d8afaf69a");
    expect(fingerprint(2, "none")).toBe("89e0ca394535e11b1c8a8b53d9b203954cae2f0c1e2b2ff42707b5f7a61fbf48");
    expect(fingerprint(2, "dumbbells")).toBe("dedfb3f8c5688fc29db29c84afa6eacfda371a082367920f774dbb74a4190b4b");
    expect(fingerprint(2, "home")).toBe("c4154fd4d93efdb06ccfa6f069dd098db5a35cb5ab69ad3688a362a16f247b9f");
  });
});

describe("no equipment", () => {
  it("never defaults anyone to handstand push-ups", () => {
    for (const tier of ["none", "dumbbells"] as const) {
      const slugs = BLOCKS.flatMap((b) => workoutsOf(getProgram("press-line", tier, b)!)).flatMap(
        (d) => d.exercises.map((e) => e.slug),
      );
      expect(slugs).not.toContain("handstand-push-up");
    }
  });

  it("never prescribes anything that needs a bar, bench or raised surface", () => {
    for (const { slug } of programSummary("none")) {
      for (const block of BLOCKS) {
        for (const day of workoutsOf(getProgram(slug, "none", block)!)) {
          const slugs = day.exercises.map((e) => e.slug);
          expect(slugs.filter((s) => !isAvailableAt("none", getExercise(s)!))).toEqual([]);
          expect(new Set(slugs).size).toBe(slugs.length);
        }
      }
    }
    for (const slug of ["pull-up", "dip", "hanging-leg-raise", "ab-wheel"]) {
      expect(isAvailableAt("none", getExercise(slug)!), slug).toBe(false);
    }
  });

  it("keeps Branch Line equipment-free for people with a home gym too", () => {
    const slugs = BLOCKS.flatMap((b) => workoutsOf(getProgram("branch-line", "home", b)!)).flatMap(
      (d) => d.exercises.map((e) => e.slug),
    );
    expect(slugs.filter((s) => !isAvailableAt("none", getExercise(s)!))).toEqual([]);
  });

  it("leaves the other home gym programs as they were", () => {
    for (const slug of SLUGS.filter((s) => s !== "branch-line")) {
      for (const block of BLOCKS) {
        expect(getProgram(slug, "home", block)).toEqual(getProgramPinned(1, slug, "home", block));
      }
    }
  });
});

describe("dumbbells tier", () => {
  const programs = () =>
    programSummary("dumbbells").flatMap((s) =>
      BLOCKS.map((block) => getProgram(s.slug, "dumbbells", block)!),
    );

  it("offers every program", () => {
    expect(programSummary("dumbbells").map((s) => s.slug).sort()).toEqual([...SLUGS, "dumbbell-line"].sort());
  });

  it("only prescribes exercises that need dumbbells or nothing", () => {
    for (const day of programs().flatMap(workoutsOf)) {
      for (const { slug } of day.exercises) {
        const exercise = getExercise(slug)!;
        expect(["Bodyweight", "Dumbbell"]).toContain(exercise.equipment);
        expect(isAvailableAt("dumbbells", exercise)).toBe(true);
      }
    }
  });

  it("rules out exercises the catalog mislabels as needing no bar or bench", () => {
    for (const slug of ["pull-up", "weighted-dip", "hanging-leg-raise", "ab-wheel", "incline-dumbbell-press", "spider-curl"]) {
      expect(isAvailableAt("dumbbells", getExercise(slug)!), slug).toBe(false);
    }
    const mentionsFixture = exercises.filter(
      (e) => isAvailableAt("dumbbells", e) && /pull-up|chin-up|hanging|bench|(?<!hip-)\bdip$|incline|decline/.test(e.slug),
    );
    expect(mentionsFixture.map((e) => e.slug)).toEqual([]);
  });

  it("never tells people to use a bench or prop without an alternative", () => {
    const stranded = exercises
      .filter((e) => !e.isStretch && isAvailableAt("dumbbells", e))
      .map((e) => ({ slug: e.slug, cue: exerciseDescription(e.slug) }))
      .filter(({ cue }) => /\b(bench|strap|post|box|step edge|wedge|plates?|medicine ball)\b/i.test(cue))
      .filter(({ cue }) => !/\b(thighs?|book|flat floor|dumbbell,)/i.test(cue));
    expect(stranded).toEqual([]);
  });

  it("fills every session without repeating an exercise in a day", () => {
    for (const p of programs()) {
      const home = getProgram(p.slug, "home")!;
      p.days.forEach((day, i) => {
        if (day.kind === "rest") return;
        const slugs = day.exercises.map((e) => e.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        const reference = home.days[i];
        expect(reference.kind === "workout" && reference.exercises.length).toBe(slugs.length);
      });
    }
  });

  it("uses the dumbbells in every full-body leg and pull session", () => {
    for (const block of BLOCKS) {
      for (const day of workoutsOf(getProgram("the-network", "dumbbells", block)!)) {
        if (day.focus !== "Legs" && day.focus !== "Pull") continue;
        expect(day.exercises.some((e) => getExercise(e.slug)!.equipment === "Dumbbell")).toBe(true);
      }
    }
  });

  it("skips warmups that need a bar", () => {
    const ids = getWarmupForFocus("pull", "dumbbells").map((w) => w.id);
    expect(ids).not.toContain("dead-hang-shrug");
    expect(ids.length).toBeGreaterThanOrEqual(2);
    expect(getWarmupForFocus("pull", "home")).toEqual(getWarmupForFocus("pull"));
  });
});
