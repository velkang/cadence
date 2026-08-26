import { getDeviceId, jsonError, sameOrigin } from "@/lib/session";
import { completeDay } from "@/lib/repo";
import { DAYS_PER_BLOCK } from "@/lib/programs";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("Cross-origin request rejected.", 403);
  const deviceId = await getDeviceId();
  if (!deviceId) return jsonError("No active ticket.", 401);

  const body = await request.json().catch(() => null);
  const dayIndex = Number(body?.dayIndex);
  if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex >= DAYS_PER_BLOCK) {
    return jsonError(`dayIndex must be 0–${DAYS_PER_BLOCK - 1}.`, 400);
  }
  const results = Array.isArray(body?.results)
    ? body.results.slice(0, 12).map((r: { slug?: unknown; setsDone?: unknown }) => ({
        slug: String(r?.slug ?? "").slice(0, 120),
        setsDone: Number(r?.setsDone) || 0,
      }))
    : [];

  const outcome = await completeDay(deviceId, dayIndex, results);
  if ("error" in outcome) return jsonError(outcome.error, outcome.status);
  return Response.json(outcome);
}
