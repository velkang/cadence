'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  IconBoard,
  IconLines,
  IconDining,
  IconTicket,
  IconIndex,
} from '@/components/icons'

export default function OfflinePage() {
  const [checking, setChecking] = useState(false)

  function handleCheckConnection() {
    setChecking(true)
    if (typeof window !== 'undefined') {
      if (navigator.onLine) {
        window.location.href = '/'
      } else {
        setTimeout(() => {
          setChecking(false)
        }, 600)
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <header className="border-b border-hairline bg-paper">
        <div className="mx-auto flex max-w-2xl items-baseline justify-between px-5 pt-5 pb-4">
          <Link
            href="/"
            className="expanded text-[19px] font-extrabold tracking-tight text-ink uppercase"
          >
            Cadence
          </Link>
          <span className="label-mono flex items-center gap-1.5 text-signal font-bold">
            <span className="inline-block h-2 w-2 rounded-full bg-signal animate-pulse" />
            Offline Mode
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-8 pb-24">
        {/* Solari Offline Station Panel */}
        <div className="border border-hairline bg-board text-board-ink p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-board-line pb-4">
            <p className="label-mono text-amber">
              STATION SIGNAL · DISPATCH NOTICE
            </p>
            <span className="label-mono tnum text-board-ink/60">CODE 503-OFF</span>
          </div>

          <div className="py-6">
            <h1 className="expanded text-2xl sm:text-3xl font-extrabold tracking-tight text-board-ink uppercase">
              No Network Signal
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-board-ink/70 max-w-prose">
              Cadence is currently operating in offline mode. Previously viewed
              workouts, programs, and exercise illustrations remain cached and
              accessible on this device.
            </p>
          </div>

          <div className="border-t border-board-line pt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleCheckConnection}
              disabled={checking}
              className="press-amber label-mono inline-flex items-center justify-center border border-amber bg-amber px-5 py-3 text-[12px] font-bold tracking-wider text-board uppercase cursor-pointer disabled:opacity-50"
            >
              {checking ? 'Testing Signal…' : 'Check Connection & Reload'}
            </button>
            <Link
              href="/"
              className="press label-mono inline-flex items-center justify-center border border-board-ink/20 bg-transparent px-5 py-3 text-[12px] font-bold tracking-wider text-board-ink uppercase hover:bg-board-ink/10"
            >
              Return to Today&apos;s Board
            </Link>
          </div>
        </div>

        {/* Cached Station Stops */}
        <section className="mt-8">
          <h2 className="label-mono text-ink-2 mb-3">Cached Station Stops</h2>
          <div className="border border-hairline bg-card divide-y divide-hairline">
            <Link
              href="/"
              className="press flex items-center justify-between p-4 hover:bg-paper transition-colors"
            >
              <div className="flex items-center gap-3">
                <IconBoard size={18} className="text-signal" />
                <span className="expanded text-base font-bold uppercase tracking-tight">
                  Today&apos;s Departure
                </span>
              </div>
              <span className="label-mono text-ink-2 text-[11px]">
                Open Stop →
              </span>
            </Link>
            <Link
              href="/programs"
              className="press flex items-center justify-between p-4 hover:bg-paper transition-colors"
            >
              <div className="flex items-center gap-3">
                <IconLines size={18} className="text-ink" />
                <span className="expanded text-base font-bold uppercase tracking-tight">
                  Training Programs
                </span>
              </div>
              <span className="label-mono text-ink-2 text-[11px]">
                Open Stop →
              </span>
            </Link>
            <Link
              href="/nutrition"
              className="press flex items-center justify-between p-4 hover:bg-paper transition-colors"
            >
              <div className="flex items-center gap-3">
                <IconDining size={18} className="text-ink" />
                <span className="expanded text-base font-bold uppercase tracking-tight">
                  Nutrition Guide
                </span>
              </div>
              <span className="label-mono text-ink-2 text-[11px]">
                Open Stop →
              </span>
            </Link>
            <Link
              href="/progress"
              className="press flex items-center justify-between p-4 hover:bg-paper transition-colors"
            >
              <div className="flex items-center gap-3">
                <IconTicket size={18} className="text-ink" />
                <span className="expanded text-base font-bold uppercase tracking-tight">
                  Ticket Progress
                </span>
              </div>
              <span className="label-mono text-ink-2 text-[11px]">
                Open Stop →
              </span>
            </Link>
            <Link
              href="/library"
              className="press flex items-center justify-between p-4 hover:bg-paper transition-colors"
            >
              <div className="flex items-center gap-3">
                <IconIndex size={18} className="text-ink" />
                <span className="expanded text-base font-bold uppercase tracking-tight">
                  Exercise Library
                </span>
              </div>
              <span className="label-mono text-ink-2 text-[11px]">
                Open Stop →
              </span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
