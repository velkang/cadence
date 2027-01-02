import type { DumbbellLoad } from "@/lib/dumbbell-loads";

function advice(load: DumbbellLoad): string {
  switch (load.source) {
    case "suggested":
      return "Suggested start. Go lighter if your form slips.";
    case "last":
      return "Same as last time. Get every rep on every set to move up.";
    case "heavier":
      return `Up from ${load.fromKg} kg. You got every rep last time.`;
    case "deload":
      return "Same as last time. This is an easy week, so don't add weight.";
    case "top":
      return "You got every rep last time. Add 2 reps a set, or go up a size if you have one.";
  }
}

/** How heavy the dumbbells should be. */
export function LoadLine({ load }: { load: DumbbellLoad }) {
  return (
    <>
      <p className="tnum mt-2 font-mono text-lg font-semibold whitespace-nowrap text-ink">
        {load.kg} kg
        <span className="label-mono ml-2 text-ink-2">{load.pair ? "each dumbbell" : "one dumbbell"}</span>
      </p>
      <p className="mt-1 text-[13px] leading-snug text-ink-2">{advice(load)}</p>
    </>
  );
}
