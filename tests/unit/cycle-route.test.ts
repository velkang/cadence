import { beforeEach, describe, expect, it, vi } from "vitest";

const { startCycle } = vi.hoisted(() => ({ startCycle: vi.fn() }));

vi.mock("@/lib/repo", () => ({ startCycle }));
vi.mock("@/lib/session", () => ({
  apiUserId: async () => "user-1",
  sameOrigin: () => true,
  jsonError: (error: string, status: number) => Response.json({ error }, { status }),
}));

import { POST } from "@/app/api/cycle/route";

const post = (body: unknown) =>
  POST(new Request("http://localhost/api/cycle", { method: "POST", body: JSON.stringify(body) }));

describe("POST /api/cycle", () => {
  beforeEach(() => {
    startCycle.mockReset();
    startCycle.mockResolvedValue({ ok: true });
  });

  it("passes the chosen equipment through", async () => {
    expect((await post({ equipmentTier: "dumbbells" })).status).toBe(201);
    expect(startCycle).toHaveBeenCalledWith("user-1", undefined, "dumbbells");
  });

  it("still restarts a block without an equipment change", async () => {
    expect((await post({})).status).toBe(201);
    expect(startCycle).toHaveBeenCalledWith("user-1", undefined, undefined);
  });

  it("rejects unknown equipment", async () => {
    expect((await post({ equipmentTier: "yacht" })).status).toBe(400);
    expect(startCycle).not.toHaveBeenCalled();
  });
});
