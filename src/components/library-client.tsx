"use client";

import { useState, useMemo } from "react";
import { hasIllustration } from "@/lib/catalog";
import { ExerciseFigure } from "./exercise-figure";
import { IconSearch, IconPause, IconPlay } from "./icons";

export type LibraryExercise = {
  id: string;
  slug: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  exerciseType: string;
  description: string;
};

const MUSCLE_GROUPS = [
  "All Muscles",
  "Chest",
  "Back",
  "Shoulders",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Biceps",
  "Triceps",
  "Core",
  "Calves",
];

const EQUIPMENT_LIST = [
  "All Equipment",
  "Bodyweight",
  "Dumbbell",
  "Barbell",
  "Cable",
  "Kettlebell",
  "Band",
];

export function LibraryClient({
  exercises,
}: {
  exercises: LibraryExercise[];
}) {
  const [query, setQuery] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("All Muscles");
  const [selectedEquipment, setSelectedEquipment] = useState("All Equipment");
  const [activeExercise, setActiveExercise] = useState<LibraryExercise | null>(null);
  const [modalFrame, setModalFrame] = useState<1 | 2 | 3 | undefined>(undefined);
  const [modalCycling, setModalCycling] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((e) => {
      const matchQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.primaryMuscle.toLowerCase().includes(q) ||
        e.equipment.toLowerCase().includes(q) ||
        e.secondaryMuscles.some((m) => m.toLowerCase().includes(q));

      const matchMuscle =
        selectedMuscle === "All Muscles" ||
        e.primaryMuscle.toLowerCase().includes(selectedMuscle.toLowerCase()) ||
        e.secondaryMuscles.some((m) =>
          m.toLowerCase().includes(selectedMuscle.toLowerCase()),
        );

      const matchEquipment =
        selectedEquipment === "All Equipment" ||
        e.equipment.toLowerCase().includes(selectedEquipment.toLowerCase());

      return matchQuery && matchMuscle && matchEquipment;
    });
  }, [exercises, query, selectedMuscle, selectedEquipment]);

  function openExercise(ex: LibraryExercise) {
    setActiveExercise(ex);
    setModalFrame(undefined);
    setModalCycling(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="pb-2">
        <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight text-ink">
          Exercise Index
        </h1>
        <p className="label-mono mt-1 text-ink-2">
          {exercises.length} illustrated movements across the network
        </p>
      </header>

      {/* Search Bar */}
      <div className="flex min-w-0 flex-1 items-stretch border border-hairline-strong bg-card">
        <span className="flex items-center pl-3 text-ink-2">
          <IconSearch size={16} />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Instant search by exercise name, muscle, or equipment..."
          aria-label="Search exercises"
          className="min-w-0 flex-1 bg-card px-3 py-2.5 text-base md:text-sm text-ink placeholder:text-ink-2 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="label-mono px-3 text-xs text-ink-2 hover:text-ink"
          >
            Clear
          </button>
        )}
      </div>

      {/* Muscle Group Chips */}
      <div className="space-y-2">
        <span className="label-mono text-ink-2">Muscle Group:</span>
        <div className="flex flex-wrap gap-1.5">
          {MUSCLE_GROUPS.map((m) => {
            const isSelected = selectedMuscle === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMuscle(m)}
                className={`press label-mono border px-2.5 py-1 text-xs transition-colors ${
                  isSelected
                    ? "border-ink bg-ink text-paper"
                    : "border-hairline bg-card text-ink-2 hover:border-hairline-strong hover:text-ink"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* Equipment Chips */}
      <div className="space-y-2">
        <span className="label-mono text-ink-2">Equipment:</span>
        <div className="flex flex-wrap gap-1.5">
          {EQUIPMENT_LIST.map((eq) => {
            const isSelected = selectedEquipment === eq;
            return (
              <button
                key={eq}
                type="button"
                onClick={() => setSelectedEquipment(eq)}
                className={`press label-mono border px-2.5 py-1 text-xs transition-colors ${
                  isSelected
                    ? "border-ink bg-ink text-paper"
                    : "border-hairline bg-card text-ink-2 hover:border-hairline-strong hover:text-ink"
                }`}
              >
                {eq}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-baseline justify-between border-t border-hairline pt-3">
        <p className="tnum label-mono text-ink-2">
          {filtered.length} {filtered.length === 1 ? "movement" : "movements"} found
        </p>
        {(selectedMuscle !== "All Muscles" ||
          selectedEquipment !== "All Equipment" ||
          query) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedMuscle("All Muscles");
              setSelectedEquipment("All Equipment");
            }}
            className="label-mono text-xs text-ink underline decoration-hairline hover:text-signal"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Exercises List */}
      <ul className="divide-y divide-hairline border-t border-b border-hairline">
        {filtered.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => openExercise(e)}
              className="group flex w-full items-center gap-4 py-3 text-left transition-colors hover:bg-card px-2"
            >
              <ExerciseFigure slug={e.slug} name={e.name} size={56} cycling={false} />
              <div className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink group-hover:text-signal transition-colors">
                  {e.name}
                </span>
                <span className="label-mono mt-0.5 block text-ink-2">
                  {e.primaryMuscle} · {e.equipment}
                </span>
              </div>
              <span className="label-mono text-xs text-ink-2 group-hover:text-ink">
                Inspect →
              </span>
            </button>
          </li>
        ))}
      </ul>

      {filtered.length === 0 && (
        <div className="border border-dashed border-hairline p-8 text-center">
          <p className="font-mono text-sm text-signal">
            No movements match the active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedMuscle("All Muscles");
              setSelectedEquipment("All Equipment");
            }}
            className="press label-mono mt-3 border border-hairline bg-card px-4 py-2 text-xs text-ink"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Exercise Detail Modal */}
      {activeExercise && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeExercise.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto border border-hairline bg-card p-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <span className="label-mono text-xs text-ink-2">
                  {activeExercise.exerciseType.replace(/_/g, " ")} · {activeExercise.equipment}
                </span>
                <h2 className="text-xl font-bold uppercase tracking-tight text-ink mt-0.5">
                  {activeExercise.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveExercise(null)}
                className="press flex h-8 w-8 items-center justify-center border border-hairline bg-card font-mono text-sm text-ink hover:border-ink"
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {/* Illustration Frame Stepper */}
            <div className="my-5 flex flex-col items-center justify-center border border-hairline bg-paper/60 p-4">
              <ExerciseFigure
                slug={activeExercise.slug}
                name={activeExercise.name}
                size={180}
                cycling={modalCycling}
                activeFrame={modalFrame}
              />

              {/* Scrubber Controls */}
              {hasIllustration(activeExercise.slug) && <div className="mt-3 flex items-center gap-1.5">
                <span className="label-mono text-[10px] text-ink-2 mr-1">Frame:</span>
                {([1, 2, 3] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setModalFrame(f);
                      setModalCycling(false);
                    }}
                    className={`press flex h-7 w-7 items-center justify-center font-mono text-xs border transition-colors ${
                      modalFrame === f && !modalCycling
                        ? "border-ink bg-ink text-paper"
                        : "border-hairline bg-card text-ink-2 hover:border-ink"
                    }`}
                  >
                    {f}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setModalFrame(undefined);
                    setModalCycling((c) => !c);
                  }}
                  className="press ml-2 flex h-7 items-center gap-1.5 border border-hairline bg-card px-2.5 text-xs text-ink"
                >
                  {modalCycling ? <IconPause size={12} /> : <IconPlay size={12} />}
                  <span className="label-mono text-[10px]">
                    {modalCycling ? "Hold" : "Auto"}
                  </span>
                </button>
              </div>}
            </div>

            {/* Muscle Breakdown & Guidance */}
            <div className="space-y-4 text-sm text-ink">
              <div className="grid grid-cols-2 gap-3 border border-hairline bg-hairline">
                <div className="bg-card p-3">
                  <span className="label-mono text-[10px] text-ink-2">Primary Muscle</span>
                  <p className="font-semibold mt-0.5">{activeExercise.primaryMuscle}</p>
                </div>
                <div className="bg-card p-3">
                  <span className="label-mono text-[10px] text-ink-2">Secondary Muscles</span>
                  <p className="font-semibold mt-0.5">
                    {activeExercise.secondaryMuscles.length > 0
                      ? activeExercise.secondaryMuscles.join(", ")
                      : "None"}
                  </p>
                </div>
              </div>

              <div className="border-t border-hairline pt-3">
                <span className="label-mono text-xs text-ink-2 uppercase">Execution Technique</span>
                <p className="mt-1 text-[13px] leading-relaxed text-ink">
                  {activeExercise.description}
                </p>
              </div>

              <div className="border-t border-hairline pt-2 text-[11px] font-mono text-ink-2 flex items-center justify-between">
                <span>Ref: {activeExercise.slug}</span>
                {hasIllustration(activeExercise.slug) && <span>Artwork: CC BY-SA 4.0</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
