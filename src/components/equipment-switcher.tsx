"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EQUIPMENT_OPTIONS, tierMeets, type EquipmentTier } from "@/lib/equipment";
import { IconCheck } from "./icons";

export function EquipmentSwitcher({
  current,
  programName,
  programMinTier,
}: {
  current: EquipmentTier;
  programName: string;
  programMinTier: EquipmentTier;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function change(tier: EquipmentTier, name: string) {
    if (
      !window.confirm(
        `Change equipment to "${name}"? Your current block will close and a new block of ${programName} will begin with exercises that fit. Your history stays saved.`,
      )
    )
      return;
    setError(null);
    start(async () => {
      try {
        const res = await fetch("/api/cycle", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ equipmentTier: tier }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          setError(data?.error ?? "Could not change equipment.");
          return;
        }
        router.refresh();
      } catch {
        setError("Could not reach the server. Check your connection and try again.");
      }
    });
  }

  return (
    <section aria-label="Your equipment" className="mb-6">
      <h2 className="label-mono mb-3 text-ink-2">Your equipment</h2>
      <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-3">
        {EQUIPMENT_OPTIONS.map(({ value, name, note }) => {
          const active = value === current;
          const fits = tierMeets(value, programMinTier);
          return (
            <button
              key={value}
              type="button"
              onClick={() => change(value, name)}
              disabled={active || !fits || pending}
              aria-pressed={active}
              className={`press flex flex-col items-start gap-1 bg-card p-4 text-left ${
                active ? "!bg-ink !text-paper" : "text-ink disabled:text-ink-2"
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <span className="expanded text-sm font-bold uppercase">{name}</span>
                {active && <IconCheck size={16} />}
              </span>
              <span
                className={`mt-1 text-[13px] leading-snug ${active ? "text-paper/85" : "text-ink-2"}`}
              >
                {fits ? note : `${programName} needs equipment. Switch programs first.`}
              </span>
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-2 font-mono text-xs text-signal">
          {error}
        </p>
      )}
    </section>
  );
}
