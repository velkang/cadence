import { describe, it, expect } from "vitest";
import {
  DAYS_PER_BLOCK,
  WEEKS_PER_BLOCK,
  PLAN_VERSION,
  getProgram,
  getProgramPinned,
  programSummary,
  resolveDay,
  dayDurationLabel,
} from "@/lib/programs";
import { exercises } from "@bryllim/workout-guide";
import { movementOf, PATTERNS, type Pattern } from "@/lib/patterns";
import { allExercises, equipmentForTier, getExercise, type EquipmentTier } from "@/lib/catalog";

const TIERS: EquipmentTier[] = ["none", "dumbbells", "home"];

function workouts(p: ReturnType<typeof getProgram> & object) {
  return p.days.filter((d): d is Extract<typeof d, { kind: "workout" }> => d.kind === "workout");
}

describe("movement classification", () => {
  it("classifies every non-stretch exercise without keyword fallback", () => {
    const unclassified = exercises
      .filter((e) => !e.isStretch && movementOf(e.slug) == null)
      .map((e) => e.slug);
    expect(unclassified).toEqual([]);
  });

  it("only emits known patterns", () => {
    const seen = new Set<Pattern>();
    for (const e of exercises) {
      const mv = movementOf(e.slug);
      if (mv) seen.add(mv.pattern);
    }
    for (const p of seen) expect(PATTERNS).toContain(p);
  });

  it("spot-checks anchor movements", () => {
    expect(movementOf("barbell-row")).toMatchObject({ pattern: "pull-h", klass: "compound" });
    expect(movementOf("pull-up")).toMatchObject({ pattern: "pull-v", klass: "compound" });
    expect(movementOf("romanian-deadlift")).toMatchObject({ pattern: "hinge", klass: "compound" });
    expect(movementOf("glute-bridge")).toMatchObject({ pattern: "thrust", klass: "compound" });
    expect(movementOf("bulgarian-split-squat")).toMatchObject({ pattern: "lunge" });
    expect(movementOf("plank")).toMatchObject({ pattern: "core", klass: "isolation" });
    expect(movementOf("bicep-curl")).toMatchObject({ pattern: "arms", klass: "isolation" });
    expect(movementOf("face-pull")).toMatchObject({ pattern: "raise", klass: "isolation" });
    expect(movementOf("burpee")).toMatchObject({ pattern: "conditioning" });
    expect(movementOf("calf-raise")).toMatchObject({ pattern: "calf" });
  });
});

describe("block shape", () => {
  it("every program has exactly 28 days in four weeks", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        expect(p.days).toHaveLength(DAYS_PER_BLOCK);
        expect(p.days.map((d) => d.day)).toEqual(
          Array.from({ length: DAYS_PER_BLOCK }, (_, i) => i + 1),
        );
        for (let w = 1; w <= WEEKS_PER_BLOCK; w++) {
          const weekDays = p.days.slice((w - 1) * 7, w * 7);
          expect(weekDays.map((d) => d.week)).toEqual(Array(7).fill(w));
        }
      }
    }
  });

  it("rest and workout counts follow the weekly pattern across all four weeks", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        const train = p.days.filter((d) => d.kind === "workout").length;
        const perWeek = p.days.slice(0, 7).filter((d) => d.kind === "workout").length;
        expect(train).toBe(perWeek * WEEKS_PER_BLOCK);
        for (let w = 0; w < WEEKS_PER_BLOCK; w++) {
          const weekPattern = p.days
            .slice(w * 7, w * 7 + 7)
            .map((d) => (d.kind === "workout" ? "W" : "R"))
            .join("");
          const firstWeekPattern = p.days
            .slice(0, 7)
            .map((d) => (d.kind === "workout" ? "W" : "R"))
            .join("");
          expect(weekPattern).toBe(firstWeekPattern);
        }
        const summary = programSummary(tier).find((x) => x.slug === s.slug)!;
        expect(summary.trainDays).toBe(train);
        expect(summary.restDays).toBe(DAYS_PER_BLOCK - train);
      }
    }
  });

  it("generation is deterministic per (slug, tier, block)", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        expect(getProgram(s.slug, tier)).toEqual(getProgram(s.slug, tier));
        for (const block of [2, 3]) {
          expect(getProgram(s.slug, tier, block)).toEqual(getProgram(s.slug, tier, block));
        }
      }
    }
  });

  it("resolveDay clamps to the block range", () => {
    const p = getProgram("core-line")!;
    expect(resolveDay(p, -5).day).toBe(1);
    expect(resolveDay(p, 0).day).toBe(1);
    expect(resolveDay(p, DAYS_PER_BLOCK - 1).day).toBe(DAYS_PER_BLOCK);
    expect(resolveDay(p, 99).day).toBe(DAYS_PER_BLOCK);
  });
});

describe("prescription quality", () => {
  it("every workout day has a nonempty prescription of valid, tier-legal slugs", () => {
    const slugs = new Set(allExercises.map((e) => e.slug));
    for (const tier of TIERS) {
      const allowed = equipmentForTier(tier);
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        if (s.bodyweightOnly) {
          expect(allowed.has("Bodyweight")).toBe(true);
        }
        for (const day of workouts(p)) {
          expect(day.exercises.length).toBeGreaterThan(0);
          const unique = new Set(day.exercises.map((e) => e.slug));
          expect(unique.size).toBe(day.exercises.length);
          for (const ex of day.exercises) {
            expect(slugs.has(ex.slug)).toBe(true);
            if (s.bodyweightOnly) {
              expect(equipmentForTier("none").has(getExercise(ex.slug)!.equipment)).toBe(true);
            } else {
              expect(allowed.has(getExercise(ex.slug)!.equipment)).toBe(true);
            }
            expect(ex.sets).toBeGreaterThan(0);
            if (ex.seconds == null) expect(ex.reps).toBeGreaterThan(0);
            else expect(ex.seconds).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("sessions are ordered main-lift-first, never accessory-led", () => {
    const ACCESSORY_ONLY: Pattern[] = ["arms", "raise", "calf", "conditioning", "carry"];
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        for (const day of workouts(p)) {
          const primary = movementOf(day.exercises[0].slug)!;
          expect(ACCESSORY_ONLY).not.toContain(primary.pattern);
          if (
            ["squat", "lunge", "hinge", "thrust", "push-h", "push-v", "pull-h", "pull-v"].includes(
              primary.pattern,
            )
          ) {
            expect(primary.klass).toBe("compound");
          }
        }
      }
    }
  });

  it("no exercise repeats within a two-day window where pools allow", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        // Repeats its main lifts on purpose, so weights can be compared
        if (s.slug === "dumbbell-line") continue;
        const p = getProgram(s.slug, tier)!;
        const ws = workouts(p);
        for (let i = 2; i < ws.length; i++) {
          const recent = [...ws[i - 1].exercises, ...ws[i - 2].exercises].map((e) => e.slug);
          const overlap = ws[i].exercises.filter((e) => recent.includes(e.slug));
          expect.soft(overlap.length).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("weekly casts rotate instead of repeating week one verbatim", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        const ws = workouts(p);
        const trainsPerWeek = ws.length / WEEKS_PER_BLOCK;
        for (let w = 1; w < WEEKS_PER_BLOCK; w++) {
          const a = ws.slice((w - 1) * trainsPerWeek, w * trainsPerWeek).flatMap((d) => d.exercises.map((e) => e.slug));
          const b = ws.slice(w * trainsPerWeek, (w + 1) * trainsPerWeek).flatMap((d) => d.exercises.map((e) => e.slug));
          const samePosition = a.filter((slug, i) => slug === b[i]).length;
          expect(samePosition).toBeLessThan(a.length);
        }
      }
    }
  });
});

describe("progressive waves", () => {
  it("deload week four never exceeds week one volume on matching stops", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        const ws = workouts(p);
        const trainsPerWeek = ws.length / WEEKS_PER_BLOCK;
        for (let t = 0; t < trainsPerWeek; t++) {
          for (let w = 0; w < WEEKS_PER_BLOCK - 1; w++) {
            const buildDay = ws[w * trainsPerWeek + t];
            const deloadDay = ws[3 * trainsPerWeek + t];
            const buildSets = buildDay.exercises.reduce((n, e) => n + e.sets, 0);
            const deloadSets = deloadDay.exercises.reduce((n, e) => n + e.sets, 0);
            expect(deloadSets).toBeLessThanOrEqual(buildSets);
          }
        }
      }
    }
  });

  it("week three peaks above or equal to week one for primary lifts", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        const ws = workouts(p);
        const trainsPerWeek = ws.length / WEEKS_PER_BLOCK;
        for (let t = 0; t < trainsPerWeek; t++) {
          const wk1 = ws[t].exercises[0];
          const wk3 = ws[2 * trainsPerWeek + t].exercises[0];
          expect(wk3.sets).toBeGreaterThanOrEqual(wk1.sets);
        }
      }
    }
  });

  it("blocks vary: block 2 is not a copy of block 1", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const b1 = getProgram(s.slug, tier, 1)!;
        const b2 = getProgram(s.slug, tier, 2)!;
        const flat1 = b1.days.flatMap((d) => (d.kind === "workout" ? d.exercises.map((e) => e.slug) : []));
        const flat2 = b2.days.flatMap((d) => (d.kind === "workout" ? d.exercises.map((e) => e.slug) : []));
        const identicalPositions = flat1.filter((slug, i) => slug === flat2[i]).length;
        expect(identicalPositions).toBeLessThan(flat1.length * 0.75);
      }
    }
  });

  it("plan pinning resolves through the version registry", () => {
    expect(getProgramPinned(PLAN_VERSION, "core-line", "home")).toEqual(
      getProgram("core-line", "home"),
    );
    expect(getProgramPinned(9999, "core-line", "home")).toBeDefined();
  });
});

describe("tier feasibility matrix", () => {
  it("every stop has enough pool depth at every tier it serves", () => {
    for (const tier of TIERS) {
      for (const s of programSummary(tier)) {
        const p = getProgram(s.slug, tier)!;
        for (const day of workouts(p)) {
          expect(day.exercises.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it("branch line is pure bodyweight and identical with no equipment and a home gym", () => {
    expect(getProgram("branch-line", "none")).toEqual(getProgram("branch-line", "home"));
    for (const tier of TIERS) {
      const p = getProgram("branch-line", tier)!;
      for (const day of workouts(p)) {
        for (const ex of day.exercises) {
          expect(getExercise(ex.slug)!.equipment).toBe("Bodyweight");
        }
      }
    }
  });

  it("home-only lines are hidden from the none tier", () => {
    const noneSlugs = programSummary("none").map((s) => s.slug);
    const homeSlugs = programSummary("home").map((s) => s.slug);
    expect(noneSlugs).toContain("branch-line");
    expect(noneSlugs).not.toContain("lower-line");
    expect(homeSlugs).toEqual(expect.arrayContaining(["lower-line", "the-network"]));
    expect(homeSlugs.length).toBeGreaterThan(noneSlugs.length);
  });

  it("getProgram refuses tiers below a line's minimum", () => {
    expect(getProgram("lower-line", "none")).toBeUndefined();
    expect(getProgram("lower-line", "home")).toBeDefined();
  });
});

describe("duration label", () => {
  it("estimates minutes only for workout days", () => {
    const p = getProgram("core-line")!;
    const rest = p.days.find((d) => d.kind === "rest")!;
    const workout = workouts(p)[0];
    expect(dayDurationLabel(rest)).toBe("—");
    expect(dayDurationLabel(workout)).toMatch(/^~\d+ MIN$/);
  });
});
