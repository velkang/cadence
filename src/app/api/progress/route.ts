import { apiUserId } from "@/lib/session";
import { getProgress } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const userId = await apiUserId(request);
  if (!userId) {
    return Response.json({ weights: [], days: [], cycles: [], streak: 0 });
  }
  return Response.json(await getProgress(userId));
}
