"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IconCheck } from "./icons";

export function RestComplete({ dayIndex }: { dayIndex: number }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function observe() {
    setError(null);
    start(async () => {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dayIndex, results: [] }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Could not record the maintenance window.");
        return;
      }
      router.push("/");
    });
  }

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={observe}
        disabled={pending}
        className="press-amber inline-flex items-center gap-2 border border-amber bg-amber px-5 py-3.5 font-mono text-sm font-bold tracking-[0.12em] text-board uppercase disabled:opacity-60"
      >
        <IconCheck size={15} />
        {pending ? "Recording…" : "Mark maintenance observed"}
      </button>
      {error && (
        <p role="alert" className="font-mono text-xs text-signal">
          {error}
        </p>
      )}
    </div>
  );
}
