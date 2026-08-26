import { ensureDeviceId, getDeviceId, jsonError, sameOrigin } from "@/lib/session";
import { getState, upsertProfile } from "@/lib/repo";
import { getProgram } from "@/lib/programs";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getState(await getDeviceId());
  return Response.json(state);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("Cross-origin request rejected.", 403);
  const body = await request.json().catch(() => null);
  const heightCm = Number(body?.heightCm);
  const programSlug = String(body?.programSlug ?? "");
  const weightKg = body?.weightKg != null ? Number(body.weightKg) : null;

  if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
    return jsonError("Height must be between 100 and 250 cm.", 400);
  }
  if (!getProgram(programSlug)) {
    return jsonError("Unknown program.", 400);
  }
  if (weightKg != null && (!Number.isFinite(weightKg) || weightKg < 25 || weightKg > 400)) {
    return jsonError("Weight must be between 25 and 400 kg.", 400);
  }

  const deviceId = await ensureDeviceId(request);
  await upsertProfile(deviceId, { heightCm, programSlug, weightKg });
  const state = await getState(deviceId);
  return Response.json(state, { status: 201 });
}
