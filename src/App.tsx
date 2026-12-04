import { lazy, Suspense, useState } from 'react'
import { BottomSheet, type Snap } from './features/BottomSheet'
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
  { id: 'explore', he: '🔍 חקירה', short: '🔍 חקירה' },
  { id: 'learn', he: '📚 שיעורים', short: '📚 שיעורים' },
  { id: 'exercise', he: '🏋️ תרגילים', short: '🏋️ תרגילים' },
  { id: 'find', he: '🎯 מצא את השריר', short: '🎯 מבחן' },
]

function PanelContent() {
  const mode = useStore((s) => s.mode)
  const selected = useStore((s) => s.selected)
  if (mode === 'find') return <FindQuiz />
  if (mode === 'learn') return <Lessons />
  if (mode === 'exercise') return <Exercises />
  return selected ? <DetailPanel /> : <MuscleList />
}

function Viewer() {
  return (
    <Suspense fallback={<div className="grid h-full place-items-center text-muted">טוען מודל תלת-ממדי…</div>}>
      <Scene />
    </Suspense>
  )
}

function MobileLayout() {
  const mode = useStore((s) => s.mode)
  const selectedId = useStore((s) => s.selected?.id ?? null)
  const feedback = useStore((s) => s.find.feedback)
  const lessonId = useStore((s) => s.learn.lessonId)
  const exerciseId = useStore((s) => s.exercise?.id ?? null)
  const [snap, setSnap] = useState<Snap>('peek')
  const key = `${mode}:${selectedId}:${mode === 'learn' ? lessonId : mode === 'exercise' ? exerciseId : ''}`
  const lessonStep = useStore((s) => s.learn.step)
  const [prevKey, setPrevKey] = useState(key)
  // open the card when something is selected, drop back to the model when cleared / switching modes
  if (key !== prevKey) {
    setPrevKey(key)
    setSnap((selectedId && mode === 'explore') || mode === 'learn' || (mode === 'exercise' && !exerciseId) ? 'half' : 'peek')
  }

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
      <BottomSheet snap={snap} onSnap={setSnap} peek={peek} contentKey={mode === 'learn' ? `${key}:${lessonStep}` : key}>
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
      <header className="flex items-center gap-2 border-b border-line bg-surface px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] md:gap-3 md:px-4">
        <div className="hidden min-w-0 items-center gap-2 md:flex">
          <span className="text-xl md:text-2xl" aria-hidden>
            🦵
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-extrabold leading-tight md:text-base">אנטומיה בתלת-ממד</h1>
            <p className="hidden text-[11px] text-muted md:block">מערכת השלד והשרירים · פיזיותרפיה ומדריכי חדר כושר</p>
          </div>
        </div>
        <nav className="flex shrink-0 gap-0.5 rounded-lg bg-surface-2 p-1 md:gap-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`min-h-9 whitespace-nowrap rounded-md px-1.5 text-[13px] font-medium transition md:px-3 md:text-sm ${
                mode === m.id ? 'bg-surface text-accent shadow' : 'text-muted hover:text-fg'
              }`}
            >
              {isMobile ? m.short : m.he}
            </button>
          ))}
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
