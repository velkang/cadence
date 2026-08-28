"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IconCheck } from "./icons";
import type { programSummary } from "@/lib/programs";
import type { EquipmentTier } from "@/lib/catalog";

type Summary = ReturnType<typeof programSummary>[number];

const TIERS: { value: EquipmentTier; name: string; note: string }[] = [
  {
    value: "none",
    name: "No equipment",
    note: "Bodyweight only — workout anywhere without equipment.",
  },
  {
    value: "home",
    name: "Home gym / Dumbbells",
    note: "Dumbbells, bands, pull-up bar, bench, and basic equipment.",
  },
];

export function TicketOffice({ programs }: { programs: Summary[] }) {
  const router = useRouter();
  const [slug, setSlug] = useState<string | null>(null);
  const [tier, setTier] = useState<EquipmentTier>("home");
  const [unit, setUnit] = useState<"cm" | "ft">("cm");
  const [cm, setCm] = useState("");
  const [ft, setFt] = useState("");
  const [inch, setInch] = useState("");
  const [weight, setWeight] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const heightCm =
    unit === "cm"
      ? parseFloat(cm)
      : parseFloat(ft) * 30.48 + parseFloat(inch || "0") * 2.54;

  function issue() {
    setError(null);
    if (!slug) {
      setError("Choose a program first.");
      return;
    }
    if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
      setError("Height must be between 100 and 250 cm.");
      return;
    }
    const kg = weight.trim() === "" ? null : parseFloat(weight);
    if (kg != null && (!Number.isFinite(kg) || kg < 25 || kg > 400)) {
      setError("Weight must be between 25 and 400 kg.");
      return;
    }
    start(async () => {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          heightCm: Math.round(heightCm * 10) / 10,
          programSlug: slug,
          equipmentTier: tier,
          weightKg: kg,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Could not save profile.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="label-mono mb-3 text-ink-2">Equipment access</legend>
        <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-2">
          {TIERS.map((t) => {
            const active = tier === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setTier(t.value);
                  if (slug && !programs.some((p) => p.slug === slug)) setSlug(null);
                }}
                aria-pressed={active}
                className={`press flex flex-col items-start gap-1 bg-card p-4 text-left ${
                  active ? "!bg-ink !text-paper" : "text-ink"
                }`}
              >
                <span className="flex w-full items-center justify-between">
                  <span className="expanded text-base font-bold uppercase">{t.name}</span>
                  {active && <IconCheck size={16} />}
                </span>
                <span className={`mt-1 text-[13px] leading-snug ${active ? "text-paper/85" : "text-ink-2"}`}>
                  {t.note}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-mono mb-3 text-ink-2">Choose your program</legend>
        <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-2">
          {programs
            .filter((p) => tier === "home" || p.minTier === "none")
            .map((p) => {
            const active = slug === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSlug(p.slug)}
                aria-pressed={active}
                className={`press flex flex-col items-start gap-1 bg-card p-4 text-left ${
                  active ? "!bg-ink !text-paper" : "text-ink"
                }`}
              >
                <span className="flex w-full items-center justify-between">
                  <span className="expanded text-base font-bold uppercase">{p.name}</span>
                  {active && <IconCheck size={16} />}
                </span>
                <span className={`label-mono ${active ? "text-paper/70" : "text-ink-2"}`}>
                  {p.line} · {p.trainDays} workouts · {p.restDays} rest
                </span>
                <span className={`mt-1 text-[13px] leading-snug ${active ? "text-paper/85" : "text-ink-2"}`}>
                  {p.tagline}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-mono mb-3 text-ink-2">Your height</legend>
        <div className="flex items-stretch">
          <div className="flex border border-hairline-strong">
            {(["cm", "ft"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                aria-pressed={unit === u}
                className={`press label-mono px-3 ${unit === u ? "!bg-ink !text-paper" : "bg-card text-ink-2"}`}
              >
                {u}
              </button>
            ))}
          </div>
          {unit === "cm" ? (
            <input
              inputMode="decimal"
              value={cm}
              onChange={(e) => setCm(e.target.value)}
              placeholder="172"
              aria-label="Height in centimetres"
              className="tnum w-24 border border-l-0 border-hairline-strong bg-card px-3 py-2 font-mono text-lg placeholder:text-ink-2"
            />
          ) : (
            <div className="flex border border-l-0 border-hairline-strong">
              <input
                inputMode="numeric"
                value={ft}
                onChange={(e) => setFt(e.target.value)}
                placeholder="5"
                aria-label="Height, feet"
                className="tnum w-14 bg-card px-3 py-2 font-mono text-lg placeholder:text-ink-2"
              />
              <span className="flex items-center font-mono text-sm text-ink-2">ft</span>
              <input
                inputMode="numeric"
                value={inch}
                onChange={(e) => setInch(e.target.value)}
                placeholder="8"
                aria-label="Height, inches"
                className="tnum w-14 border-l border-hairline bg-card px-3 py-2 font-mono text-lg placeholder:text-ink-2"
              />
              <span className="flex items-center pr-2 font-mono text-sm text-ink-2">in</span>
            </div>
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-mono mb-3 text-ink-2">Starting weight (optional)</legend>
        <div className="flex items-stretch">
          <input
            inputMode="decimal"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="—"
            aria-label="Weight in kilograms"
            className="tnum w-24 border border-hairline-strong bg-card px-3 py-2 font-mono text-lg placeholder:text-ink-2"
          />
          <span className="flex items-center border-y border-r border-hairline-strong bg-card pr-3 font-mono text-sm text-ink-2">
            kg
          </span>
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="font-mono text-xs text-signal">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={issue}
        disabled={pending}
        className="press w-full border border-ink bg-signal px-5 py-4 text-center font-mono text-sm font-semibold tracking-[0.09em] text-paper uppercase disabled:opacity-60"
      >
        {pending ? "Saving…" : "Start Program — Block 1"}
      </button>
    </div>
  );
}
