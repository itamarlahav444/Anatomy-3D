import { lazy, Suspense, useState } from 'react'
import { REGIONS } from './data'
import { BottomSheet, type Snap } from './features/BottomSheet'
import { HoverLabel, MobileFabs, MuscleList, ViewerControls } from './features/Controls'
import { DetailPanel } from './features/DetailPanel'
import { FindQuiz } from './features/FindQuiz'
import { WhatsNew } from './features/WhatsNew'
import { useStore, type Mode } from './store'
import { useIsMobile } from './useIsMobile'

const Scene = lazy(() => import('./viewer/Scene'))

const MODES: { id: Mode; he: string; short: string }[] = [
  { id: 'explore', he: '🔍 חקירה', short: '🔍 חקירה' },
  { id: 'find', he: '🎯 מצא את השריר', short: '🎯 מבחן' },
]

function PanelContent() {
  const mode = useStore((s) => s.mode)
  const selected = useStore((s) => s.selected)
  if (mode === 'find') return <FindQuiz />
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
  const [snap, setSnap] = useState<Snap>('peek')
  const key = `${mode}:${selectedId}`
  const [prevKey, setPrevKey] = useState(key)
  // open the card when something is selected, drop back to the model when cleared / switching modes
  if (key !== prevKey) {
    setPrevKey(key)
    setSnap(selectedId && mode === 'explore' ? 'half' : 'peek')
  }

  const peek = mode === 'find' ? (feedback ? 196 : 150) : 124

  return (
    <main className="relative min-h-0 flex-1 overflow-hidden">
      <div className="absolute inset-0">
        <Viewer />
      </div>
      <div className="pointer-events-none absolute end-3 top-3 z-10">
        <MobileFabs />
      </div>
      <BottomSheet snap={snap} onSnap={setSnap} peek={peek} contentKey={key}>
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
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-xl md:text-2xl" aria-hidden>
            🦵
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-extrabold leading-tight md:text-base">אנטומיה בתלת-ממד</h1>
            <p className="hidden text-[11px] text-muted md:block">מערכת השלד והשרירים · פיזיותרפיה ומדריכי חדר כושר</p>
          </div>
        </div>
        <nav className="flex shrink-0 gap-1 rounded-lg bg-surface-2 p-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`min-h-9 rounded-md px-2.5 text-sm font-medium transition md:px-3 ${
                mode === m.id ? 'bg-surface text-accent shadow' : 'text-muted hover:text-fg'
              }`}
            >
              {isMobile ? m.short : m.he}
            </button>
          ))}
        </nav>
        <div className="hidden gap-1 lg:flex">
          {REGIONS.map((r) => (
            <span
              key={r.id}
              title={r.ready ? r.name.la : 'בקרוב'}
              className={`rounded-md px-2 py-1 text-xs ${r.ready ? 'bg-accent/15 font-bold text-accent' : 'text-muted opacity-60'}`}
            >
              {r.name.he}
              {!r.ready && ' · בקרוב'}
            </span>
          ))}
        </div>
        <div className="ms-auto shrink-0">
          <WhatsNew compact={isMobile} />
        </div>
      </header>
      {isMobile ? <MobileLayout /> : <DesktopLayout />}
    </div>
  )
}
