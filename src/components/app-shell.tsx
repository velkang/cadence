"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { PwaInstallButton } from "./pwa-registrar";
import { ThemeToggle } from "./theme-toggle";
import { IconBoard, IconLines, IconDining, IconTicket, IconIndex } from "./icons";

const STOPS = [
  { href: "/", label: "Today", icon: IconBoard },
  { href: "/programs", label: "Programs", icon: IconLines },
  { href: "/nutrition", label: "Nutrition", icon: IconDining },
  { href: "/progress", label: "Progress", icon: IconTicket },
  { href: "/library", label: "Exercises", icon: IconIndex },
];

function UserBadge() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [pending, start] = useTransition();

  if (isPending) return null;
  const email = session?.user.email;

  if (!email) {
    return (
      <Link
        href="/login"
        className="label-mono text-ink underline decoration-hairline-strong underline-offset-4"
      >
        Sign in
      </Link>
    );
  }

  function signOut() {
    start(async () => {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    });
  }

  const label = email.split("@")[0];
  return (
    <span className="flex items-center gap-3">
      <span className="label-mono tnum hidden text-ink-2 sm:inline">{label}</span>
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="press label-mono min-h-10 border border-hairline bg-card px-3 max-[359px]:px-2 whitespace-nowrap text-ink-2 disabled:opacity-50"
      >
        {pending ? "…" : "Sign out"}
      </button>
    </span>
  );
}

export function StationHeader() {
  return (
    <header className="band-none border-b border-hairline bg-paper">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-3">
        <Link href="/" className="expanded text-[19px] max-[359px]:text-base font-extrabold tracking-tight text-ink uppercase">
          Cadence
        </Link>
        <div className="flex items-center gap-2 max-[359px]:gap-1.5 sm:gap-3">
          <ThemeToggle />
          <PwaInstallButton />
          <UserBadge />
        </div>
      </div>
    </header>
  );
}

export function PlatformNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Stations"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid max-w-2xl grid-cols-5">
        {STOPS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/" || pathname.startsWith("/workout")
              : pathname.startsWith(href);
          return (
            <li key={href} className="relative">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`press flex min-h-[60px] flex-col items-center justify-center gap-1 border-r border-hairline last:border-r-0 transition-colors ${
                  active
                    ? "bg-card text-ink font-bold after:absolute after:top-0 after:inset-x-0 after:h-0.5 after:bg-signal"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                <Icon
                  size={21}
                  strokeWidth={active ? 2.2 : 1.5}
                  className={active ? "text-signal" : ""}
                />
                <span
                  className={`label-mono text-[10px] leading-none tracking-normal ${
                    active ? "text-ink font-bold" : ""
                  }`}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Stations" className="hidden border-b border-hairline md:block">
      <ul className="mx-auto flex max-w-2xl px-5">
        {STOPS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/" || pathname.startsWith("/workout")
              : pathname.startsWith(href);
          return (
            <li key={href} className="relative flex-1 border-r border-hairline last:border-r-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`press flex min-h-[52px] w-full items-center justify-center gap-2.5 transition-colors ${
                  active
                    ? "bg-card text-ink font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-signal"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                <Icon
                  size={18}
                  strokeWidth={active ? 2.2 : 1.5}
                  className={active ? "text-signal" : ""}
                />
                <span className={`label-mono text-[11px] ${active ? "text-ink font-bold" : ""}`}>
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
