"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IconPlus } from "./icons";

export function WeightAdd({ latestKg }: { latestKg: number | null }) {
  const router = useRouter();
  const [kg, setKg] = useState(latestKg != null ? String(latestKg) : "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = parseFloat(kg);
    if (!Number.isFinite(value) || value < 25 || value > 400) {
      setError("Enter a weight between 25 and 400 kg.");
      return;
    }
    setError(null);
    start(async () => {
      const res = await fetch("/api/weight", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kg: value }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Could not record weight.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-stretch" noValidate>
      <label className="sr-only" htmlFor="weight-input">
        Body weight in kilograms
      </label>
      <input
        id="weight-input"
        inputMode="decimal"
        value={kg}
        onChange={(e) => setKg(e.target.value)}
        placeholder="—"
        className="tnum w-24 border border-r-0 border-hairline-strong bg-card px-3 py-2 font-mono text-lg text-ink placeholder:text-ink-2 focus:outline-none focus-visible:outline-2"
      />
      <span className="flex items-center border-y border-hairline-strong bg-card pr-2 font-mono text-sm text-ink-2">
        kg
      </span>
      <button
        type="submit"
        disabled={pending}
        aria-label="Record weight"
        className="press flex w-12 items-center justify-center border border-hairline-strong bg-card text-ink"
      >
        <IconPlus size={18} />
      </button>
      {error && (
        <p role="alert" className="mt-2 w-full font-mono text-xs text-signal">
          {error}
        </p>
      )}
    </form>
  );
}
