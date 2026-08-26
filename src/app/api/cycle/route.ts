import { getDeviceId, jsonError, sameOrigin } from "@/lib/session";
import { startCycle } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("Cross-origin request rejected.", 403);
  const deviceId = await getDeviceId();
  if (!deviceId) return jsonError("No active ticket.", 401);
  const body = await request.json().catch(() => null);
  const programSlug = body?.programSlug != null ? String(body.programSlug) : undefined;
  const outcome = await startCycle(deviceId, programSlug);
  if ("error" in outcome) return jsonError(outcome.error, outcome.status);
  return Response.json(outcome, { status: 201 });
}
