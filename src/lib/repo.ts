import { randomUUID } from "node:crypto";
import { connectDB } from "./db";
import { Profile, WeightEntry, DayLog, ProgramCycle, type ProfileDoc } from "./models";
import { getProgram, resolveDay, dayDurationLabel } from "./programs";
import { pickMeals, type Meal } from "./meals";
import { computeCurrentDayIndex, deriveCycleStatus } from "./progress";

export type CycleStatus = "onboarding" | "active" | "complete";

export type ServiceState = {
  status: CycleStatus;
  profile: {
    heightCm: number;
    programSlug: string;
    enrolledAt: string;
  } | null;
  today: {
    dayIndex: number;
    dayNumber: number;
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
  today: null,
  completedCount: 0,
  completedDayIndexes: [],
  latestWeightKg: null,
  weights: [],
  completion: null,
};

export async function getState(deviceId: string | null): Promise<ServiceState> {
  if (!deviceId) return EMPTY_STATE;
  await connectDB();
  const profile = await Profile.findOne({ deviceId }).lean();
  if (!profile) return EMPTY_STATE;

  if (profile.activeCycleId) {
    await ensureCycleRecord(
      deviceId,
      profile.activeCycleId,
      profile.programSlug,
      profile.enrolledAt,
    );
  }

  const program = getProgram(profile.programSlug);
  const cycleId = profile.activeCycleId;

  await DayLog.updateMany(
    { deviceId, cycleId: { $exists: false } },
    { $set: { cycleId } },
  );

  const logs = await DayLog.find({ deviceId, cycleId }).sort({ dayIndex: 1 }).lean();
  const completedDayIndexes = logs.map((l) => l.dayIndex);
  const complete = deriveCycleStatus(logs.length) === "complete";
  const dayIndex = computeCurrentDayIndex(completedDayIndexes);
  const day = !complete && program ? resolveDay(program, dayIndex) : null;
  const weights = await WeightEntry.find({ deviceId }).sort({ loggedAt: 1 }).lean();
  const latest = weights.length ? weights[weights.length - 1] : null;

  return {
    status: deriveCycleStatus(logs.length),
    profile: {
      heightCm: profile.heightCm,
      programSlug: profile.programSlug,
      enrolledAt: profile.enrolledAt.toISOString(),
    },
    today:
      day && program
        ? {
            dayIndex,
            dayNumber: day.day,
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
  deviceId: string,
  cycleId: string,
  programSlug: string,
  startedAt = new Date(),
): Promise<void> {
  await ProgramCycle.updateOne(
    { cycleId },
    { $setOnInsert: { deviceId, cycleId, programSlug, startedAt } },
    { upsert: true },
  );
}

export async function upsertProfile(
  deviceId: string,
  input: { heightCm: number; programSlug: string; weightKg?: number | null },
): Promise<ProfileDoc> {
  await connectDB();
  const existing = await Profile.findOne({ deviceId });
  if (existing) {
    existing.heightCm = input.heightCm;
    if (existing.programSlug !== input.programSlug) {
      existing.programSlug = input.programSlug;
      existing.activeCycleId = newCycleId();
      existing.enrolledAt = new Date();
    }
    await existing.save();
    await ensureCycleRecord(
      deviceId,
      existing.activeCycleId,
      existing.programSlug,
      existing.enrolledAt,
    );
  } else {
    const created = await Profile.create({
      deviceId,
      heightCm: input.heightCm,
      programSlug: input.programSlug,
      activeCycleId: newCycleId(),
      enrolledAt: new Date(),
    });
    await ensureCycleRecord(
      deviceId,
      created.activeCycleId,
      created.programSlug,
      created.enrolledAt,
    );
  }
  if (input.weightKg != null) {
    await WeightEntry.create({ deviceId, kg: input.weightKg, loggedAt: new Date() });
  }
  const saved = await Profile.findOne({ deviceId });
  if (!saved) throw new Error("Profile disappeared after write.");
  return saved;
}

export type CycleOutcome =
  | { error: string; status: 401 | 400 }
  | { ok: true; cycleId: string; programSlug: string };

export async function startCycle(
  deviceId: string,
  programSlug?: string,
): Promise<CycleOutcome> {
  await connectDB();
  const profile = await Profile.findOne({ deviceId });
  if (!profile) return { error: "No profile.", status: 401 as const };
  if (programSlug && !getProgram(programSlug)) {
    return { error: "Unknown program.", status: 400 as const };
  }
  profile.activeCycleId = newCycleId();
  if (programSlug) profile.programSlug = programSlug;
  profile.enrolledAt = new Date();
  await profile.save();
  await ensureCycleRecord(
    deviceId,
    profile.activeCycleId,
    profile.programSlug,
    profile.enrolledAt,
  );
  return { ok: true as const, cycleId: profile.activeCycleId, programSlug: profile.programSlug };
}

export async function hasProfile(deviceId: string): Promise<boolean> {
  await connectDB();
  return (await Profile.countDocuments({ deviceId })) > 0;
}

export async function addWeight(deviceId: string, kg: number) {
  await connectDB();
  const entry = await WeightEntry.create({ deviceId, kg, loggedAt: new Date() });
  return { id: String(entry._id), kg: entry.kg, loggedAt: entry.loggedAt };
}

export type CompleteOutcome =
  | { error: string; status: 401 | 409 | 422 }
  | { ok: true; dayIndex: number; status: "completed" | "partial"; completedAt: Date };

type SubmittedSet = { slug: string; setsDone: number };

export async function completeDay(
  deviceId: string,
  dayIndex: number,
  submitted: SubmittedSet[],
): Promise<CompleteOutcome> {
  await connectDB();
  const profile = await Profile.findOne({ deviceId });
  if (!profile) return { error: "No profile.", status: 401 };
  const program = getProgram(profile.programSlug);
  if (!program) return { error: "Enrolled program no longer exists.", status: 409 };

  const existing = await DayLog.findOne({
    deviceId,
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

  const logs = await DayLog.find({ deviceId, cycleId: profile.activeCycleId })
    .select({ dayIndex: 1 })
    .lean();
  const completedDayIndexes = logs.map((l) => l.dayIndex);
  if (deriveCycleStatus(completedDayIndexes.length) === "complete") {
    return { error: "This cycle is already complete — start a new one.", status: 409 };
  }
  const current = computeCurrentDayIndex(completedDayIndexes);
  if (dayIndex !== current) {
    return { error: `Only day ${current + 1} can be completed right now.`, status: 409 };
  }

  const day = resolveDay(program, dayIndex);
  let finalResults: { slug: string; setsDone: number; setsPlanned: number }[] = [];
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
      return { slug: e.slug, setsDone: Math.max(0, Math.min(planned, raw)), setsPlanned: planned };
    });
    const any = finalResults.some((r) => r.setsDone > 0);
    if (!any) {
      return { error: "No sets logged — land at least one set to close the service.", status: 422 };
    }
    const all = finalResults.every((r) => r.setsDone >= r.setsPlanned);
    dayStatus = all ? "completed" : "partial";
  }

  const log = await DayLog.findOneAndUpdate(
    { deviceId, cycleId: profile.activeCycleId, dayIndex },
    {
      deviceId,
      cycleId: profile.activeCycleId,
      programSlug: profile.programSlug,
      dayIndex,
      status: dayStatus,
      results: finalResults,
      completedAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  if (dayIndex === 29) {
    await ProgramCycle.updateOne(
      { deviceId, cycleId: profile.activeCycleId },
      { $set: { completedAt: log.completedAt } },
    );
  }
  return { ok: true, dayIndex: log.dayIndex, status: dayStatus, completedAt: log.completedAt };
}

export async function getActiveDayLog(deviceId: string, dayIndex: number) {
  await connectDB();
  const profile = await Profile.findOne({ deviceId }).lean();
  if (!profile) return null;
  const log = await DayLog.findOne({
    deviceId,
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
    })),
  };
}

export async function getProgress(deviceId: string | null) {
  if (!deviceId) {
    return { weights: [], days: [], cycles: [], streak: 0 };
  }
  await connectDB();
  const weights = await WeightEntry.find({ deviceId }).sort({ loggedAt: 1 }).lean();
  const days = await DayLog.find({ deviceId }).sort({ completedAt: 1 }).lean();
  const cycles = await ProgramCycle.find({ deviceId }).sort({ startedAt: 1 }).lean();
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
): { focus: string; slots: Record<"breakfast" | "lunch" | "dinner" | "recovery", Meal> } | null {
  const program = getProgram(programSlug);
  if (!program) return null;
  const day = resolveDay(program, dayIndex);
  return { focus: day.focus, slots: pickMeals(day.mealFocus, day.day) };
}
