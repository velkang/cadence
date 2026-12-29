import { describe, expect, it } from "vitest";
import { DayLog } from "@/lib/models";

const dayLog = (result: object) =>
  new DayLog({
    userId: "u",
    cycleId: "c",
    programSlug: "press-line",
    dayIndex: 0,
    completedAt: new Date(),
    results: [{ slug: "a", setsDone: 1, setsPlanned: 3, ...result }],
  });

describe("DayLog set logs", () => {
  it("keeps set logs in the stored document", () => {
    const sets = [{ setNumber: 1, reps: 8, weightKg: 42.5 }];
    const doc = dayLog({ sets });
    expect(doc.validateSync()).toBeUndefined();
    expect(doc.toObject().results[0].sets).toEqual(sets);
  });

  it("stays valid for results without set logs", () => {
    const doc = dayLog({});
    expect(doc.validateSync()).toBeUndefined();
    expect(doc.toObject().results[0].sets).toEqual([]);
  });
});
