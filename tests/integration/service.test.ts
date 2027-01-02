import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import {
  getState,
  upsertProfile,
  hasProfile,
  addWeight,
  completeDay,
  startCycle,
  getProgress,
  getActiveDayLog,
  getActiveProgram,
  getLastLifts,
} from "@/lib/repo";
import { Profile, WeightEntry, DayLog, ProgramCycle } from "@/lib/models";
import { getProgram, getProgramPinned, DAYS_PER_BLOCK, PLAN_VERSION } from "@/lib/programs";

const URI = process.env.MONGODB_URI;
const createdDeviceIds: string[] = [];
const createdAuthEmails: string[] = [];

const d = () => {
  const id = `test-${randomUUID()}`;
  createdDeviceIds.push(id);
  return id;
};

async function fullWorkoutResults(programSlug: string, dayIndex: number, blockIndex = 1) {
  const program = getProgram(programSlug, "home", blockIndex)!;
  const day = program.days[dayIndex];
  if (day.kind === "rest") return [];
  return day.exercises.map((e) => ({ slug: e.slug, setsDone: e.sets }));
}

/** Finds users by email so a sign-up that fails halfway is removed too. */
async function removeAuthRecords(emails: string[]) {
  const { db } = mongoose.connection;
  if (!db || emails.length === 0) return;
  const users = await db.collection("user").find({ email: { $in: emails } }).toArray();
  // Stored as ObjectIds: searching for their string form finds nothing
  const ids = users.map((user) => user._id);
  const { deletedCount: accounts } = await db.collection("account").deleteMany({ userId: { $in: ids } });
  await db.collection("session").deleteMany({ userId: { $in: ids } });
  await db.collection("user").deleteMany({ _id: { $in: ids } });
  // If the id format ever changes, fail here instead of quietly leaving records behind
  expect(accounts).toBe(ids.length);
}

describe.skipIf(!URI)("service integration", () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    try {
      const created = { userId: { $in: createdDeviceIds } };
      await Promise.all([
        Profile.deleteMany(created),
        WeightEntry.deleteMany(created),
        DayLog.deleteMany(created),
        ProgramCycle.deleteMany(created),
      ]);
      await removeAuthRecords(createdAuthEmails);
    } finally {
      await disconnectDB();
    }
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

    // Rest days can be skipped, workouts can't
    const workouts = getProgram("press-line")!.days.filter((day) => day.kind === "workout");
    const skipping = workouts[2].day - 1;
    expect(await completeDay(id, skipping, await fullWorkoutResults("press-line", skipping))).toHaveProperty("error");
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

  it("saves per-set weight and reps, dropping logs beyond the sets done", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 175, programSlug: "press-line" });
    const results = await fullWorkoutResults("press-line", 0);
    const [first, ...others] = results;
    const submitted = [
      {
        ...first,
        setsDone: 1,
        sets: [
          { setNumber: 1, reps: 8, weightKg: 42.5 },
          { setNumber: 2, reps: 6 },
        ],
      },
      ...others,
    ];
    expect(await completeDay(id, 0, submitted)).toMatchObject({ ok: true, status: "partial" });

    const log = await getActiveDayLog(id, 0);
    expect(log?.results[0].sets).toEqual([{ setNumber: 1, reps: 8, weightKg: 42.5 }]);
    expect(log?.results[1].sets).toEqual([]);
  });

  it("completes a Dumbbell Line session and saves floor press weights", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 175, programSlug: "dumbbell-line", equipmentTier: "dumbbells" });
    const day = getProgram("dumbbell-line", "dumbbells")!.days[0];
    if (day.kind !== "workout") throw new Error("expected a workout");
    const log = { setNumber: 1, weightKg: 7.5, reps: 12 };
    const results = day.exercises.map((e) => ({
      slug: e.slug,
      setsDone: e.sets,
      sets: e.slug === "dumbbell-floor-press" ? [log] : [],
    }));
    expect(await completeDay(id, 0, results)).not.toHaveProperty("error");
    const saved = (await getActiveDayLog(id, 0))?.results.find((r) => r.slug === "dumbbell-floor-press");
    expect(saved?.sets).toMatchObject([log]);

    const slugs = ["dumbbell-floor-press", "goblet-squat"];
    const planned = day.exercises.find((e) => e.slug === "dumbbell-floor-press")!;
    expect(await getLastLifts(id, slugs)).toEqual({
      "dumbbell-floor-press": { kg: 7.5, everySet: planned.sets === 1, minReps: 12, repsPlanned: planned.reps },
    });
    expect(await getLastLifts(d(), slugs)).toEqual({});
  });

  it("records rest days with empty results", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 181, programSlug: "core-line" });
    const program = getProgram("core-line")!;
    for (let i = 0; i < DAYS_PER_BLOCK; i++) {
      const day = program.days[i];
      const res = await completeDay(id, i, day.kind === "workout" ? await fullWorkoutResults("core-line", i) : []);
      expect(res).toMatchObject({ ok: true });
      if (day.kind === "rest") break;
    }
    const state = await getState(id);
    expect(state.completedDayIndexes.length).toBeGreaterThan(0);
  });

  it("trains ahead from a rest day and marks the rest days before it done", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 181, programSlug: "core-line" });
    const { days } = getProgram("core-line")!;
    const restIndex = days.findIndex((day) => day.kind === "rest");
    const nextWorkout = days.findIndex((day, i) => i > restIndex && day.kind === "workout");
    const laterWorkout = days.findIndex((day, i) => i > nextWorkout && day.kind === "workout");
    for (let i = 0; i < restIndex; i++) await completeDay(id, i, await fullWorkoutResults("core-line", i));

    // A refused workout must not use up the rest day
    expect(await completeDay(id, nextWorkout, [])).toHaveProperty("error");
    expect(await completeDay(id, laterWorkout, await fullWorkoutResults("core-line", laterWorkout))).toHaveProperty(
      "error",
    );
    expect((await getState(id)).today?.dayIndex).toBe(restIndex);

    const early = await completeDay(id, nextWorkout, await fullWorkoutResults("core-line", nextWorkout));
    expect(early).toMatchObject({ ok: true, dayIndex: nextWorkout, status: "completed" });
    const state = await getState(id);
    expect(state.completedDayIndexes).toEqual(Array.from({ length: nextWorkout + 1 }, (_, i) => i));
    expect(state.today?.dayIndex).toBe(nextWorkout + 1);
    expect((await getActiveDayLog(id, restIndex))?.results).toEqual([]);
  });

  it("chains into the next block automatically at the final day", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 177, programSlug: "core-line" });
    const program = getProgram("core-line")!;

    let last: Awaited<ReturnType<typeof completeDay>> | null = null;
    for (let i = 0; i < DAYS_PER_BLOCK; i++) {
      last = await completeDay(
        id,
        i,
        program.days[i].kind === "workout" ? await fullWorkoutResults("core-line", i) : [],
      );
      expect(last).toMatchObject({ ok: true, dayIndex: i });
    }
    expect(last).toMatchObject({ blockCompleted: true, nextBlockIndex: 2 });

    const chained = await getState(id);
    expect(chained.status).toBe("active");
    expect(chained.block?.index).toBe(2);
    expect(chained.today?.dayNumber).toBe(1);
    expect(chained.completedCount).toBe(0);

    const stale = await completeDay(id, DAYS_PER_BLOCK - 1, []);
    expect(stale).toHaveProperty("error");

    const blockTwoDayOne = await fullWorkoutResults("core-line", 0, 2);
    expect(await completeDay(id, 0, blockTwoDayOne)).toMatchObject({ ok: true, dayIndex: 0 });

    const progress = await getProgress(id);
    expect(progress.cycles.map((c) => c.blockIndex)).toEqual(expect.arrayContaining([1, 2]));

    const third = await startCycle(id);
    expect(third).toMatchObject({ ok: true, blockIndex: 3 });
  }, 120000);

  it("resumes a line's own block count when switching back to it", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 176, programSlug: "core-line" });
    await completeDay(id, 0, await fullWorkoutResults("core-line", 0));

    await upsertProfile(id, { heightCm: 176, programSlug: "branch-line" });
    const switched = await getState(id);
    expect(switched.profile?.programSlug).toBe("branch-line");
    expect(switched.block?.index).toBe(1);
    expect(switched.completedCount).toBe(0);

    await upsertProfile(id, { heightCm: 176, programSlug: "core-line" });
    const backHome = await getState(id);
    expect(backHome.profile?.programSlug).toBe("core-line");
    expect(backHome.block?.index).toBe(2);
    expect(backHome.completedCount).toBe(0);

    const progress = await getProgress(id);
    expect(progress.cycles).toHaveLength(3);
  });

  it("starts without height or weight, and keeps a saved height when switching", async () => {
    const id = d();
    await upsertProfile(id, { programSlug: "core-line" });
    const state = await getState(id);
    expect(state.status).toBe("active");
    expect(state.profile?.heightCm).toBeNull();
    expect(state.weights).toEqual([]);

    await upsertProfile(id, { heightCm: 174, programSlug: "core-line" });
    await upsertProfile(id, { programSlug: "lower-line" });
    expect((await getState(id)).profile).toMatchObject({ heightCm: 174, programSlug: "lower-line" });
  });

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

  it("pins tier and plan version on cycles and keeps the block alive across tier changes", async () => {
    const id = d();
    await upsertProfile(id, {
      heightCm: 180,
      programSlug: "branch-line",
      equipmentTier: "none",
    });
    const first = await getState(id);
    expect(first.profile?.equipmentTier).toBe("none");

    await completeDay(id, 0, await fullWorkoutResults("branch-line", 0));
    await upsertProfile(id, {
      heightCm: 180,
      programSlug: "branch-line",
      equipmentTier: "home",
    });
    const afterTierChange = await getState(id);
    expect(afterTierChange.profile?.equipmentTier).toBe("home");
    expect(afterTierChange.completedCount).toBe(1);
    expect(afterTierChange.today?.dayNumber).toBe(2);

    const progress = await getProgress(id);
    expect(progress.cycles).toHaveLength(1);
    expect(progress.cycles[0].blockIndex).toBe(1);
  });

  it("starts a new block with the chosen equipment and keeps it for later blocks", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 175, programSlug: "the-network", equipmentTier: "home" });
    await completeDay(id, 0, await fullWorkoutResults("the-network", 0));

    expect(await startCycle(id, undefined, "dumbbells")).toMatchObject({ ok: true, blockIndex: 2 });
    const state = await getState(id);
    expect(state.profile?.equipmentTier).toBe("dumbbells");
    expect(state.completedCount).toBe(0);
    expect((await getActiveProgram(id))?.days).toEqual(
      getProgram("the-network", "dumbbells", 2)!.days,
    );

    expect(await startCycle(id, undefined, "none")).toMatchObject({ status: 400 });
    expect((await getState(id)).profile?.equipmentTier).toBe("dumbbells");
  });

  it("keeps a block on its plan version and moves the next block to the latest", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 175, programSlug: "branch-line", equipmentTier: "none" });
    const profile = await Profile.findOne({ userId: id }).lean();
    const cycleId = profile!.activeCycleId;
    await ProgramCycle.updateOne({ cycleId }, { $set: { planVersion: 1 } });

    const pinned = getProgramPinned(1, "branch-line", "none", 1)!;
    expect((await getActiveProgram(id))?.days).toEqual(pinned.days);

    const lastIndex = DAYS_PER_BLOCK - 1;
    await DayLog.insertMany(
      Array.from({ length: lastIndex }, (_, dayIndex) => ({
        userId: id,
        cycleId,
        programSlug: "branch-line",
        dayIndex,
        status: "completed",
        results: [],
        completedAt: new Date(),
      })),
    );
    const last = pinned.days[lastIndex];
    const results =
      last.kind === "workout" ? last.exercises.map((e) => ({ slug: e.slug, setsDone: e.sets })) : [];
    expect(await completeDay(id, lastIndex, results)).toMatchObject({ blockCompleted: true });

    const next = await ProgramCycle.findOne({ userId: id, blockIndex: 2 }).lean();
    expect(next?.planVersion).toBe(PLAN_VERSION);
    expect((await getActiveProgram(id))?.days).toEqual(
      getProgram("branch-line", "none", 2)!.days,
    );
  });

  it("registers a user through better-auth and issues a session token", async () => {
    const auth = await getAuth();
    const email = `auth-${randomUUID()}@test.dev`;
    createdAuthEmails.push(email);
    const res = await auth.api.signUpEmail({
      body: { email, password: "long-enough-passphrase", name: "Smoke" },
    });
    expect(res.user.id).toBeTruthy();
    expect(res.token).toBeTruthy();
  });

  it("advances the line's block index on each restart", async () => {
    const id = d();
    await upsertProfile(id, { heightCm: 178, programSlug: "branch-line" });
    const initial = await getState(id);
    expect(initial.block?.index).toBe(1);

    const second = await startCycle(id);
    expect(second).toMatchObject({ ok: true, blockIndex: 2 });
    const third = await startCycle(id);
    expect(third).toMatchObject({ ok: true, blockIndex: 3 });

    const state = await getState(id);
    expect(state.block?.index).toBe(3);
    expect(state.today?.dayNumber).toBe(1);
    expect(state.completedCount).toBe(0);
  });
});
