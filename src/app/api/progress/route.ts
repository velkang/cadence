import { getDeviceId } from "@/lib/session";
import { getProgress } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  const deviceId = await getDeviceId();
  if (!deviceId) {
    return Response.json({ weights: [], days: [], cycles: [], streak: 0 });
  }
  return Response.json(await getProgress(deviceId));
}
