'use client'

import { useEffect, useRef, useState } from 'react'
import { Moon } from 'lucide-react'
import { cn } from '@/lib/utils'

type Level = 1 | 2 | 3
type Screen = 'level1' | 'level2' | 'level3' | 'checkin' | 'quiet' | 'goodnight'

const levelScreens: Record<Level, Screen> = { 1: 'level1', 2: 'level2', 3: 'level3' }

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#15122E]'

const primaryButton = cn(
  'min-h-[48px] rounded-2xl bg-[#F6A54A] px-6 font-extrabold text-[#15122E] transition-colors hover:bg-[#F8B566]',
  focusRing,
)

const secondaryButton = cn(
  'min-h-[48px] rounded-2xl border-2 border-[#8B7FD6] px-6 font-extrabold text-[#F4F1FF] transition-colors hover:bg-[#8B7FD6]/15',
  focusRing,
)

const steps = [
  { title: 'Ambient tint', detail: 'Starts with the first reminder' },
  { title: 'Gentle banner', detail: 'At bedtime' },
  { title: 'Full-screen check-in', detail: '45 minutes past bedtime' },
]

export function BedtimeReminder() {
  const [screen, setScreen] = useState<Screen>('level1')
  const [examMode, setExamMode] = useState(false)

  const backToTonight = () => setScreen('level1')
  const contentHidden = screen !== 'level1'

  return (
    <div className="flex h-dvh flex-col bg-[#15122E] font-sans text-[#F4F1FF]">
      <DemoControls screen={screen} onSelect={(level) => setScreen(levelScreens[level])} />

      <div className="relative isolate min-h-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <main
            aria-hidden={contentHidden || undefined}
            inert={contentHidden}
            className="mx-auto flex w-full max-w-md flex-col gap-4 px-6 pb-36 pt-8"
          >
            <TonightOverview examMode={examMode} onToggleExamMode={() => setExamMode((v) => !v)} />
          </main>
        </div>

        {screen === 'level1' && <AmbientTint />}
        {screen === 'level2' && (
          <GentleBanner onWindDown={() => setScreen('goodnight')} onDismiss={() => setScreen('checkin')} />
        )}
        {screen === 'level3' && (
          <FullScreenPrompt
            key="level3"
            eyebrow="45 minutes past bedtime"
            title="Are you sure you want to stay up?"
            body="It's your call. Tell us what tonight is and we'll adapt."
            primaryLabel="Wind down now"
            onPrimary={() => setScreen('goodnight')}
            secondaryLabel="I'm working late tonight"
            onSecondary={() => setScreen('quiet')}
          />
        )}
        {screen === 'checkin' && (
          <FullScreenPrompt
            key="checkin"
            eyebrow="Quick check-in"
            title="Do you still want reminders at this time?"
            body="You skipped tonight's banner. We can keep nudging you, or leave you be until tomorrow."
            primaryLabel="Keep reminding me"
            onPrimary={backToTonight}
            secondaryLabel="Pause until tomorrow"
            onSecondary={() => setScreen('quiet')}
          />
        )}
        {screen === 'quiet' && (
          <StatusScreen
            key="quiet"
            eyebrow="Reminders paused"
            title="Quiet until tomorrow"
            body="No more nudges tonight. Good luck with the work, and go easy on yourself."
            onBack={backToTonight}
          />
        )}
        {screen === 'goodnight' && (
          <StatusScreen
            key="goodnight"
            eyebrow="Wind-down started"
            title="Goodnight"
            body="Close the laptop, dim the lights and let your eyes rest. See you in the morning."
            onBack={backToTonight}
          />
        )}
      </div>
    </div>
  )
}

function DemoControls({
  screen,
  onSelect,
}: {
  screen: Screen
  onSelect: (level: Level) => void
}) {
  return (
    <nav
      aria-label="Demo: switch reminder level"
      className="relative z-50 border-b border-[#2E2860] bg-[#0F0C24]"
    >
      <div className="mx-auto flex w-full max-w-md items-center gap-2 px-6 py-3">
        <span className="mr-auto text-sm font-bold uppercase tracking-wider text-[#B9B2E0]">Demo</span>
        {([1, 2, 3] as const).map((n) => {
          const active = screen === levelScreens[n]
          return (
            <button
              key={n}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(n)}
              className={cn(
                'min-h-[48px] min-w-[48px] rounded-xl px-3 text-sm font-bold transition-colors',
                active
                  ? 'bg-[#F6A54A] text-[#15122E]'
                  : 'bg-[#221D45] text-[#F4F1FF] hover:bg-[#2E2860]',
                focusRing,
              )}
            >
              Level {n}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

function TonightOverview({
  examMode,
  onToggleExamMode,
}: {
  examMode: boolean
  onToggleExamMode: () => void
}) {
  return (
    <>
      <header className="flex flex-col gap-3">
        <p className="text-sm font-extrabold uppercase tracking-widest text-[#B9B2E0]">Tonight</p>
        <h1 className="text-balance text-3xl font-extrabold leading-tight">First reminder at 22:30</h1>
      </header>

      <section aria-label="Bedtime" className="mt-2 flex items-center justify-between gap-4 rounded-3xl bg-[#221D45] p-5">
        <div className="flex flex-col">
          <span className="text-[#B9B2E0]">Bedtime</span>
          <span className="text-5xl font-extrabold leading-none text-[#F6A54A]">23:30</span>
        </div>
        <p className="max-w-[12rem] text-pretty text-right leading-relaxed text-[#B9B2E0]">
          The screen warms up and we nudge you gently.
        </p>
      </section>

      <section className="flex items-center justify-between gap-4 rounded-3xl bg-[#221D45] p-5">
        <div className="flex flex-col gap-1">
          <h2 id="exam-mode-label" className="text-lg font-bold">
            Exam Mode
          </h2>
          <p id="exam-mode-desc" className="text-sm leading-relaxed text-[#B9B2E0]">
            Pause evening nudges for a week. We resume on our own.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={examMode}
          aria-labelledby="exam-mode-label"
          aria-describedby="exam-mode-desc"
          onClick={onToggleExamMode}
          className={cn(
            'relative flex min-h-[48px] w-14 shrink-0 items-center rounded-full',
            focusRing,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex h-8 w-14 items-center rounded-full px-1 transition-colors',
              examMode ? 'bg-[#F6A54A]' : 'bg-[#6E62B8]',
            )}
          >
            <span
              className={cn(
                'size-6 rounded-full bg-[#F4F1FF] transition-transform',
                examMode && 'translate-x-6',
              )}
            />
          </span>
        </button>
      </section>

      <section className="flex flex-col gap-4 rounded-3xl bg-[#221D45] p-5">
        <h2 className="text-lg font-bold">How reminders step up</h2>
        <ol className="flex flex-col gap-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F6A54A] font-extrabold text-[#15122E]"
              >
                {i + 1}
              </span>
              <div className="flex flex-col">
                <span className="font-bold">
                  <span className="sr-only">{`Level ${i + 1}: `}</span>
                  {step.title}
                </span>
                <span className="text-[#B9B2E0]">{step.detail}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

function AmbientTint() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 animate-in fade-in bg-gradient-to-b from-transparent via-[#F6A54A]/15 to-[#F6A54A]/35 duration-1000"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center px-6">
        <p
          role="status"
          className="flex items-center gap-3 rounded-full border-2 border-[#F6A54A] bg-[#221D45] px-6 py-3 text-[#F6A54A] animate-in fade-in slide-in-from-bottom-4 duration-700"
        >
          <span aria-hidden="true" className="size-2.5 rounded-full bg-[#F6A54A]" />
          Ambient tint on. Time to slow down.
        </p>
      </div>
    </>
  )
}

function GentleBanner({ onWindDown, onDismiss }: { onWindDown: () => void; onDismiss: () => void }) {
  const windDownRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    windDownRef.current?.focus()
  }, [])

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 z-20 bg-[#0B0920]/65 animate-in fade-in duration-500" />
      <div className="absolute inset-x-0 top-0 z-30 mx-auto w-full max-w-md px-4 pt-4">
        <section
          role="alertdialog"
          aria-labelledby="banner-title"
          aria-describedby="banner-desc"
          className="flex flex-col gap-4 rounded-3xl border-2 border-[#F6A54A] bg-[#2E2860] p-5 shadow-2xl animate-in fade-in slide-in-from-top-6 duration-500"
        >
          <div className="flex flex-col gap-1">
            <h2 id="banner-title" className="text-xl font-extrabold">
              {"It's bedtime"}
            </h2>
            <p id="banner-desc" className="leading-relaxed text-[#DCD7F5]">
              Close the laptop and let your eyes rest?
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button ref={windDownRef} type="button" onClick={onWindDown} className={primaryButton}>
              Wind down
            </button>
            <button type="button" onClick={onDismiss} className={secondaryButton}>
              Not tonight
            </button>
          </div>
        </section>
      </div>
    </>
  )
}

function FullScreenPrompt({
  eyebrow,
  title,
  body,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}: {
  eyebrow: string
  title: string
  body: string
  primaryLabel: string
  onPrimary: () => void
  secondaryLabel: string
  onSecondary: () => void
}) {
  const primaryRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    primaryRef.current?.focus()
  }, [])

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkin-title"
      aria-describedby="checkin-desc"
      className="absolute inset-0 z-30 flex flex-col overflow-y-auto bg-[#15122E] bg-gradient-to-b from-[#5A3D36] via-[#15122E] via-45% to-[#15122E] animate-in fade-in duration-700"
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-8 pt-10">
        <div className="flex flex-col gap-4">
          <Moon aria-hidden="true" className="size-12 text-[#F6A54A]" strokeWidth={1.5} />
          <p className="text-sm font-extrabold uppercase tracking-widest text-[#F6A54A]">{eyebrow}</p>
          <h2 id="checkin-title" className="text-balance text-4xl font-extrabold leading-tight">
            {title}
          </h2>
          <p id="checkin-desc" className="text-pretty text-lg leading-relaxed text-[#DCD7F5]">
            {body}
          </p>
        </div>

        <div className="mt-auto flex flex-col gap-3 pt-12">
          <button ref={primaryRef} type="button" onClick={onPrimary} className={cn(primaryButton, 'min-h-14 text-lg')}>
            {primaryLabel}
          </button>
          <button type="button" onClick={onSecondary} className={cn(secondaryButton, 'min-h-14 text-lg')}>
            {secondaryLabel}
          </button>
        </div>
      </div>
    </section>
  )
}

function StatusScreen({
  eyebrow,
  title,
  body,
  onBack,
}: {
  eyebrow: string
  title: string
  body: string
  onBack: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section
      aria-labelledby="status-title"
      className="absolute inset-0 z-30 flex flex-col overflow-y-auto bg-[#15122E] animate-in fade-in duration-500"
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-10">
        <Moon aria-hidden="true" className="size-10 text-[#F6A54A]" strokeWidth={1.5} />
        <p className="text-sm font-extrabold uppercase tracking-widest text-[#F6A54A]">{eyebrow}</p>
        <h2
          id="status-title"
          ref={headingRef}
          tabIndex={-1}
          className="text-balance text-4xl font-extrabold leading-tight focus:outline-none"
        >
          {title}
        </h2>
        <p className="text-pretty text-lg leading-relaxed text-[#DCD7F5]">{body}</p>
        <button type="button" onClick={onBack} className={cn(secondaryButton, 'mt-6 self-start')}>
          Back to tonight
        </button>
      </div>
    </section>
  )
}
