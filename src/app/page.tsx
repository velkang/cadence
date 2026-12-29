import Link from "next/link";
import { requireUser } from "@/lib/identity";
import { getState, mealsForToday, getActiveProgram, type ServiceState } from "@/lib/repo";
import { CycleButton } from "@/components/cycle-button";
import { resolveDay } from "@/lib/programs";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";
import { Solari } from "@/components/solari";
import { RouteStrip, type Stop } from "@/components/route-strip";
import { WeightAdd } from "@/components/weight-add";
import { TicketOffice } from "@/components/onboard";
import { programSummary } from "@/lib/programs";
import { MEAL_SLOTS } from "@/lib/meals";
import { IconArrowRight, IconWrench } from "@/components/icons";

export const dynamic = "force-dynamic";

function WeightSparkline({ weights }: { weights: { kg: number; loggedAt: string }[] }) {
  if (weights.length < 2) return null;
  const w = 220;
  const h = 44;
  const kgs = weights.map((x) => x.kg);
  const min = Math.min(...kgs);
  const max = Math.max(...kgs);
  const span = Math.max(max - min, 0.6);
  const pts = weights.map((x, i) => {
    const px = weights.length === 1 ? w / 2 : (i / (weights.length - 1)) * (w - 8) + 4;
    const py = h - 6 - ((x.kg - min) / span) * (h - 12);
    return { px, py };
  });
  const line = pts.map((p) => `${p.px.toFixed(1)},${p.py.toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="mt-3 max-w-full">
      <line x1="0" y1={h - 6} x2={w} y2={h - 6} className="stroke-hairline" strokeWidth="1" />
      <polyline points={line} fill="none" className="stroke-ink" strokeWidth="1.5" />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.px}
          cy={p.py}
          r={i === pts.length - 1 ? 3.5 : 2.5}
          className={i === pts.length - 1 ? "fill-signal" : "fill-ink"}
        />
      ))}
    </svg>
  );
}

function BodyRecordBand({ state }: { state: ServiceState }) {
  return (
    <section aria-label="Body record" className="band mt-6 pt-4">
      <div className="flex items-baseline justify-between">
        <h2 className="label-mono text-ink-2">Weight Tracking · Body Record</h2>
        <Link
          href="/progress"
          className="label-mono inline-flex items-center gap-1 text-ink underline decoration-hairline-strong underline-offset-4"
        >
          History <IconArrowRight size={13} />
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="tnum font-mono text-3xl font-semibold">
            {state.latestWeightKg != null ? state.latestWeightKg : "—"}
            <span className="ml-1 text-sm font-normal text-ink-2">kg</span>
          </p>
          <p className="label-mono mt-1 text-ink-2">
            {state.weights.length} {state.weights.length === 1 ? "entry" : "entries"} · height{" "}
            {Math.round(state.profile!.heightCm)} cm
          </p>
          <WeightSparkline weights={state.weights} />
        </div>
        <WeightAdd latestKg={state.latestWeightKg} />
      </div>
    </section>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();
  const state = await getState(user.id);

  if (state.status === "onboarding" || !state.profile) {
    return (
      <>
        <StationHeader />
        <DesktopNav />
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-8 pb-32">
          <div className="border border-hairline bg-card">
            <div className="border-b border-hairline px-5 py-4">
              <h1 className="expanded text-2xl font-extrabold uppercase tracking-tight">
                Choose Your Program
              </h1>
              <p className="label-mono mt-1 text-ink-2">
                Structured 28-day training blocks · Automated wave progression
              </p>
            </div>
            <div className="p-5">
              <TicketOffice programs={programSummary()} />
            </div>
          </div>
          <p className="label-mono mt-6 text-center text-ink-2">
            <Link href="/attribution" className="underline decoration-hairline-strong underline-offset-4">
              Exercise artwork — CC BY-SA 4.0
            </Link>
          </p>
        </main>
        <PlatformNav />
      </>
    );
  }

  if (state.status === "complete") {
    const programName = (await getActiveProgram(user.id))?.name ?? state.profile.programSlug;
    const started = state.completion ? new Date(state.completion.startedAt) : null;
    const ended = state.completion ? new Date(state.completion.lastAt) : null;
    const fmt = (d: Date | null) =>
      d ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";
    return (
      <>
        <StationHeader />
        <DesktopNav />
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
          <p className="label-mono text-ink-2">{programName}</p>
          <h1 className="expanded text-[clamp(2.5rem,10vw,4.5rem)] leading-none font-black tracking-tight uppercase">
            Block
            <br />
            complete
          </h1>
          <section className="mt-6 border border-hairline bg-board px-5 py-5 text-board-ink">
            <p className="label-mono text-amber">
              Block Summary · {state.completedCount} of {state.block?.totalDays ?? 28} days completed
            </p>
            <div className="tnum mt-3 grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-sm">
              <span className="text-board-ink/60">Started on</span>
              <span className="text-right">{fmt(started)}</span>
              <span className="text-board-ink/60">Completed on</span>
              <span className="text-right">{fmt(ended)}</span>
              <span className="text-board-ink/60">Days completed</span>
              <span className="text-right">{state.completedCount}</span>
            </div>
          </section>
          <section className="mt-8 space-y-3">
            <CycleButton label="Start the next block" />
            <p className="label-mono text-ink-2">
              Or switch programs at{" "}
              <Link href="/programs" className="underline decoration-hairline-strong underline-offset-4">
                Programs
              </Link>{" "}
              — history stays on file.
            </p>
          </section>
          <BodyRecordBand state={state} />
        </main>
        <PlatformNav />
      </>
    );
  }

  const program = await getActiveProgram(user.id);
  if (!program) {
    return (
      <>
        <StationHeader />
        <main className="mx-auto max-w-2xl px-5 py-16">
          <p className="font-mono text-sm text-signal">
            Your enrolled program no longer exists. Visit{" "}
            <Link href="/programs" className="underline">
              Programs
            </Link>
            .
          </p>
        </main>
      </>
    );
  }

  const today = state.today;
  if (!today) {
    return (
      <>
        <StationHeader />
        <main className="mx-auto max-w-2xl px-5 py-16">
          <p className="font-mono text-sm text-signal">
            No active workout found — restart your cycle from{" "}
            <Link href="/programs" className="underline">
              Programs
            </Link>
            .
          </p>
        </main>
      </>
    );
  }
  const day = resolveDay(program, today.dayIndex);
  const doneSet = new Set(state.completedDayIndexes);
  const stops: Stop[] = program.days.map((d) => ({
    day: d.day,
    kind: d.kind,
    state: doneSet.has(d.day - 1) ? "done" : d.day - 1 === today.dayIndex ? "today" : "upcoming",
    focus: d.kind === "workout" ? d.focus : "Rest & Mobility",
    note: d.kind === "rest" ? d.note : `${d.exercises.length} exercises · progressive wave`,
  }));
  const meals = mealsForToday(program.slug, today.dayIndex);
  const mealSlots = meals
    ? MEAL_SLOTS.filter((slot) => today.kind === "workout" || slot !== "recovery")
    : [];
  const mealList = mealSlots.map((slot) => ({ slot, meal: meals!.slots[slot] }));

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        {state.block && state.block.index > 1 && state.completedCount === 0 && (
          <section
            aria-label={`Block ${state.block.index} started`}
            className="mb-6 flex items-stretch border border-hairline-strong bg-card"
          >
            <div className="relative flex w-20 shrink-0 flex-col items-center justify-center border-r border-dashed border-hairline-strong py-3.5">
              <span aria-hidden className="absolute -top-1.5 -right-1.5 h-3 w-3 rounded-full bg-paper" />
              <span aria-hidden className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-full bg-paper" />
              <span className="expanded tnum text-3xl font-black leading-none tracking-tight">
                {state.block.index}
              </span>
              <span className="label-mono mt-1 text-[9px] text-ink-2">block</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
              <div className="min-w-0">
                <p className="condensed text-base font-bold tracking-wide uppercase">
                  Block Started
                </p>
                <p className="label-mono mt-0.5 text-ink-2">
                  fresh wave · same program · history stays on file
                </p>
              </div>
              <Link
                href="/progress"
                className="label-mono inline-flex shrink-0 items-center gap-1 text-ink underline decoration-hairline-strong underline-offset-4"
              >
                Previous blocks <IconArrowRight size={13} />
              </Link>
            </div>
          </section>
        )}
        <section aria-label="Training Block Header" className="pb-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="label-mono text-ink-2">
                {program.name} · block {state.block?.index ?? 1} · week {today.week} · day{" "}
                {today.dayNumber} of {state.block?.totalDays ?? 28}
              </p>
              <Solari
                value={String(today.dayNumber)}
                className="expanded text-[clamp(4.5rem,20vw,9rem)] leading-[0.9] font-black tracking-tight"
              />
            </div>
            <div className="pb-2 text-right">
              <p className="label-mono text-ink-2">block target</p>
              <p className="tnum font-mono text-sm font-semibold">
                DAY {state.block?.totalDays ?? 28}
              </p>
              <p className="label-mono mt-1 text-ink-2">
                {state.completedCount} completed
              </p>
            </div>
          </div>
        </section>

        <section aria-label="Today's workout" className="border border-hairline bg-board text-board-ink">
          <div className="flex items-center justify-between border-b border-board-line px-4 py-2.5">
            <h2 className="label-mono text-amber">Today&apos;s Plan</h2>
            <span className="label-mono text-board-ink/60">
              {day.kind === "rest"
                ? "REST DAY"
                : day.week === 4
                  ? "DELOAD WEEK"
                  : "SCHEDULED"}
            </span>
          </div>
          {day.kind === "workout" ? (
            <div className="flex items-center justify-between gap-4 px-4 py-4">
              <div className="min-w-0">
                <p className="condensed truncate text-2xl font-bold tracking-wide uppercase">
                  {day.focus}
                </p>
                <p className="tnum label-mono mt-1 text-board-ink/70">
                  {day.exercises.length} exercises · {today.duration} · progressive wave
                </p>
              </div>
              <Link
                href={`/workout/${today.dayIndex}`}
                className="press-amber shrink-0 border border-amber bg-amber px-5 py-3 font-mono text-sm font-bold tracking-[0.12em] text-board uppercase"
              >
                Start Workout
              </Link>
            </div>
          ) : (
            <div className="flex items-start gap-4 px-4 py-4">
              <span className="mt-1 text-amber">
                <IconWrench size={22} />
              </span>
              <div>
                <p className="condensed text-2xl font-bold tracking-wide uppercase">
                  Rest & Recovery Day
                </p>
                <p className="mt-1 max-w-prose text-[13px] leading-snug text-board-ink/75">{day.note}</p>
                <Link
                  href={`/workout/${today.dayIndex}`}
                  className="label-mono mt-3 inline-flex items-center gap-1.5 text-amber underline decoration-amber/40 underline-offset-4"
                >
                  View recovery stretches <IconArrowRight size={13} />
                </Link>
              </div>
            </div>
          )}
        </section>

        <section aria-label="Block overview" className="band mt-6 pt-4">
          <div className="flex items-baseline justify-between">
            <h2 className="label-mono text-ink-2">28-Day Plan · Block Progress</h2>
            <p className="label-mono text-ink-2">
              <span className="font-semibold text-signal">●</span> Today ·{" "}
              <span className="text-ink-2">R</span> Rest Day
            </p>
          </div>
          <RouteStrip stops={stops} />
        </section>

        <section aria-label="Nutrition plan" className="band mt-6 pt-4">
          <div className="flex items-baseline justify-between">
            <h2 className="label-mono text-ink-2">Nutrition · Today&apos;s Fuel</h2>
            <Link
              href="/nutrition"
              className="label-mono inline-flex items-center gap-1 text-ink underline decoration-hairline-strong underline-offset-4"
            >
              Full plan <IconArrowRight size={13} />
            </Link>
          </div>
          <ul className="mt-3 border-t border-hairline">
            {mealList.map(({ slot, meal }) => (
              <li
                key={slot}
                className="flex items-center justify-between gap-3 border-b border-hairline py-2.5"
              >
                <span className="label-mono w-20 shrink-0 text-ink-2">{slot}</span>
                <span className="min-w-0 flex-1 text-[13px] leading-snug font-medium text-ink">
                  {meal.name}
                  {meal.veg && (
                    <span className="ml-2 font-mono text-[10px] text-ink-2 border border-hairline px-1 rounded-[2px]">
                      veg
                    </span>
                  )}
                </span>
                <span className="tnum shrink-0 font-mono text-[11px] text-ink-2">
                  <span className="font-semibold text-ink">{meal.protein}g</span> P · {meal.carbs}g C
                </span>
              </li>
            ))}
          </ul>
        </section>

        <BodyRecordBand state={state} />

        <p className="label-mono mt-8 text-center text-ink-2">
          Illustrations{" "}
          <Link href="/attribution" className="underline decoration-hairline-strong underline-offset-4">
            CC BY-SA 4.0
          </Link>{" "}
          · Everkinetic / Bryl Lim
        </p>
      </main>
      <PlatformNav />
    </>
  );
}
