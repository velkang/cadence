import { getDeviceId, jsonError, sameOrigin } from "@/lib/session";
import { addWeight, hasProfile } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("Cross-origin request rejected.", 403);
  const body = await request.json().catch(() => null);
  const kg = Number(body?.kg);
  if (!Number.isFinite(kg) || kg < 25 || kg > 400) {
    return jsonError("Weight must be between 25 and 400 kg.", 400);
  }
  const deviceId = await getDeviceId();
  if (!deviceId) return jsonError("No active ticket.", 401);
  if (!(await hasProfile(deviceId))) return jsonError("No active ticket.", 401);
  const entry = await addWeight(deviceId, kg);
  return Response.json(entry, { status: 201 });
}
