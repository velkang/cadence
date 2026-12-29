import { describe, it, expect } from "vitest";
import {
  formatSetLog,
  parseSetEntry,
  parseSetLogs,
  parseSubmittedResults,
} from "@/lib/set-logs";

describe("parseSetEntry", () => {
  it("records nothing when both fields are blank", () => {
    expect(parseSetEntry(1, "", " ", 10)).toEqual({ ok: true, log: null });
  });

  it("falls back to planned reps when only weight is entered", () => {
    expect(parseSetEntry(2, "42.5", "", 10)).toEqual({
      ok: true,
      log: { setNumber: 2, reps: 10, weightKg: 42.5 },
    });
  });

  it("never invents reps for timed exercises", () => {
    expect(parseSetEntry(1, "20", "", undefined)).toEqual({
      ok: true,
      log: { setNumber: 1, weightKg: 20 },
    });
  });

  it("keeps reps without weight and accepts a decimal comma", () => {
    expect(parseSetEntry(1, "", "8", 10)).toEqual({ ok: true, log: { setNumber: 1, reps: 8 } });
    expect(parseSetEntry(1, "42,5", "8", 10)).toMatchObject({ log: { weightKg: 42.5 } });
  });

  it.each([
    ["abc", ""],
    ["-5", ""],
    ["1001", ""],
    ["", "8.5"],
    ["", "0"],
    ["", "12x"],
  ])("rejects weight %j with reps %j", (kg, reps) => {
    expect(parseSetEntry(1, kg, reps, 10).ok).toBe(false);
  });
});

describe("parseSetLogs", () => {
  it("treats a missing list as empty", () => {
    expect(parseSetLogs(undefined)).toEqual([]);
  });

  it("keeps known fields only", () => {
    expect(parseSetLogs([{ setNumber: 1, reps: 8, weightKg: 40, extra: "x" }])).toEqual([
      { setNumber: 1, reps: 8, weightKg: 40 },
    ]);
  });

  it.each([
    ["not a list", "x"],
    ["null entry", [null]],
    ["empty entry", [{ setNumber: 1 }]],
    ["bad set number", [{ setNumber: 0, reps: 8 }]],
    ["string weight", [{ setNumber: 1, weightKg: "40" }]],
    ["duplicate set", [{ setNumber: 1, reps: 8 }, { setNumber: 1, reps: 9 }]],
    ["too many", Array.from({ length: 21 }, (_, i) => ({ setNumber: i + 1, reps: 8 }))],
  ])("rejects %s", (_name, input) => {
    expect(parseSetLogs(input)).toBeNull();
  });
});

describe("parseSubmittedResults", () => {
  it("accepts results with and without logs", () => {
    expect(
      parseSubmittedResults([
        { slug: "a", setsDone: 2, sets: [{ setNumber: 2, reps: 8 }] },
        { slug: "b", setsDone: 1 },
      ]),
    ).toEqual([
      { slug: "a", setsDone: 2, sets: [{ setNumber: 2, reps: 8 }] },
      { slug: "b", setsDone: 1, sets: [] },
    ]);
  });

  it("returns null when any log is invalid", () => {
    expect(parseSubmittedResults([{ slug: "a", setsDone: 1, sets: [{ setNumber: 1, reps: -1 }] }])).toBeNull();
  });
});

describe("formatSetLog", () => {
  it("labels by the real set number", () => {
    expect(formatSetLog({ setNumber: 3, reps: 8, weightKg: 40 })).toBe("S3: 40kg × 8");
    expect(formatSetLog({ setNumber: 1, reps: 8 })).toBe("S1: 8 reps");
    expect(formatSetLog({ setNumber: 2, weightKg: 20 })).toBe("S2: 20kg");
  });
});
