import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { warmupSummary } from "@/components/warmup-offer";
import { WorkoutPlayer, type PlayerExercise } from "@/components/workout-player";
import { getWarmupProtocol, type WarmupItem } from "@/lib/warmups";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const EXERCISE: PlayerExercise = {
  slug: "push-up",
  name: "Push-up",
  muscle: "Chest",
  equipment: "Bodyweight",
  sets: 3,
  reps: 12,
};

function renderPlayer(warmups: WarmupItem[]): string {
  return renderToStaticMarkup(
    createElement(WorkoutPlayer, { dayIndex: 0, dayNumber: 1, focus: "Push", exercises: [EXERCISE], warmups }),
  );
}

describe("optional warm-up", () => {
  const warmups = getWarmupProtocol("push");

  it("opens on the first exercise and offers the warm-up", () => {
    const html = renderPlayer(warmups);
    expect(html).toContain("Finish set 1");
    expect(html).toContain("Warm up first");
    expect(html).not.toContain(warmups[0].cues[0]);
  });

  it("offers nothing when there are no warm-up moves", () => {
    expect(renderPlayer([])).not.toContain("Warm up first");
  });

  it("says how many moves there are and how long they take", () => {
    expect(warmupSummary(warmups)).toBe("3 moves, about 2 min");
    expect(warmupSummary(warmups.slice(0, 1))).toBe("1 move, about 1 min");
  });
});
