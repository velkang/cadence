import Link from "next/link";
import { resolveDay, type Program } from "@/lib/programs";

/** On a rest day, opens the next workout without waiting. */
export function TrainAhead({ program, dayIndex }: { program: Program; dayIndex: number }) {
  const day = resolveDay(program, dayIndex);
  return (
    <div>
      <Link
        href={`/workout/${dayIndex}`}
        className="press-amber block border border-amber bg-amber px-6 py-4 text-center font-mono text-sm font-bold tracking-[0.12em] text-board uppercase"
      >
        Start Day {day.day} workout
      </Link>
      <p className="mt-2 text-[13px] leading-snug text-board-ink/75">
        {day.focus}. Finishing it also marks your rest done.
      </p>
    </div>
  );
}
