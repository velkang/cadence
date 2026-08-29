import { exercises, searchExercises } from "@bryllim/workout-guide";
import { exerciseDescription } from "@/lib/descriptions";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { ExerciseFigure } from "@/components/exercise-figure";
import { IconSearch } from "@/components/icons";

export const dynamic = "force-static";

export const metadata = { title: "Index" };

const MUSCLES = [...new Set(exercises.map((e) => e.primaryMuscle))].sort();
const EQUIPMENT = [...new Set(exercises.map((e) => e.equipment))].sort();

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; muscle?: string; equipment?: string }>;
}) {
  const { q = "", muscle = "", equipment = "" } = await searchParams;
  const query = q.trim();
  let results = query ? searchExercises(query) : [...exercises];
  if (muscle) results = results.filter((e) => e.primaryMuscle === muscle);
  if (equipment) results = results.filter((e) => e.equipment === equipment);
  results = results.slice(0, 60);

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        <header className="pb-5">
          <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight">Index</h1>
          <p className="label-mono mt-1 text-ink-2">
            {exercises.length} illustrated stops on the network
          </p>
        </header>

        <form method="GET" className="flex flex-wrap items-stretch gap-2" role="search">
          <div className="flex min-w-0 flex-1 items-stretch border border-hairline-strong bg-card">
            <span className="flex items-center pl-3 text-ink-2">
              <IconSearch size={16} />
            </span>
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search the index"
              aria-label="Search exercises"
              className="min-w-0 flex-1 bg-card px-3 py-2.5 text-base md:text-sm placeholder:text-ink-2"
            />
          </div>
          <select
            name="muscle"
            defaultValue={muscle}
            aria-label="Filter by muscle"
            className="label-mono border border-hairline-strong bg-card px-2 py-2.5 text-base md:text-[11px] text-ink"
          >
            <option value="">All muscles</option>
            {MUSCLES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            name="equipment"
            defaultValue={equipment}
            aria-label="Filter by equipment"
            className="label-mono border border-hairline-strong bg-card px-2 py-2.5 text-base md:text-[11px] text-ink"
          >
            <option value="">All equipment</option>
            {EQUIPMENT.map((eq) => (
              <option key={eq} value={eq}>
                {eq}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="press label-mono border border-ink bg-ink px-4 py-2.5 text-paper"
          >
            Look up
          </button>
        </form>

        <p className="tnum label-mono mt-4 text-ink-2">
          {results.length} {results.length === 1 ? "entry" : "entries"}
          {results.length === 60 ? " (first 60 shown — refine the search)" : ""}
        </p>

        <ul className="mt-2 border-t border-hairline">
          {results.map((e) => (
            <li key={e.id} className="border-b border-hairline">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
                  <ExerciseFigure slug={e.slug} name={e.name} size={56} cycling={false} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{e.name}</span>
                    <span className="label-mono mt-0.5 block text-ink-2">
                      {e.primaryMuscle} · {e.equipment}
                    </span>
                  </span>
                  <span className="label-mono text-ink-2 group-open:hidden">Open</span>
                  <span className="label-mono hidden text-ink group-open:inline">Close</span>
                </summary>
                <div className="flex flex-col gap-3 pb-4 pl-1 sm:flex-row sm:items-start">
                  <ExerciseFigure slug={e.slug} name={e.name} size={128} cycling />
                  <div className="min-w-0 flex-1 text-[13px] text-ink-2">
                    <p className="font-mono text-xs text-ink uppercase">
                      {e.exerciseType.replace(/_/g, " ")}
                    </p>
                    <p className="mt-1">
                      Primary: {e.primaryMuscle}
                      {e.secondaryMuscles.length > 0 && ` · Also: ${e.secondaryMuscles.join(", ")}`}
                    </p>
                    <p className="mt-0.5">Equipment: {e.equipment}</p>
                    <p className="mt-2 border-t border-hairline pt-2 text-ink">
                      {exerciseDescription(e.slug)}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-ink-2">
                      index ref: {e.slug}
                    </p>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>

        {results.length === 0 && (
          <p className="mt-6 font-mono text-sm text-signal">
            No stops match — clear a filter or try a broader term.
          </p>
        )}
      </main>
      <PlatformNav />
    </>
  );
}
