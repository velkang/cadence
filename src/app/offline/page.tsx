'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  IconArrowRight,
  IconBoard,
  IconLines,
  IconDining,
  IconTicket,
  IconIndex,
} from '@/components/icons'

const PAGES = [
  { href: '/', label: 'Today', icon: IconBoard },
  { href: '/programs', label: 'Programs', icon: IconLines },
  { href: '/nutrition', label: 'Nutrition', icon: IconDining },
  { href: '/progress', label: 'Progress', icon: IconTicket },
  { href: '/library', label: 'Exercises', icon: IconIndex },
]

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
            Offline
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-8 pb-24">
        <section className="border border-hairline bg-board p-5 text-board-ink sm:p-8">
          <h1 className="expanded text-[clamp(1.5rem,8vw,1.875rem)] leading-tight font-extrabold tracking-tight uppercase">
            You&apos;re offline
          </h1>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-board-ink/70">
            Pages you have already opened on this device may still work. Saving a workout needs a connection.
          </p>
          <button
            type="button"
            onClick={handleCheckConnection}
            disabled={checking}
            className="press-amber label-mono mt-6 min-h-12 w-full border border-amber bg-amber px-6 font-bold whitespace-nowrap text-board disabled:opacity-50 sm:w-auto"
          >
            {checking ? 'Checking…' : 'Try again'}
          </button>
        </section>

        <nav aria-label="Saved pages" className="mt-8 divide-y divide-hairline border border-hairline bg-card">
          {PAGES.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="press flex min-h-14 items-center gap-4 px-5 text-[15px] font-semibold hover:bg-paper"
            >
              <Icon size={18} className="shrink-0" />
              <span className="flex-1">{label}</span>
              <IconArrowRight size={16} className="shrink-0 text-ink-2" />
            </Link>
          ))}
        </nav>
      </main>
    </div>
  )
}
