import { requireUser } from '@/lib/identity'
import { getState } from '@/lib/repo'
import { programSummary } from '@/lib/programs'
import { StationHeader, PlatformNav, DesktopNav } from '@/components/app-shell'
import { MetaLine } from '@/components/meta-line'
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
        <header className="pb-8">
          <h1 className="expanded text-[clamp(1.5rem,8vw,1.875rem)] leading-tight font-extrabold uppercase tracking-tight">
            Programs
          </h1>
          <p className="mt-2 text-sm text-ink-2">
            {programs.length} programs, each in 28-day blocks.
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
              className={`flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between ${
                i > 0 ? 'border-t border-hairline' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="label-mono text-ink-2">
                  {p.line}
                  {p.bodyweightOnly && (
                    <span className="ml-3 whitespace-nowrap text-signal">
                      No equipment
                    </span>
                  )}
                </p>
                <h2 className="expanded mt-1 text-xl font-extrabold uppercase tracking-tight">
                  {p.name}
                </h2>
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-2">
                  {p.description}
                </p>
                <MetaLine
                  className="tnum mt-3 text-ink-2"
                  items={[`${p.trainDays} workouts`, `${p.restDays} rest days`, `${p.weeks} weeks`]}
                />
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
