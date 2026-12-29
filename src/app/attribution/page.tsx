import Link from "next/link";
import { StationHeader, PlatformNav, DesktopNav } from "@/components/app-shell";

export const metadata = { title: "Attribution" };

export default function AttributionPage() {
  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        <header className="pb-5">
          <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight">Attribution</h1>
          <p className="label-mono mt-1 text-ink-2">Licences and credits</p>
        </header>

        <div className="space-y-5 border border-hairline bg-card p-5 text-[13px] leading-relaxed">
          <section>
            <h2 className="expanded text-base font-bold uppercase">Exercise artwork</h2>
            <p className="mt-2">
              Original exercise artwork by{" "}
              <a
                href="https://github.com/everkinetic/data"
                className="underline decoration-hairline-strong underline-offset-4"
              >
                Everkinetic
              </a>
              , expanded by{" "}
              <a
                href="https://bryllim.com"
                className="underline decoration-hairline-strong underline-offset-4"
              >
                Bryl Lim
              </a>
              , licensed under{" "}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                className="underline decoration-hairline-strong underline-offset-4"
              >
                CC BY-SA 4.0
              </a>
              . Illustrations are provided by the{" "}
              <a
                href="https://github.com/bryllim/workout-guide"
                className="underline decoration-hairline-strong underline-offset-4"
              >
                Workout Guide
              </a>{" "}
              library (302 exercises). The labelled start and finish diagrams for dumbbell exercises were drawn for Cadence.
            </p>
          </section>
          <section>
            <h2 className="expanded text-base font-bold uppercase">Library code</h2>
            <p className="mt-2">
              The <code className="font-mono text-xs">@bryllim/workout-guide</code> package code and
              documentation are MIT licensed.
            </p>
          </section>
          <section>
            <h2 className="expanded text-base font-bold uppercase">Share-alike note</h2>
            <p className="mt-2">
              The CC BY-SA 4.0 license requires that adaptations of the artwork carry the same
              license. If you reuse this project&apos;s exercise illustrations, credit the authors
              and share your adaptation alike.
            </p>
          </section>
        </div>

        <p className="label-mono mt-6 text-center text-ink-2">
          <Link href="/" className="underline decoration-hairline-strong underline-offset-4">
            Back to the board
          </Link>
        </p>
      </main>
      <PlatformNav />
    </>
  );
}
