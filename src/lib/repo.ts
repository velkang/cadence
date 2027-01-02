import { randomUUID } from "node:crypto";
import {
  getModels,
  type ProfileDoc,
  type EquipmentTierValue,
  type SetResult,
} from "./models";
import type { SetLog } from "./set-logs";
import { DELOAD_WEEK, latestLifts, type LastLift } from "./dumbbell-loads";
import {
  FIRST_PLAN_VERSION,
  PLAN_VERSION,
  getProgramPinned,
  resolveDay,
  dayDurationLabel,
} from "./programs";
import { pickMeals, type Meal } from "./meals";
import type { MealFocus as MealFocusAlias, WorkoutDay } from "./programs";
import { computeCurrentDayIndex, deriveCycleStatus, workoutAfterRest } from "./progress";

export type CycleStatus = "onboarding" | "active" | "complete";

export type ServiceState = {
  status: CycleStatus;
  profile: {
    heightCm: number | null;
    equipmentTier: EquipmentTierValue;
    programSlug: string;
    enrolledAt: string;
  } | null;
  block: {
    index: number;
    totalDays: number;
    weeks: number;
  } | null;
  today: {
    dayIndex: number;
    dayNumber: number;
    week: number;
    kind: "workout" | "rest";
    focus: string;
    duration: string;
    exerciseCount: number;
    note?: string;
  } | null;
  completedCount: number;
  completedDayIndexes: number[];
  latestWeightKg: number | null;
  weights: { kg: number; loggedAt: string }[];
  completion: { startedAt: string; lastAt: string } | null;
};

export const EMPTY_STATE: ServiceState = {
  status: "onboarding",
  profile: null,
  block: null,
  today: null,
  completedCount: 0,
  completedDayIndexes: [],
  latestWeightKg: null,
  weights: [],
  completion: null,
};

async function resolveActivePlan(profile: {
  programSlug: string;
  equipmentTier?: EquipmentTierValue;
  activeCycleId?: string;
}) {
  const { ProgramCycle } = await getModels();
  const fallbackTier = profile.equipmentTier ?? "home";
  let cycleDoc: {
    planVersion?: number;
    equipmentTier?: EquipmentTierValue;
    blockIndex?: number;
  } | null = null;
  if (profile.activeCycleId) {
    cycleDoc = await ProgramCycle.findOne({ cycleId: profile.activeCycleId })
      .select({ planVersion: 1, equipmentTier: 1, blockIndex: 1 })
      .lean();
  }
  const tier = cycleDoc?.equipmentTier ?? fallbackTier;
  const planVersion = cycleDoc?.planVersion ?? FIRST_PLAN_VERSION;
  const blockIndex = cycleDoc?.blockIndex ?? 1;
  const program = getProgramPinned(planVersion, profile.programSlug, tier, blockIndex);
  return { program, tier, blockIndex };
}

export async function getState(userId: string | null): Promise<ServiceState> {
  if (!userId) return EMPTY_STATE;
  const { Profile, WeightEntry, DayLog } = await getModels();
  const profile = await Profile.findOne({ userId }).lean();
  if (!profile) return EMPTY_STATE;

  if (profile.activeCycleId) {
    await ensureCycleRecord(
      userId,
      profile.activeCycleId,
      profile.programSlug,
      profile.equipmentTier ?? "home",
      profile.enrolledAt,
      1,
      // Only blocks started before cycles were recorded are missing here
      FIRST_PLAN_VERSION,
    );
  }

  const { program, blockIndex } = await resolveActivePlan(profile);
  const cycleId = profile.activeCycleId;

  await DayLog.updateMany(
    { userId, cycleId: { $exists: false } },
    { $set: { cycleId } },
  );

  const logs = await DayLog.find({ userId, cycleId }).sort({ dayIndex: 1 }).lean();
  const completedDayIndexes = logs.map((l) => l.dayIndex);
  const complete = deriveCycleStatus(logs.length) === "complete";
  const dayIndex = computeCurrentDayIndex(completedDayIndexes);
  const day = !complete && program ? resolveDay(program, dayIndex) : null;
  const weights = await WeightEntry.find({ userId }).sort({ loggedAt: 1 }).lean();
  const latest = weights.length ? weights[weights.length - 1] : null;

  return {
    status: deriveCycleStatus(logs.length),
    profile: {
      heightCm: profile.heightCm ?? null,
      equipmentTier: profile.equipmentTier ?? "home",
      programSlug: profile.programSlug,
      enrolledAt: profile.enrolledAt.toISOString(),
    },
    block: program
      ? { index: blockIndex, totalDays: program.days.length, weeks: Math.ceil(program.days.length / 7) }
      : null,
    today:
      day && program
        ? {
            dayIndex,
            dayNumber: day.day,
            week: day.week,
            kind: day.kind,
            focus: day.focus,
            duration: dayDurationLabel(day),
            exerciseCount: day.kind === "workout" ? day.exercises.length : 0,
            note: day.kind === "rest" ? day.note : undefined,
          }
        : null,
    completedCount: logs.length,
    completedDayIndexes,
    latestWeightKg: latest ? latest.kg : null,
    weights: weights.map((w) => ({ kg: w.kg, loggedAt: w.loggedAt.toISOString() })),
    completion:
      complete && logs.length > 0
        ? {
            startedAt: logs[0].completedAt.toISOString(),
            lastAt: logs[logs.length - 1].completedAt.toISOString(),
          }
        : null,
  };
}

function newCycleId(): string {
  return `cyc_${randomUUID()}`;
}

async function ensureCycleRecord(
  userId: string,
  cycleId: string,
  programSlug: string,
  equipmentTier: EquipmentTierValue,
  startedAt = new Date(),
  blockIndex = 1,
  planVersion: number = PLAN_VERSION,
): Promise<void> {
  const { ProgramCycle } = await getModels();
  await ProgramCycle.updateOne(
    { cycleId },
    {
      $setOnInsert: {
        userId,
        cycleId,
        programSlug,
        equipmentTier,
        planVersion,
        blockIndex,
        startedAt,
      },
    },
    { upsert: true },
  );
}

async function nextBlockIndex(userId: string, programSlug: string): Promise<number> {
  const { ProgramCycle } = await getModels();
  const last = await ProgramCycle.findOne({ userId, programSlug })
    .sort({ blockIndex: -1 })
    .select({ blockIndex: 1 })
    .lean();
  return (last?.blockIndex ?? 0) + 1;
}

export async function upsertProfile(
  userId: string,
  input: {
    heightCm?: number | null;
    programSlug: string;
    equipmentTier?: EquipmentTierValue;
    weightKg?: number | null;
  },
): Promise<ProfileDoc> {
  const { Profile, WeightEntry } = await getModels();
  const existing = await Profile.findOne({ userId });
  if (existing) {
    if (input.heightCm != null) existing.heightCm = input.heightCm;
    if (input.equipmentTier && input.equipmentTier !== existing.equipmentTier) {
      existing.equipmentTier = input.equipmentTier;
    }
    if (existing.programSlug !== input.programSlug) {
      existing.programSlug = input.programSlug;
      existing.activeCycleId = newCycleId();
      existing.enrolledAt = new Date();
    }
    // Record the cycle first: a profile must never point at a cycle that doesn't exist yet
    await ensureCycleRecord(
      userId,
      existing.activeCycleId,
      existing.programSlug,
      existing.equipmentTier ?? "home",
      existing.enrolledAt,
      await nextBlockIndex(userId, existing.programSlug),
    );
    await existing.save();
  } else {
    const activeCycleId = newCycleId();
    const equipmentTier = input.equipmentTier ?? "home";
    const enrolledAt = new Date();
    await ensureCycleRecord(userId, activeCycleId, input.programSlug, equipmentTier, enrolledAt);
    await Profile.create({
      userId,
      ...(input.heightCm != null && { heightCm: input.heightCm }),
      equipmentTier,
      programSlug: input.programSlug,
      activeCycleId,
      enrolledAt,
    });
  }
  if (input.weightKg != null) {
    await WeightEntry.create({ userId, kg: input.weightKg, loggedAt: new Date() });
  }
  const saved = await Profile.findOne({ userId });
  if (!saved) throw new Error("Profile disappeared after write.");
  return saved;
}

export type CycleOutcome =
  | { error: string; status: 401 | 400 }
  | { ok: true; cycleId: string; programSlug: string; blockIndex: number };

export async function startCycle(
  userId: string,
  programSlug?: string,
  equipmentTier?: EquipmentTierValue,
): Promise<CycleOutcome> {
  const { Profile } = await getModels();
  const profile = await Profile.findOne({ userId });
  if (!profile) return { error: "No profile.", status: 401 as const };
  const tier = equipmentTier ?? profile.equipmentTier ?? "home";
  const targetSlug = programSlug ?? profile.programSlug;
  const program = getProgramPinned(PLAN_VERSION, targetSlug, tier);
  if (!program) {
    return { error: "That program isn't available with this equipment.", status: 400 as const };
  }
  const blockIndex = await nextBlockIndex(userId, targetSlug);
  profile.activeCycleId = newCycleId();
  profile.equipmentTier = tier;
  if (programSlug) profile.programSlug = programSlug;
  profile.enrolledAt = new Date();
  await ensureCycleRecord(
    userId,
    profile.activeCycleId,
    profile.programSlug,
    tier,
    profile.enrolledAt,
    blockIndex,
  );
  await profile.save();
  return {
    ok: true as const,
    cycleId: profile.activeCycleId,
    programSlug: profile.programSlug,
    blockIndex,
  };
}

export async function getActiveProgram(userId: string | null) {
  if (!userId) return null;
  const { Profile } = await getModels();
  const profile = await Profile.findOne({ userId }).lean();
  if (!profile) return null;
  const { program } = await resolveActivePlan(profile);
  return program ?? null;
}

export async function hasProfile(userId: string): Promise<boolean> {
  const { Profile } = await getModels();
  return (await Profile.countDocuments({ userId })) > 0;
}

export async function addWeight(userId: string, kg: number) {
  const { WeightEntry } = await getModels();
  const entry = await WeightEntry.create({ userId, kg, loggedAt: new Date() });
  return { id: String(entry._id), kg: entry.kg, loggedAt: entry.loggedAt };
}

export type CompleteOutcome =
  | { error: string; status: 401 | 409 | 422 }
  | {
      ok: true;
      dayIndex: number;
      status: "completed" | "partial";
      completedAt: Date;
      blockCompleted?: boolean;
      nextBlockIndex?: number;
    };

/** Enough to cover several blocks of any exercise. */
const RECENT_WEIGHED_WORKOUTS = 60;

/** Marks the rest days from `from` up to (not including) `to` as done. */
async function logSkippedRest(
  userId: string,
  { activeCycleId, programSlug }: { activeCycleId: string; programSlug: string },
  from: number,
  to: number,
): Promise<void> {
  const { DayLog } = await getModels();
  const completedAt = new Date();
  for (let dayIndex = from; dayIndex < to; dayIndex++) {
    await DayLog.updateOne(
      { userId, cycleId: activeCycleId, dayIndex },
      { $setOnInsert: { programSlug, status: "completed", results: [], completedAt } },
      { upsert: true },
    );
  }
}

type SubmittedSet = { slug: string; setsDone: number; sets?: SetLog[] };

export async function completeDay(
  userId: string,
  dayIndex: number,
  submitted: SubmittedSet[],
): Promise<CompleteOutcome> {
  const { Profile, DayLog, ProgramCycle } = await getModels();
  const profile = await Profile.findOne({ userId });
  if (!profile) return { error: "No profile.", status: 401 };
  const { program, tier, blockIndex } = await resolveActivePlan({
    programSlug: profile.programSlug,
    equipmentTier: profile.equipmentTier,
    activeCycleId: profile.activeCycleId,
  });
  if (!program) return { error: "Enrolled program no longer exists.", status: 409 };
  if (dayIndex < 0 || dayIndex >= program.days.length) {
    return { error: `dayIndex must be 0–${program.days.length - 1}.`, status: 422 };
  }

  const existing = await DayLog.findOne({
    userId,
    cycleId: profile.activeCycleId,
    dayIndex,
  }).lean();
  if (existing) {
    return {
      ok: true,
      dayIndex,
      status: existing.status ?? "completed",
      completedAt: existing.completedAt,
    };
  }

  const logs = await DayLog.find({ userId, cycleId: profile.activeCycleId })
    .select({ dayIndex: 1 })
    .lean();
  const completedDayIndexes = logs.map((l) => l.dayIndex);
  if (deriveCycleStatus(completedDayIndexes.length) === "complete") {
    return { error: "This block is already complete — the next one boards automatically.", status: 409 };
  }
  const current = computeCurrentDayIndex(completedDayIndexes);
  const ahead = workoutAfterRest(program.days, current);
  if (dayIndex !== current && dayIndex !== ahead) {
    const open = ahead == null ? `day ${current + 1}` : `day ${current + 1} or ${ahead + 1}`;
    return { error: `Only ${open} can be completed right now.`, status: 409 };
  }

  const day = resolveDay(program, dayIndex);
  let finalResults: SetResult[] = [];
  let dayStatus: "completed" | "partial";

  if (day.kind === "rest") {
    if (submitted.length > 0) {
      return { error: "Rest days record no results.", status: 422 };
    }
    dayStatus = "completed";
  } else {
    const prescribed = day.exercises;
    const matches =
      submitted.length === prescribed.length &&
      submitted.every((r) => prescribed.some((e) => e.slug === r.slug));
    if (!matches) {
      return { error: "Submitted exercises do not match today's prescription.", status: 422 };
    }
    finalResults = prescribed.map((e) => {
      const sub = submitted.find((r) => r.slug === e.slug);
      const planned = e.sets;
      const raw = Math.floor(Number(sub?.setsDone ?? 0));
      const setsDone = Math.max(0, Math.min(planned, raw));
      const sets = (sub?.sets ?? []).filter((log) => log.setNumber <= setsDone);
      return { slug: e.slug, setsDone, setsPlanned: planned, sets };
    });
    const any = finalResults.some((r) => r.setsDone > 0);
    if (!any) {
      return { error: "No sets logged — complete at least one set to finish the workout.", status: 422 };
    }
    const all = finalResults.every((r) => r.setsDone >= r.setsPlanned);
    dayStatus = all ? "completed" : "partial";
  }

  // Training on a rest day: everything between the current day and this workout is rest
  await logSkippedRest(userId, profile, current, dayIndex);
  const log = await DayLog.findOneAndUpdate(
    { userId, cycleId: profile.activeCycleId, dayIndex },
    {
      userId,
      cycleId: profile.activeCycleId,
      programSlug: profile.programSlug,
      dayIndex,
      status: dayStatus,
      results: finalResults,
      completedAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  if (dayIndex === program.days.length - 1) {
    await ProgramCycle.updateOne(
      { userId, cycleId: profile.activeCycleId },
      { $set: { completedAt: log.completedAt } },
    );
    const nextBlock = blockIndex + 1;
    const nextCycleId = newCycleId();
    await ProgramCycle.updateOne(
      { cycleId: nextCycleId },
      {
        $setOnInsert: {
          userId,
          cycleId: nextCycleId,
          programSlug: profile.programSlug,
          equipmentTier: tier,
          planVersion: PLAN_VERSION,
          blockIndex: nextBlock,
          startedAt: log.completedAt,
        },
      },
      { upsert: true },
    );
    await Profile.updateOne(
      { userId },
      { $set: { activeCycleId: nextCycleId, enrolledAt: log.completedAt } },
    );
    return {
      ok: true,
      dayIndex: log.dayIndex,
      status: dayStatus,
      completedAt: log.completedAt,
      blockCompleted: true,
      nextBlockIndex: nextBlock,
    };
  }
  return { ok: true, dayIndex: log.dayIndex, status: dayStatus, completedAt: log.completedAt };
}

export async function getActiveDayLog(userId: string, dayIndex: number) {
  const { Profile, DayLog } = await getModels();
  const profile = await Profile.findOne({ userId }).lean();
  if (!profile) return null;
  const log = await DayLog.findOne({
    userId,
    cycleId: profile.activeCycleId,
    dayIndex,
  }).lean();
  if (!log) return null;
  return {
    status: log.status ?? ("completed" as const),
    completedAt: log.completedAt.toISOString(),
    results: log.results.map((result) => ({
      slug: result.slug,
      setsDone: result.setsDone,
      setsPlanned: result.setsPlanned,
      sets: (result.sets ?? []).map(
        ({ setNumber, reps, weightKg }): SetLog => ({
          setNumber,
          ...(reps != null && { reps }),
          ...(weightKg != null && { weightKg }),
        }),
      ),
    })),
  };
}

type CycleDoc = { cycleId: string; planVersion?: number; equipmentTier?: EquipmentTierValue; blockIndex?: number };

/** The workout a log was for, from the plan its block was pinned to. */
function plannedWorkout(
  log: { programSlug: string; dayIndex: number },
  cycle: CycleDoc | undefined,
): WorkoutDay | undefined {
  const program =
    cycle &&
    getProgramPinned(
      cycle.planVersion ?? FIRST_PLAN_VERSION,
      log.programSlug,
      cycle.equipmentTier ?? "home",
      cycle.blockIndex ?? 1,
    );
  const day = program && resolveDay(program, log.dayIndex);
  return day?.kind === "workout" ? day : undefined;
}

/** How each of these exercises went the last time a weight was logged, across every block. */
export async function getLastLifts(userId: string, slugs: readonly string[]): Promise<Record<string, LastLift>> {
  const { DayLog, ProgramCycle } = await getModels();
  const logs = await DayLog.find({
    userId,
    results: { $elemMatch: { slug: { $in: slugs }, "sets.weightKg": { $gt: 0 } } },
  })
    .sort({ completedAt: -1 })
    .limit(RECENT_WEIGHED_WORKOUTS)
    .select({ results: 1, cycleId: 1, programSlug: 1, dayIndex: 1 })
    .lean();
  const cycles: CycleDoc[] = await ProgramCycle.find({ userId, cycleId: { $in: logs.map((log) => log.cycleId) } })
    .select({ cycleId: 1, planVersion: 1, equipmentTier: 1, blockIndex: 1 })
    .lean();
  const cycleById = new Map(cycles.map((cycle) => [cycle.cycleId, cycle]));
  return latestLifts(
    logs.map((log) => {
      const workout = plannedWorkout(log, cycleById.get(log.cycleId));
      const reps = new Map(workout?.exercises.map((e) => [e.slug, e.reps]));
      return {
        deload: workout?.week === DELOAD_WEEK,
        results: log.results
          .filter((result) => slugs.includes(result.slug))
          .map(({ slug, setsPlanned, sets }) => ({ slug, setsPlanned, sets, repsPlanned: reps.get(slug) })),
      };
    }),
  );
}

export async function getProgress(userId: string | null) {
  if (!userId) {
    return { weights: [], days: [], cycles: [], streak: 0 };
  }
  const { WeightEntry, DayLog, ProgramCycle } = await getModels();
  const weights = await WeightEntry.find({ userId }).sort({ loggedAt: 1 }).lean();
  const days = await DayLog.find({ userId }).sort({ completedAt: 1 }).lean();
  const cycles = await ProgramCycle.find({ userId }).sort({ startedAt: 1 }).lean();
  const counts = new Map<string, number>();
  for (const day of days) counts.set(day.cycleId, (counts.get(day.cycleId) ?? 0) + 1);

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const probe = new Date(today);
    probe.setDate(probe.getDate() - i);
    const iso = probe.toISOString().slice(0, 10);
    const hit = days.some((d) => d.completedAt.toISOString().slice(0, 10) === iso);
    if (hit) streak++;
    else if (i > 0) break;
  }

  return {
    weights: weights.map((w) => ({ kg: w.kg, loggedAt: w.loggedAt.toISOString() })),
    days: days.map((d) => ({
      cycleId: d.cycleId ?? "legacy",
      programSlug: d.programSlug,
      dayIndex: d.dayIndex,
      status: d.status ?? ("completed" as const),
      completedAt: d.completedAt,
      results: d.results,
    })),
    cycles: cycles.map((cycle) => ({
      cycleId: cycle.cycleId,
      programSlug: cycle.programSlug,
      blockIndex: cycle.blockIndex ?? 1,
      completedDays: counts.get(cycle.cycleId) ?? 0,
      startedAt: cycle.startedAt.toISOString(),
      lastAt: (cycle.completedAt ?? cycle.startedAt).toISOString(),
    })),
    streak,
  };
}

export function mealsForToday(
  programSlug: string,
  dayIndex: number,
): {
  focus: string;
  mealFocus: MealFocusAlias;
  slots: Record<"breakfast" | "lunch" | "dinner" | "recovery", Meal>;
} | null {
  const program = getProgramPinned(PLAN_VERSION, programSlug, "home");
  if (!program || dayIndex < 0 || dayIndex >= program.days.length) return null;
  const day = resolveDay(program, dayIndex);
  return { focus: day.focus, mealFocus: day.mealFocus, slots: pickMeals(day.mealFocus, day.day) };
}
