"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBoard, IconLines, IconDining, IconTicket, IconIndex } from "./icons";

const STOPS = [
  { href: "/", label: "Today", icon: IconBoard },
  { href: "/programs", label: "Lines", icon: IconLines },
  { href: "/nutrition", label: "Dining", icon: IconDining },
  { href: "/progress", label: "Tickets", icon: IconTicket },
  { href: "/library", label: "Index", icon: IconIndex },
];

export function StationHeader() {
  return (
    <header className="band-none border-b border-hairline bg-paper">
      <div className="mx-auto flex max-w-2xl items-baseline justify-between px-5 pt-5 pb-4">
        <Link href="/" className="expanded text-[19px] font-extrabold tracking-tight text-ink uppercase">
          Cadence
        </Link>
        <span className="label-mono text-ink-2">30-day service</span>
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
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <a
                href={href}
                aria-current={active ? "page" : undefined}
                className={`press flex min-h-[60px] flex-col items-center justify-center gap-1 border-r border-hairline last:border-r-0 ${
                  active ? "text-ink" : "text-ink-2"
                }`}
              >
                <Icon size={21} strokeWidth={active ? 2 : 1.5} />
                <span className="label-mono text-[10px] leading-none">{label}</span>
              </a>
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
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1 border-r border-hairline last:border-r-0">
              <a
                href={href}
                aria-current={active ? "page" : undefined}
                className={`press flex min-h-[52px] w-full items-center justify-center gap-2.5 ${
                  active ? "text-ink" : "text-ink-2"
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2 : 1.5} />
                <span className="label-mono text-[11px]">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
