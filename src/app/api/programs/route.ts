import { getDeviceId } from "@/lib/session";
import { getState, EMPTY_STATE } from "@/lib/repo";
import { programSummary } from "@/lib/programs";

export const dynamic = "force-dynamic";

export async function GET() {
  const deviceId = await getDeviceId();
  const state = deviceId ? await getState(deviceId) : EMPTY_STATE;
  return Response.json({ programs: programSummary(state.profile?.equipmentTier ?? "home") });
}
