import { getDeviceId } from "@/lib/session";
import { getState, mealsForToday } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getState(await getDeviceId());
  if (!state.profile || !state.today) {
    return Response.json({ error: "No active ticket." }, { status: 404 });
  }
  const meals = mealsForToday(state.profile.programSlug, state.today.dayIndex);
  return Response.json({ focus: meals?.focus, slots: meals?.slots });
}
