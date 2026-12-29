"use client";

import { useEffect, useState } from "react";
import { IconSun, IconMoon } from "./icons";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("cadence-theme");
    if (saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setTheme("dark");
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      setTheme("light");
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  function toggle() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("cadence-theme", next);
    if (next === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  }

  if (!mounted) {
    return (
      <span className="inline-block h-10 w-10 border border-hairline opacity-0" aria-hidden />
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={theme === "light" ? "Switch to Night Station (Dark)" : "Switch to Day Station (Light)"}
      aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      className="press flex h-10 w-10 items-center justify-center border border-hairline bg-card text-ink transition-colors hover:border-hairline-strong"
    >
      {theme === "light" ? <IconMoon size={16} /> : <IconSun size={16} />}
    </button>
  );
}
