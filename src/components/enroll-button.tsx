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
      <span className="label-mono inline-flex items-center border border-hairline-strong min-h-11 px-4 whitespace-nowrap text-ink-2">
        Current Program
      </span>
    );
  }

  if (heightCm == null) {
    return (
      <Link
        href="/"
        className="label-mono inline-flex items-center border border-ink bg-signal min-h-11 px-4 whitespace-nowrap text-paper"
      >
        Choose on home page
      </Link>
    );
  }

  function enroll() {
    if (
      !window.confirm(
        "Switch programs? Your current block will close and Block 1 of this program will begin. Your history stays saved.",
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
        setError(data?.error ?? "Could not switch programs.");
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
        className="press label-mono inline-flex items-center border border-ink bg-signal min-h-11 px-4 whitespace-nowrap text-paper disabled:opacity-60"
      >
        {pending ? "Switching…" : "Switch to this program"}
      </button>
      {error && (
        <p role="alert" className="max-w-[220px] font-mono text-xs leading-snug text-signal">
          {error}
        </p>
      )}
    </div>
  );
}
