import { apiUserId } from "@/lib/session";
import { getState } from "@/lib/repo";
import { programSummary } from "@/lib/programs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const userId = await apiUserId(request);
  const state = userId ? await getState(userId) : null;
  return Response.json({
    programs: programSummary(state?.profile?.equipmentTier ?? "home"),
  });
}
