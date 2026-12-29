import { requireUser } from '@/lib/identity'
import { getState } from '@/lib/repo'
import { programSummary } from '@/lib/programs'
import { StationHeader, PlatformNav, DesktopNav } from '@/components/app-shell'
import { EnrollButton } from '@/components/enroll-button'
import { EquipmentSwitcher } from '@/components/equipment-switcher'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Programs' }

export default async function ProgramsPage() {
  const user = await requireUser()
  const state = await getState(user.id)
  const programs = programSummary(state.profile?.equipmentTier ?? 'home')
  const current = programs.find((p) => p.slug === state.profile?.programSlug)

  return (
    <>
      <StationHeader />
      <DesktopNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-32">
        <header className="pb-5">
          <h1 className="expanded text-3xl font-extrabold uppercase tracking-tight">
            Programs
          </h1>
          <p className="label-mono mt-1 text-ink-2">
            {programs.length} programs · 28-day structured blocks · progressive
            waves
          </p>
        </header>
        {state.profile && current && (
          <EquipmentSwitcher
            current={state.profile.equipmentTier}
            programName={current.name}
            programMinTier={current.minTier}
          />
        )}
        <div className="border border-hairline bg-card">
          {programs.map((p, i) => (
            <article
              key={p.slug}
              className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between ${
                i > 0 ? 'border-t border-hairline' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="label-mono text-ink-2">
                  {p.line}
                  {p.bodyweightOnly && (
                    <span className="ml-2 text-signal">
                      No equipment required
                    </span>
                  )}
                </p>
                <h2 className="expanded text-xl font-extrabold uppercase tracking-tight">
                  {p.name}
                </h2>
                <p className="mt-1 max-w-prose text-[13px] leading-snug text-ink-2">
                  {p.description}
                </p>
                <p className="tnum label-mono mt-2 text-ink-2">
                  {p.trainDays} workouts · {p.restDays} rest days · {p.weeks}{' '}
                  weeks per block
                </p>
              </div>
              <div className="shrink-0">
                <EnrollButton
                  programSlug={p.slug}
                  heightCm={state.profile?.heightCm ?? null}
                  current={state.profile?.programSlug === p.slug}
                />
              </div>
            </article>
          ))}
        </div>
      </main>
      <PlatformNav />
    </>
  )
}
