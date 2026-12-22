import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BottomSheet } from './features/BottomSheet'
import { HoverLabel, MobileFabs, MuscleList, ViewerControls } from './features/Controls'
import { DemoBadge } from './features/DemoBadge'
import { DetailPanel } from './features/DetailPanel'
import { Exercises } from './features/Exercises'
import { FindQuiz } from './features/FindQuiz'
import { Lessons } from './features/Lessons'
import { UpdateGate } from './features/UpdateGate'
import { WhatsNew } from './features/WhatsNew'
import { useStore, type Mode } from './store'
import { useIsMobile } from './useIsMobile'

const Scene = lazy(() => import('./viewer/Scene'))

const MODES: { id: Mode; he: string; short: string }[] = [
  { id: 'explore', he: 'חקירה', short: 'חקירה' },
  { id: 'learn', he: 'שיעורים', short: 'שיעורים' },
  { id: 'exercise', he: 'תרגילים', short: 'תרגילים' },
  { id: 'find', he: 'מצא את השריר', short: 'מבחן' },
]

function PanelContent() {
  const mode = useStore((s) => s.mode)
  const selected = useStore((s) => s.selected)
  if (mode === 'find') return <FindQuiz />
  if (mode === 'learn') return <Lessons />
  if (mode === 'exercise') return <Exercises />
  return selected ? <DetailPanel /> : <MuscleList />
}

/** A failed model download (weak network) or lost WebGL must not take the lessons and quizzes down with it. */
class ViewerErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="flex h-full flex-col items-center gap-3 px-16 pt-16 text-center md:justify-center md:pt-0">
        <p className="font-bold">המודל לא נטען</p>
        <p className="text-sm text-muted">כנראה בעיה בחיבור לאינטרנט. השיעורים והכרטיסים עובדים גם בלעדיו.</p>
        <button
          onClick={() => window.location.reload()}
          className="min-h-11 rounded-xl bg-accent px-5 text-sm font-bold text-surface"
        >
          לנסות שוב
        </button>
      </div>
    )
  }
}

function Viewer() {
  return (
    <ViewerErrorBoundary>
      <Suspense fallback={<div className="grid h-full place-items-center text-muted">טוען מודל תלת-ממדי…</div>}>
        <Scene />
      </Suspense>
    </ViewerErrorBoundary>
  )
}

function MobileLayout() {
  const mode = useStore((s) => s.mode)
  const selectedId = useStore((s) => s.selected?.id ?? null)
  const feedback = useStore((s) => s.find.feedback)
  const lessonId = useStore((s) => s.learn.lessonId)
  const exerciseId = useStore((s) => s.exercise?.id ?? null)
  const snap = useStore((s) => s.sheetSnap)
  const setSnap = useStore((s) => s.setSheetSnap)
  const key = `${mode}:${selectedId}:${mode === 'learn' ? lessonId : mode === 'exercise' ? exerciseId : ''}`
  const lessonStep = useStore((s) => s.learn.step)
  // open the card when something is selected, drop back to the model when cleared / switching modes
  useEffect(() => {
    // an exam sizes the sheet itself, question by question
    if (useStore.getState().exam !== null) return
    setSnap(
      (selectedId && mode === 'explore') || mode === 'learn' || (mode === 'exercise' && !exerciseId) ? 'half' : 'peek',
    )
  }, [mode, selectedId, lessonId, exerciseId, setSnap])

  // an open exercise keeps its name, phase and controls visible while the model gets most of the screen
  const peek = mode === 'find' ? (feedback ? 196 : 150) : mode === 'exercise' && exerciseId ? 232 : 124

  return (
    <main className="relative min-h-0 flex-1 overflow-hidden">
      <div className="absolute inset-0">
        <Viewer />
      </div>
      <div className="pointer-events-none absolute end-3 top-3 z-10">
        <MobileFabs />
      </div>
      <div className="pointer-events-none absolute inset-x-16 top-3 z-10 flex justify-center">
        <DemoBadge />
      </div>
      <BottomSheet
        snap={snap}
        onSnap={setSnap}
        peek={peek}
        contentKey={mode === 'learn' ? `${key}:${lessonStep}` : key}
      >
        <PanelContent />
      </BottomSheet>
    </main>
  )
}

function DesktopLayout() {
  return (
    <main className="flex min-h-0 flex-1">
      <aside className="w-[380px] shrink-0 overflow-y-auto border-e border-line bg-surface p-4">
        <PanelContent />
      </aside>
      <section className="relative min-h-0 flex-1">
        <Viewer />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-end">
          <ViewerControls />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
          <DemoBadge />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <HoverLabel />
        </div>
      </section>
    </main>
  )
}

export default function App() {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const isMobile = useIsMobile()

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg text-fg">
      <header className="flex items-center gap-3 border-b border-line bg-bg px-3 pt-[max(0.25rem,env(safe-area-inset-top))] md:gap-6 md:px-5">
        <div className="hidden shrink-0 items-baseline gap-2 md:flex">
          <h1 dir="ltr" lang="la" className="text-[22px] leading-none">
            Anatomia
          </h1>
          <span className="text-xs text-muted">שלד ושרירים בתלת-ממד</span>
        </div>
        <nav className="flex min-w-0 flex-1 md:flex-none md:gap-2" aria-label="מצבים">
          {MODES.map((m) => {
            const on = mode === m.id
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                aria-current={on ? 'page' : undefined}
                className={`relative min-h-11 flex-1 whitespace-nowrap px-2 text-[15px] transition-colors md:flex-none md:px-3 md:text-sm ${
                  on ? 'font-semibold text-fg' : 'text-muted hover:text-fg'
                }`}
              >
                {isMobile ? m.short : m.he}
                <span
                  aria-hidden
                  className={`absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent transition-opacity md:inset-x-3 ${on ? 'opacity-100' : 'opacity-0'}`}
                />
              </button>
            )
          })}
        </nav>
        <div className="ms-auto shrink-0">
          <WhatsNew compact={isMobile} />
        </div>
      </header>
      {isMobile ? <MobileLayout /> : <DesktopLayout />}
      <UpdateGate />
    </div>
  )
}
