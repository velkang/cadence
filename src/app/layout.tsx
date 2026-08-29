import type { Metadata, Viewport } from "next";
import { Archivo, Spline_Sans_Mono } from "next/font/google";
import { PwaRegistrar } from "@/components/pwa-registrar";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const splineMono = Spline_Sans_Mono({
  variable: "--font-spline",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Cadence — 28-day training blocks",
    template: "%s — Cadence",
  },
  description:
    "Guided training blocks with illustrated exercises, built-in rest days, and meals that follow the day's session. Blocks chain, so the line never ends.",
  applicationName: "Cadence",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Cadence",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f3f0",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${splineMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col pt-[env(safe-area-inset-top)]">
        <PwaRegistrar />
        {/*
          DIRECTION: The Timetable (concept-seed 552d0702, code-led build)
          THESIS: the program is a line of scheduled departures — today's session is the next
          train, rest days are published maintenance windows; refuses the dark-neon fitness
          dashboard this category always ships.
          OWN-WORLD: cool paper #F2F3F0 ruled by hairlines, ink #14181C, signal red #E4321B spent
          only on live signals, slate #5C6670 for service notes; one Solari board panel #171512
          with flat amber #F0A429; Archivo (variable width, expanded headers) + Spline Sans Mono
          tabular figures; strict row modules, double-height band headers, zero-transition presses.
          STORY: you always know today's departure, you can see all 28 stops, food follows the
          day's service, your weight is a punched ticket record.
          FIRST VIEWPORT: board header with monumental day number; one lit departure row carrying
          the single START action; the 28-stop route line; dining car band; ticket punch band;
          platform nav.
          FORM: The Timetable — roll candidate 7, seed key 552d0702.
          FINISH: unreviewed and undocumented is unfinished; this build ends with the finish
          review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
        */}
        {children}
      </body>
    </html>
  );
}
