import { beforeEach, describe, expect, it, vi } from "vitest";

const { upsertProfile, getState } = vi.hoisted(() => ({ upsertProfile: vi.fn(), getState: vi.fn() }));

vi.mock("@/lib/repo", () => ({ upsertProfile, getState }));
vi.mock("@/lib/session", () => ({
  apiUserId: async () => "user-1",
  sameOrigin: () => true,
  jsonError: (error: string, status: number) => Response.json({ error }, { status }),
}));

import { POST } from "@/app/api/profile/route";

const post = (body: object) =>
  POST(
    new Request("http://localhost/api/profile", {
      method: "POST",
      body: JSON.stringify({ programSlug: "core-line", ...body }),
    }),
  );

describe("POST /api/profile", () => {
  beforeEach(() => {
    upsertProfile.mockReset();
    getState.mockResolvedValue({ status: "active" });
  });

  it.each([{}, { heightCm: null, weightKg: null }])("starts a program without height or weight: %j", async (body) => {
    expect((await post(body)).status).toBe(201);
    expect(upsertProfile).toHaveBeenCalledWith("user-1", expect.objectContaining({ heightCm: null, weightKg: null }));
  });

  it("saves both when they are given", async () => {
    expect((await post({ heightCm: 180, weightKg: 75 })).status).toBe(201);
    expect(upsertProfile).toHaveBeenCalledWith("user-1", expect.objectContaining({ heightCm: 180, weightKg: 75 }));
  });

  it.each([{ heightCm: 20 }, { heightCm: "tall" }, { heightCm: "" }, { weightKg: 5 }, { weightKg: "heavy" }])(
    "still rejects impossible values: %j",
    async (body) => {
      expect((await post(body)).status).toBe(400);
      expect(upsertProfile).not.toHaveBeenCalled();
    },
  );
});
