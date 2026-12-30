import { apiUserId, jsonError, sameOrigin } from "@/lib/session";
import { getState, upsertProfile } from "@/lib/repo";
import { getProgramPinned, PLAN_VERSION } from "@/lib/programs";
import { isEquipmentTier } from "@/lib/equipment";
import { isValidBodyWeight, isValidHeight } from "@/lib/body-input";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const state = await getState(await apiUserId(request));
  return Response.json(state);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("Cross-origin request rejected.", 403);
  const body = await request.json().catch(() => null);
  const heightCm = body?.heightCm != null ? Number(body.heightCm) : null;
  const programSlug = String(body?.programSlug ?? "");
  const weightKg = body?.weightKg != null ? Number(body.weightKg) : null;
  const equipmentTier = body?.equipmentTier;

  if (!isValidHeight(heightCm)) {
    return jsonError("Height must be between 100 and 250 cm.", 400);
  }
  if (equipmentTier != null && !isEquipmentTier(equipmentTier)) {
    return jsonError("Unknown equipment option.", 400);
  }
  const tier = isEquipmentTier(equipmentTier) ? equipmentTier : undefined;
  if (!getProgramPinned(PLAN_VERSION, programSlug, tier ?? "home")) {
    return jsonError("Unknown program.", 400);
  }
  if (!isValidBodyWeight(weightKg)) {
    return jsonError("Weight must be between 25 and 400 kg.", 400);
  }

  const userId = await apiUserId(request);
  if (!userId) return jsonError("Sign in first.", 401);
  await upsertProfile(userId, { heightCm, programSlug, equipmentTier: tier, weightKg });
  const state = await getState(userId);
  return Response.json(state, { status: 201 });
}
