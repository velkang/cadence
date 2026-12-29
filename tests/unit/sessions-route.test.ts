import { beforeEach, describe, expect, it, vi } from "vitest";

const { completeDay } = vi.hoisted(() => ({ completeDay: vi.fn() }));

vi.mock("@/lib/repo", () => ({ completeDay }));
vi.mock("@/lib/session", () => ({
  apiUserId: async () => "user-1",
  sameOrigin: () => true,
  jsonError: (error: string, status: number) => Response.json({ error }, { status }),
}));

import { POST } from "@/app/api/sessions/route";

const post = (results: unknown) =>
  POST(
    new Request("http://localhost/api/sessions", {
      method: "POST",
      body: JSON.stringify({ dayIndex: 0, results }),
    }),
  );

describe("POST /api/sessions", () => {
  beforeEach(() => {
    completeDay.mockReset();
    completeDay.mockResolvedValue({ ok: true, dayIndex: 0, status: "completed" });
  });

  it("passes set logs through to the repository", async () => {
    const results = [{ slug: "a", setsDone: 1, sets: [{ setNumber: 1, reps: 8, weightKg: 40 }] }];
    expect((await post(results)).status).toBe(200);
    expect(completeDay).toHaveBeenCalledWith("user-1", 0, results);
  });

  it("rejects invalid set logs without saving", async () => {
    const res = await post([{ slug: "a", setsDone: 1, sets: [{ setNumber: 1, weightKg: -4 }] }]);
    expect(res.status).toBe(400);
    expect(completeDay).not.toHaveBeenCalled();
  });
});
