'use client'

import { useEffect, useState, useTransition } from 'react'
import Image from 'next/image'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export function PwaRegistrar() {
  const [isOffline, setIsOffline] = useState(false)
  const [showRestored, setShowRestored] = useState(false)
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [isIosSafari, setIsIosSafari] = useState(false)
  const [showIosPrompt, setShowIosPrompt] = useState(false)
  const [, startTransition] = useTransition()

  useEffect(() => {
    // 1. Register Service Worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (
                  newWorker.state === 'installed' &&
                  navigator.serviceWorker.controller
                ) {
                  // New content is available; can skip waiting if needed
                  newWorker.postMessage({ type: 'SKIP_WAITING' })
                }
              })
            }
          })
        })
        .catch((err) => {
          console.warn('Service worker registration skipped:', err)
        })
    }

    // 2. Network connectivity listeners
    function handleOnline() {
      setIsOffline(false)
      setShowRestored(true)
      const timer = setTimeout(() => setShowRestored(false), 3500)
      return () => clearTimeout(timer)
    }

    function handleOffline() {
      setIsOffline(true)
      setShowRestored(false)
    }

    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine)
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)
    }

    // 3. PWA Install prompt listener (Chromium / Android / Desktop)
    const isStandalone =
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as unknown as { standalone?: boolean }).standalone === true)

    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault()
      const dismissedUntil = localStorage.getItem('cadence_pwa_dismissed')
      if (dismissedUntil && Date.now() < Number(dismissedUntil)) {
        return
      }
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstallBanner(true)
    }

    if (!isStandalone && typeof window !== 'undefined') {
      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

      // Check for iOS Safari
      const ua = window.navigator.userAgent
      const isIos =
        /iPad|iPhone|iPod/.test(ua) &&
        !(window as unknown as { MSStream?: boolean }).MSStream
      const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|Chrome/.test(ua)
      if (isIos && isSafari) {
        setIsIosSafari(true)
      }
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
        window.removeEventListener(
          'beforeinstallprompt',
          handleBeforeInstallPrompt,
        )
      }
    }
  }, [])

  async function handleInstallClick() {
    if (!deferredPrompt) return
    startTransition(async () => {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === 'accepted') {
        setShowInstallBanner(false)
        setDeferredPrompt(null)
      }
    })
  }

  function dismissInstall() {
    setShowInstallBanner(false)
    setShowIosPrompt(false)
    // Dismiss for 7 days
    localStorage.setItem(
      'cadence_pwa_dismissed',
      String(Date.now() + 7 * 24 * 60 * 60 * 1000),
    )
  }

  return (
    <>
      {/* Offline Signal Lost Indicator */}
      {isOffline && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed top-0 inset-x-0 z-50 bg-board text-amber border-b border-amber px-4 py-2 text-center"
        >
          <div className="mx-auto flex max-w-2xl items-center justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-signal animate-ping" />
            <span className="label-mono text-[11px] font-bold tracking-wider uppercase text-paper">
              Signal Lost — Operating Offline
            </span>
          </div>
        </aside>
      )}

      {/* Online Signal Restored Notification */}
      {showRestored && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed top-0 inset-x-0 z-50 bg-board text-paper border-b border-hairline px-4 py-2 text-center transition-opacity"
        >
          <div className="mx-auto flex max-w-2xl items-center justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber" />
            <span className="label-mono text-[11px] font-bold tracking-wider uppercase text-amber">
              Dispatch Signal Restored
            </span>
          </div>
        </aside>
      )}

      {/* PWA Install Banner */}
      {showInstallBanner && deferredPrompt && (
        <aside
          role="region"
          aria-label="Install App"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 border border-hairline-strong bg-board p-4 text-paper shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden border border-board-line bg-[#100F0D]">
              <Image
                src="/icons/icon-192.png"
                alt="Cadence"
                width={40}
                height={40}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="label-mono text-amber text-[10px]">
                INSTALL APPLICATION
              </p>
              <h3 className="expanded text-sm font-extrabold uppercase tracking-tight text-paper">
                Cadence on Home Screen
              </h3>
              <p className="mt-1 text-[12px] leading-snug text-paper/70">
                Install for fast launch, and full-screen workouts.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="press-amber label-mono border border-amber bg-amber px-3 py-1.5 text-[11px] font-bold text-board uppercase cursor-pointer"
                >
                  Install Now
                </button>
                <button
                  type="button"
                  onClick={dismissInstall}
                  className="press label-mono border border-board-line px-3 py-1.5 text-[11px] text-paper/60 uppercase hover:text-paper"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* iOS Safari Add to Home Screen Prompt Trigger */}
      {isIosSafari && !showInstallBanner && (
        <div className="hidden" aria-hidden="true">
          {/* Kept available if requested */}
        </div>
      )}
    </>
  )
}
