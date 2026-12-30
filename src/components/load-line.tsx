import type { DumbbellLoad } from "@/lib/dumbbell-loads";

const ADVICE: Record<DumbbellLoad["source"], string> = {
  suggested: "Suggested start. Go lighter if your form slips.",
  last: "What you logged last time. Go heavier if every set felt easy.",
};

/** How heavy the dumbbells should be. */
export function LoadLine({ load: { kg, pair, source } }: { load: DumbbellLoad }) {
  return (
    <>
      <p className="tnum mt-2 font-mono text-lg font-semibold whitespace-nowrap text-ink">
        {kg} kg
        <span className="label-mono ml-2 text-ink-2">{pair ? "each dumbbell" : "one dumbbell"}</span>
      </p>
      <p className="mt-1 text-[13px] leading-snug text-ink-2">{ADVICE[source]}</p>
    </>
  );
}
