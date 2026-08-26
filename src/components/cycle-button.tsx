"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function CycleButton({
  programSlug,
  label,
  confirmText,
}: {
  programSlug?: string;
  label: string;
  confirmText?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function go() {
    if (confirmText && !window.confirm(confirmText)) return;
    setError(null);
    start(async () => {
      const res = await fetch("/api/cycle", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(programSlug ? { programSlug } : {}),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Could not start the next block.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={go}
        disabled={pending}
        className="press-amber inline-flex items-center border border-amber bg-amber px-5 py-3.5 font-mono text-sm font-bold tracking-[0.12em] text-board uppercase disabled:opacity-60"
      >
        {pending ? "Preparing…" : label}
      </button>
      {error && (
        <p role="alert" className="font-mono text-xs text-signal">
          {error}
        </p>
      )}
    </div>
  );
}
