export type SetLog = {
  setNumber: number;
  reps?: number;
  weightKg?: number;
};

export type SubmittedResult = {
  slug: string;
  setsDone: number;
  sets: SetLog[];
};

export type SetEntry = { ok: true; log: SetLog | null } | { ok: false; error: string };

export const MAX_LOG_WEIGHT_KG = 1000;
export const MAX_LOG_REPS = 1000;
const MAX_SETS_PER_EXERCISE = 20;
const MAX_EXERCISES = 12;
const MAX_SLUG_LENGTH = 120;

function isValidReps(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= MAX_LOG_REPS;
}

function isValidWeight(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX_LOG_WEIGHT_KG
  );
}

/** Reads the player's text fields. Blank fields mean the set has nothing to log. */
export function parseSetEntry(
  setNumber: number,
  weightText: string,
  repsText: string,
  plannedReps: number | undefined,
): SetEntry {
  const weightInput = weightText.trim().replace(",", ".");
  const repsInput = repsText.trim();
  if (!weightInput && !repsInput) return { ok: true, log: null };

  const weightKg = weightInput ? Number(weightInput) : undefined;
  if (weightKg !== undefined && !isValidWeight(weightKg)) {
    return { ok: false, error: `Weight must be between 0 and ${MAX_LOG_WEIGHT_KG} kg.` };
  }
  const reps = repsInput ? Number(repsInput) : plannedReps;
  if (reps !== undefined && !isValidReps(reps)) {
    return { ok: false, error: `Reps must be a whole number from 1 to ${MAX_LOG_REPS}.` };
  }
  return {
    ok: true,
    log: {
      setNumber,
      ...(reps !== undefined && { reps }),
      ...(weightKg !== undefined && { weightKg }),
    },
  };
}

function parseSetLog(value: unknown): SetLog | null {
  if (typeof value !== "object" || value === null) return null;
  const { setNumber, reps, weightKg } = value as Record<string, unknown>;
  if (
    !Number.isInteger(setNumber) ||
    (setNumber as number) < 1 ||
    (setNumber as number) > MAX_SETS_PER_EXERCISE
  ) {
    return null;
  }
  if (reps === undefined && weightKg === undefined) return null;
  if (reps !== undefined && !isValidReps(reps)) return null;
  if (weightKg !== undefined && !isValidWeight(weightKg)) return null;
  return {
    setNumber: setNumber as number,
    ...(reps !== undefined && { reps }),
    ...(weightKg !== undefined && { weightKg }),
  };
}

/** Validates untrusted set logs. Returns null when any entry is invalid. */
export function parseSetLogs(value: unknown): SetLog[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_SETS_PER_EXERCISE) return null;
  const logs = value.map(parseSetLog);
  if (!logs.every((log): log is SetLog => log !== null)) return null;
  return new Set(logs.map((log) => log.setNumber)).size === logs.length ? logs : null;
}

/** Validates the exercises submitted with a workout. Returns null when a set log is invalid. */
export function parseSubmittedResults(value: unknown): SubmittedResult[] | null {
  if (!Array.isArray(value)) return [];
  const results = value.slice(0, MAX_EXERCISES).map((r): SubmittedResult | null => {
    const sets = parseSetLogs(r?.sets);
    return (
      sets && {
        slug: String(r?.slug ?? "").slice(0, MAX_SLUG_LENGTH),
        setsDone: Number(r?.setsDone) || 0,
        sets,
      }
    );
  });
  return results.every((r): r is SubmittedResult => r !== null) ? results : null;
}

export function formatSetLog({ setNumber, reps, weightKg }: SetLog): string {
  if (weightKg === undefined) return `S${setNumber}: ${reps} reps`;
  return `S${setNumber}: ${weightKg}kg${reps === undefined ? "" : ` × ${reps}`}`;
}
