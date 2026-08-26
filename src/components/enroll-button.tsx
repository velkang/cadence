"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function EnrollButton({
  programSlug,
  heightCm,
  current,
}: {
  programSlug: string;
  heightCm: number | null;
  current: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (current) {
    return (
      <span className="label-mono inline-flex items-center border border-hairline-strong px-3 py-2 text-ink-2">
        Current line
      </span>
    );
  }

  if (heightCm == null) {
    return (
      <Link
        href="/"
        className="label-mono inline-flex items-center border border-ink bg-signal px-3 py-2 text-paper"
      >
        Issue ticket at the office
      </Link>
    );
  }

  function enroll() {
    if (
      !window.confirm(
        "Switch lines? The current block closes and the next block of this line starts. History stays on file.",
      )
    )
      return;
    setError(null);
    start(async () => {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ heightCm, programSlug }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Could not switch lines.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={enroll}
        disabled={pending}
        className="press label-mono inline-flex items-center border border-ink bg-signal px-3 py-2 text-paper disabled:opacity-60"
      >
        {pending ? "Switching…" : "Switch to this line"}
      </button>
      {error && (
        <p role="alert" className="max-w-[220px] font-mono text-xs leading-snug text-signal">
          {error}
        </p>
      )}
    </div>
  );
}
