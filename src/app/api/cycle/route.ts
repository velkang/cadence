import { apiUserId, jsonError, sameOrigin } from "@/lib/session";
import { startCycle } from "@/lib/repo";
import { isEquipmentTier } from "@/lib/equipment";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("Cross-origin request rejected.", 403);
  const userId = await apiUserId(request);
  if (!userId) return jsonError("Unauthorized.", 401);
  const body = await request.json().catch(() => null);
  const programSlug = body?.programSlug != null ? String(body.programSlug) : undefined;
  const equipmentTier = body?.equipmentTier ?? undefined;
  if (equipmentTier !== undefined && !isEquipmentTier(equipmentTier)) {
    return jsonError("Unknown equipment option.", 400);
  }
  const outcome = await startCycle(userId, programSlug, equipmentTier);
  if ("error" in outcome) return jsonError(outcome.error, outcome.status);
  return Response.json(outcome, { status: 201 });
}
