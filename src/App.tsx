import { lazy, Suspense } from 'react'
import { REGIONS } from './data'
import { ViewerControls, HoverLabel, MuscleList } from './features/Controls'
import { DetailPanel } from './features/DetailPanel'
import { FindQuiz } from './features/FindQuiz'
import { WhatsNew } from './features/WhatsNew'
import { useStore, type Mode } from './store'

const Scene = lazy(() => import('./viewer/Scene'))

const MODES: { id: Mode; he: string }[] = [
  { id: 'explore', he: '🔍 חקירה' },
  { id: 'find', he: '🎯 מצא את השריר' },
]

export default function App() {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const selected = useStore((s) => s.selected)

  return (
    <div className="flex h-dvh flex-col bg-bg text-fg">
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>
            🦵
          </span>
          <div>
            <h1 className="text-base font-extrabold leading-tight">אנטומיה בתלת-ממד</h1>
            <p className="text-[11px] text-muted">מערכת השלד והשרירים · פיזיותרפיה ומדריכי חדר כושר</p>
          </div>
        </div>
        <nav className="flex gap-1 rounded-lg bg-surface-2 p-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`rounded-md px-3 py-1 text-sm font-medium transition ${
                mode === m.id ? 'bg-surface text-accent shadow' : 'text-muted hover:text-fg'
              }`}
            >
              {m.he}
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
        <div className="ms-auto">
          <WhatsNew />
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="order-2 max-h-[45dvh] overflow-y-auto border-line bg-surface p-4 md:order-1 md:max-h-none md:w-[380px] md:shrink-0 md:border-e">
          {mode === 'find' ? <FindQuiz /> : selected ? <DetailPanel /> : <MuscleList />}
        </aside>
        <section className="relative order-1 min-h-[55dvh] flex-1 md:order-2 md:min-h-0">
          <Suspense fallback={<div className="grid h-full place-items-center text-muted">טוען מודל תלת-ממדי…</div>}>
            <Scene />
          </Suspense>
          <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-end">
            <ViewerControls />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <HoverLabel />
          </div>
        </section>
      </main>
    </div>
  )
}
