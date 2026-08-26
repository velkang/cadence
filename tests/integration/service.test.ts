import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { connectDB, disconnectDB } from "@/lib/db";
import {
  getState,
  upsertProfile,
  hasProfile,
  addWeight,
  completeDay,
  startCycle,
  getProgress,
} from "@/lib/repo";
import { Profile, WeightEntry, DayLog, ProgramCycle } from "@/lib/models";
import { getProgram } from "@/lib/programs";

const URI = process.env.MONGODB_URI;
const createdDeviceIds: string[] = [];

const d = () => {
  const id = `test-${randomUUID()}`;
  createdDeviceIds.push(id);
  return id;
};

async function fullWorkoutResults(programSlug: string, dayIndex: number) {
  const program = getProgram(programSlug)!;
  const day = program.days[dayIndex];
  if (day.kind === "rest") return [];
  return day.exercises.map((e) => ({ slug: e.slug, setsDone: e.sets }));
}

describe.skipIf(!URI)("service integration", () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await Promise.all([
      Profile.deleteMany({ deviceId: { $in: createdDeviceIds } }),
      WeightEntry.deleteMany({ deviceId: { $in: createdDeviceIds } }),
      DayLog.deleteMany({ deviceId: { $in: createdDeviceIds } }),
      ProgramCycle.deleteMany({ deviceId: { $in: createdDeviceIds } }),
    ]);
    await disconnectDB();
  });

  it("onboards a profile and reports active state", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 180, programSlug: "core-line" });
    const state = await getState(id);
    expect(state.status).toBe("active");
    expect(state.profile?.programSlug).toBe("core-line");
    expect(state.today?.dayNumber).toBe(1);
    expect(state.completedCount).toBe(0);
  });

  it("reports onboarding state for unknown devices", async () => {
    const state = await getState(d());
    expect(state.status).toBe("onboarding");
    expect(state.profile).toBeNull();
  });

  it("keeps weight entries attached to an existing profile only", async () => {
    const id = d();
    expect(await hasProfile(id)).toBe(false);
    await upsertProfile(id, { heightCm: 172, programSlug: "lower-line" });
    expect(await hasProfile(id)).toBe(true);
    const entry = await addWeight(id, 74.5);
    expect(entry.kg).toBe(74.5);
    const state = await getState(id);
    expect(state.latestWeightKg).toBe(74.5);
  });

  it("completes the current day and rejects out-of-order days", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 175, programSlug: "press-line" });

    const future = await completeDay(id, 3, []);
    expect(future).toHaveProperty("error");

    const good = await completeDay(id, 0, await fullWorkoutResults("press-line", 0));
    expect(good).toMatchObject({ ok: true, dayIndex: 0 });

    const stale = await completeDay(id, 0, await fullWorkoutResults("press-line", 0));
    expect(stale).toMatchObject({ ok: true, dayIndex: 0 });

    const nextAfterSkip = await completeDay(id, 2, await fullWorkoutResults("press-line", 2));
    expect(nextAfterSkip).toHaveProperty("error");
  });

  it("rejects fabricated prescriptions and zero-set workouts", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 169, programSlug: "the-network" });
    const program = getProgram("the-network")!;
    const firstWorkout = program.days.find((day) => day.kind === "workout")!;
    const dayIndex = firstWorkout.day - 1;

    const fabricated = await completeDay(id, dayIndex, [
      { slug: "not-a-real-exercise", setsDone: 3 },
    ]);
    expect(fabricated).toHaveProperty("error");

    const partialList = firstWorkout.exercises.slice(0, -1).map((e) => ({ slug: e.slug, setsDone: e.sets }));
    expect(await completeDay(id, dayIndex, partialList)).toHaveProperty("error");

    const zero = await completeDay(
      id,
      dayIndex,
      firstWorkout.exercises.map((e) => ({ slug: e.slug, setsDone: 0 })),
    );
    expect(zero).toHaveProperty("error");

    const partialSets = await completeDay(
      id,
      dayIndex,
      firstWorkout.exercises.map((e) => ({ slug: e.slug, setsDone: 1 })),
    );
    expect(partialSets).toMatchObject({ ok: true, status: "partial" });
  });

  it("records rest days with empty results", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 181, programSlug: "core-line" });
    const program = getProgram("core-line")!;
    for (let i = 0; i < 30; i++) {
      const day = program.days[i];
      const res = await completeDay(id, i, day.kind === "workout" ? await fullWorkoutResults("core-line", i) : []);
      expect(res).toMatchObject({ ok: true });
      if (day.kind === "rest") break;
    }
    const state = await getState(id);
    expect(state.completedDayIndexes.length).toBeGreaterThan(0);
  });

  it("marks the cycle complete at day 30 and starts a fresh cycle on request", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 177, programSlug: "core-line" });
    const program = getProgram("core-line")!;

    for (let i = 0; i < 30; i++) {
      const outcome = await completeDay(
        id,
        i,
        program.days[i].kind === "workout" ? await fullWorkoutResults("core-line", i) : [],
      );
      expect(outcome).toMatchObject({ ok: true });
    }

    const done = await getState(id);
    expect(done.status).toBe("complete");
    expect(done.today).toBeNull();
    expect(done.completion).not.toBeNull();

    const late = await completeDay(id, 29, []);
    expect(late).toMatchObject({ ok: true, dayIndex: 29 });

    const second = await startCycle(id);
    expect(second).toMatchObject({ ok: true });
    const restarted = await getState(id);
    expect(restarted.status).toBe("active");
    expect(restarted.today?.dayNumber).toBe(1);
    expect(restarted.completedCount).toBe(0);

    const progress = await getProgress(id);
    expect(progress.cycles.length).toBeGreaterThanOrEqual(2);
  }, 120000);

  it("opens a new cycle when switching programs", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 174, programSlug: "core-line" });
    await completeDay(id, 0, await fullWorkoutResults("core-line", 0));

    await upsertProfile(id, { heightCm: 174, programSlug: "lower-line", weightKg: null });
    const state = await getState(id);
    expect(state.profile?.programSlug).toBe("lower-line");
    expect(state.today?.dayNumber).toBe(1);
    expect(state.completedCount).toBe(0);
    const progress = await getProgress(id);
    expect(progress.cycles).toHaveLength(2);
    expect(progress.cycles.map((cycle) => cycle.completedDays)).toEqual([1, 0]);
  });
});
