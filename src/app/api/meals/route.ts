import { apiUserId } from "@/lib/session";
import { getState, mealsForToday } from "@/lib/repo";
import { plateGuide } from "@/lib/meals";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const state = await getState(await apiUserId(request));
  if (!state.profile || !state.today) {
    return Response.json({ error: "No active program." }, { status: 404 });
  }
  const meals = mealsForToday(state.profile.programSlug, state.today.dayIndex);
  if (!meals) {
    return Response.json({ error: "No active program." }, { status: 404 });
  }
  return Response.json({
    focus: meals.focus,
    dayKind: state.today.kind,
    slots: meals.slots,
    portions: plateGuide(
      state.latestWeightKg,
      state.today.kind === "rest" ? "rest" : meals.mealFocus,
    ),
  });
}
