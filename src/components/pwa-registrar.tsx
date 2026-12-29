'use client'

import { useEffect, useState, useTransition } from 'react'
import Image from 'next/image'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

/** Helper function to manually open the PWA install guide or prompt from anywhere */
export function openPwaInstallGuide() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cadence:open-install'))
  }
}

export function PwaInstallButton({ className = '' }: { className?: string }) {
  const [isStandalone, setIsStandalone] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true
    setIsStandalone(standalone)
  }, [])

  if (isStandalone) return null

  return (
    <button
      type="button"
      onClick={openPwaInstallGuide}
      aria-label="Add Cadence to Home Screen"
      className={`press label-mono inline-flex min-h-10 min-w-10 items-center justify-center border border-hairline bg-card px-2 text-[11px] text-ink-2 hover:text-ink hover:border-hairline-strong transition-colors ${className}`}
    >
      <span className="flex items-center gap-1.5">
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-signal"
        >
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <polyline points="16 6 12 2 8 6" />
          <line x1="12" y1="2" x2="12" y2="15" />
        </svg>
        <span className="hidden xs:inline sm:inline">Install</span>
      </span>
    </button>
  )
}

export function PwaRegistrar() {
  const [isOffline, setIsOffline] = useState(false)
  const [showRestored, setShowRestored] = useState(false)
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  // iOS Specific States
  const [isIosDevice, setIsIosDevice] = useState(false)
  const [isInAppBrowser, setIsInAppBrowser] = useState(false)
  const [showIosModal, setShowIosModal] = useState(false)
  const [showTroubleshooting, setShowTroubleshooting] = useState(false)

  const [, startTransition] = useTransition()

  useEffect(() => {
    if (typeof window === 'undefined') return

    // 1. Register Service Worker
    if ('serviceWorker' in navigator) {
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

    setIsOffline(!navigator.onLine)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // 3. Standalone mode check
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true
    setIsStandalone(standalone)

    // 4. Device & Browser Detection
    const ua = window.navigator.userAgent || ''
    const isIos =
      (/iPad|iPhone|iPod/.test(ua) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) &&
      !(window as unknown as { MSStream?: boolean }).MSStream
    setIsIosDevice(isIos)

    const inApp =
      /FBAN|FBAV|Instagram|Line|Twitter|Discord|Snapchat|MicroMessenger|GSA|musical_ly|Bytedance/i.test(
        ua,
      )
    setIsInAppBrowser(inApp)

    // 5. Chromium beforeinstallprompt Listener
    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)

      const dismissedUntil = localStorage.getItem('cadence_pwa_dismissed')
      if (!dismissedUntil || Date.now() >= Number(dismissedUntil)) {
        setShowInstallBanner(true)
      }
    }

    if (!standalone) {
      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

      // Auto-show iOS banner after slight delay if not dismissed
      if (isIos) {
        const dismissedUntil = localStorage.getItem('cadence_pwa_dismissed')
        if (!dismissedUntil || Date.now() >= Number(dismissedUntil)) {
          const timer = setTimeout(() => {
            setShowIosModal(true)
          }, 1800)
          return () => clearTimeout(timer)
        }
      }
    }

    // 6. Custom Trigger Listener (for manual click)
    function handleManualOpen() {
      if (deferredPrompt) {
        handleInstallClick()
      } else if (isIos) {
        setShowIosModal(true)
      } else {
        setShowInstallBanner(true)
      }
    }

    window.addEventListener('cadence:open-install', handleManualOpen)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      )
      window.removeEventListener('cadence:open-install', handleManualOpen)
    }
  }, [deferredPrompt])

  async function handleInstallClick() {
    if (!deferredPrompt) {
      if (isIosDevice) {
        setShowIosModal(true)
      }
      return
    }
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
    setShowIosModal(false)
    // Dismiss for 7 days
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        'cadence_pwa_dismissed',
        String(Date.now() + 7 * 24 * 60 * 60 * 1000),
      )
    }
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
            <span className="label-mono text-[11px] font-bold tracking-wider uppercase text-board-ink">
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
          className="fixed top-0 inset-x-0 z-50 bg-board text-board-ink border-b border-hairline px-4 py-2 text-center transition-opacity"
        >
          <div className="mx-auto flex max-w-2xl items-center justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber" />
            <span className="label-mono text-[11px] font-bold tracking-wider uppercase text-amber">
              Dispatch Signal Restored
            </span>
          </div>
        </aside>
      )}

      {/* Standard / Chromium PWA Install Banner */}
      {!isStandalone && showInstallBanner && deferredPrompt && (
        <aside
          role="region"
          aria-label="Install App"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 border border-hairline-strong bg-board p-4 text-board-ink shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200"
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
              <h3 className="expanded text-sm font-extrabold uppercase tracking-tight text-board-ink">
                Cadence on Home Screen
              </h3>
              <p className="mt-1 text-[12px] leading-snug text-board-ink/70">
                Install for instant offline launch and full-screen workouts.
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
                  className="press label-mono border border-board-line px-3 py-1.5 text-[11px] text-board-ink/60 uppercase hover:text-board-ink"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* iOS Safari / iPhone & iPad Add to Home Screen Guide Modal */}
      {!isStandalone && isIosDevice && showIosModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Cadence to iPhone Home Screen"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6 animate-in fade-in duration-150"
        >
          <div className="relative w-full max-w-md border border-board-line bg-board p-5 text-board-ink shadow-2xl">
            {/* Header with App Icon and Close Button */}
            <div className="flex items-start justify-between gap-3 border-b border-board-line pb-4">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden border border-board-line bg-[#100F0D]">
                  <Image
                    src="/icons/icon-192.png"
                    alt="Cadence Icon"
                    width={44}
                    height={44}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="label-mono text-amber text-[10px]">
                    IPHONE &amp; IPAD SETUP
                  </p>
                  <h2 className="expanded text-base font-extrabold uppercase tracking-tight text-board-ink">
                    Add Cadence to Home Screen
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={dismissInstall}
                aria-label="Close dialog"
                className="press text-board-ink/60 hover:text-board-ink p-1 cursor-pointer"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* In-App Browser Warning if detected */}
            {isInAppBrowser ? (
              <div className="mt-4 border border-signal/40 bg-signal/10 p-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-signal" />
                  <div>
                    <p className="label-mono text-[11px] font-bold text-board-ink">
                      In-App Browser Detected
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-board-ink/80">
                      Apple does not allow installing web apps from inside apps
                      (Instagram, Twitter/X, TikTok, Gmail, etc.).
                    </p>
                    <p className="mt-2 text-[12px] font-medium text-amber">
                      Tap <span className="font-bold">···</span> or the{' '}
                      <span className="font-bold">Compass [🧭]</span> icon and
                      select{' '}
                      <span className="underline font-bold">
                        &quot;Open in Safari&quot;
                      </span>
                      .
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* Step-by-Step Safari Instructions */
              <div className="mt-4 space-y-3">
                <p className="text-[12.5px] leading-snug text-board-ink/80">
                  Safari requires 3 quick taps to install standalone training
                  blocks on your device:
                </p>

                <ol className="space-y-2.5 pt-1 text-[12.5px]">
                  <li className="flex items-start gap-3 border border-board-line bg-[#141210] p-2.5">
                    <span className="label-mono flex h-5 w-5 shrink-0 items-center justify-center bg-board-line font-mono text-[11px] font-bold text-amber">
                      1
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-board-ink">
                        Tap the{' '}
                        <span className="inline-flex items-center gap-1 font-bold text-amber">
                          Share button
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="inline-block text-amber"
                          >
                            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                            <polyline points="16 6 12 2 8 6" />
                            <line x1="12" y1="2" x2="12" y2="15" />
                          </svg>
                        </span>
                      </p>
                      <p className="text-[11px] text-board-ink/60 mt-0.5">
                        Found in Safari&apos;s bottom toolbar on iPhone (or top
                        bar on iPad).
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3 border border-board-line bg-[#141210] p-2.5">
                    <span className="label-mono flex h-5 w-5 shrink-0 items-center justify-center bg-board-line font-mono text-[11px] font-bold text-amber">
                      2
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-board-ink">
                        Scroll down and tap{' '}
                        <span className="inline-flex items-center gap-1 font-bold text-board-ink underline decoration-amber underline-offset-2">
                          Add to Home Screen
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="inline-block text-amber"
                          >
                            <rect
                              x="3"
                              y="3"
                              width="18"
                              height="18"
                              rx="2"
                              ry="2"
                            />
                            <line x1="12" y1="8" x2="12" y2="16" />
                            <line x1="8" y1="12" x2="16" y2="12" />
                          </svg>
                        </span>
                      </p>
                      <p className="text-[11px] text-board-ink/60 mt-0.5">
                        In the actions list below the contact icons.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3 border border-board-line bg-[#141210] p-2.5">
                    <span className="label-mono flex h-5 w-5 shrink-0 items-center justify-center bg-board-line font-mono text-[11px] font-bold text-amber">
                      3
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-board-ink">
                        Tap{' '}
                        <span className="font-bold text-amber uppercase">
                          &quot;Add&quot;
                        </span>{' '}
                        in the top right corner.
                      </p>
                      <p className="text-[11px] text-board-ink/60 mt-0.5">
                        Cadence will appear directly on your home screen.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>
            )}

            {/* Troubleshooting Accordion */}
            <div className="mt-4 border-t border-board-line pt-3">
              <button
                type="button"
                onClick={() => setShowTroubleshooting(!showTroubleshooting)}
                className="flex w-full items-center justify-between text-left text-[11px] font-medium text-board-ink/70 hover:text-board-ink cursor-pointer"
              >
                <span className="label-mono text-amber">
                  Can&apos;t see &quot;Add to Home Screen&quot; in Safari?
                </span>
                <span className="label-mono text-xs">
                  {showTroubleshooting ? '▲ Hide' : '▼ Details'}
                </span>
              </button>

              {showTroubleshooting && (
                <div className="mt-2.5 space-y-2 bg-[#12100E] p-3 text-[11.5px] leading-relaxed text-board-ink/70 border border-board-line">
                  <p>
                    <strong className="text-board-ink">1. Scroll Down:</strong> In
                    iOS 16, 17, and 18, Safari places &quot;Add to Home
                    Screen&quot; further down the Share menu past the first row
                    of apps.
                  </p>
                  <p>
                    <strong className="text-board-ink">
                      2. Check Private Browsing:
                    </strong>{' '}
                    Safari disables &quot;Add to Home Screen&quot; in Private
                    Browsing mode. Switch to a standard tab and reload.
                  </p>
                  <p>
                    <strong className="text-board-ink">
                      3. Edit Actions Sheet:
                    </strong>{' '}
                    Scroll to the bottom of the Share Sheet, tap{' '}
                    <span className="text-board-ink font-semibold">
                      &quot;Edit Actions...&quot;
                    </span>
                    , and verify &quot;Add to Home Screen&quot; is enabled with a
                    green plus.
                  </p>
                  <p>
                    <strong className="text-board-ink">
                      4. School / Work Device:
                    </strong>{' '}
                    If your iPhone has an MDM or Screen Time profile, app
                    installation might be restricted by policy.
                  </p>
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-board-line pt-3">
              <span className="label-mono text-[10px] text-board-ink/40">
                PWA SPEC · STANDALONE
              </span>
              <button
                type="button"
                onClick={dismissInstall}
                className="press-amber label-mono border border-amber bg-amber px-4 py-1.5 text-[11px] font-bold text-board uppercase cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
