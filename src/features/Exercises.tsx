import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { MUSCLE_BY_ID } from '../data'
import { compact, matchesMuscle } from '../data/aliases'
import { EX_CATEGORIES, EXERCISE_BY_ID, EXERCISES, type ExCategory, type Exercise } from '../data/exercises'
import { useStore } from '../store'
import { live } from '../viewer/pose'
import { Iso } from './Lessons'

/** Name, Hebrew name or nickname match first; then exercises whose prime movers match the query (e.g. "glute"). */
function searchExercises(raw: string): Exercise[] {
  const q = compact(raw)
  if (!q) return EXERCISES
  const byName = EXERCISES.filter((e) =>
    [e.en, e.he, e.id, ...e.aliases].some((n) => {
      const c = compact(n)
      return q.length <= 2 ? c.startsWith(q) : c.includes(q)
    }),
  )
  if (q.length < 3) return byName
  const muscles = [...MUSCLE_BY_ID.values()].filter((m) => matchesMuscle(m, raw)).map((m) => m.id)
  const byMuscle = EXERCISES.filter((e) => !byName.includes(e) && e.primary.some((id) => muscles.includes(id)))
  return [...byName, ...byMuscle]
}

const latin = (id: string) => MUSCLE_BY_ID.get(id)?.la.replace(/^Musculus |^Musculi /, 'M. ') ?? id

function ExerciseList() {
  const open = useStore((s) => s.openExercise)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<ExCategory | 'all'>('all')
  const query = q.trim()
  const list = searchExercises(query).filter((e) => query || cat === 'all' || e.category === cat)
  const chip = (active: boolean) =>
    `min-h-9 shrink-0 rounded-full border px-3 text-xs font-medium ${active ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:text-fg'}`
  return (
    <div className="space-y-3">
      <div>
        <h2 className="flex items-baseline gap-2">
          <span dir="ltr" lang="en" className="font-latin text-[26px] italic leading-none">
            Exercises
          </span>{' '}
          <span className="text-sm text-muted">תרגילים</span>
        </h2>
        <p className="text-sm text-muted">
          כתבו שם של תרגיל או מתיחה, או בחרו מהרשימה. במתיחות רואים על המודל את השרירים שמתארכים.
        </p>
      </div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        type="search"
        enterKeyHint="search"
        placeholder="Squat, RDL, מתח, יונה, פרפר…"
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-base md:text-sm"
      />
      {!query && (
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          <button className={chip(cat === 'all')} onClick={() => setCat('all')}>
            הכל
          </button>
          {EX_CATEGORIES.map((c) => (
            <button key={c.id} className={chip(cat === c.id)} onClick={() => setCat(c.id)}>
              {c.he}
            </button>
          ))}
        </div>
      )}
      <ul className="divide-y divide-line">
        {list.map((e) => (
          <li key={e.id}>
            <button
              onClick={() => open(e.id)}
              className="flex min-h-14 w-full items-center gap-3 px-1 py-2 text-start hover:bg-surface-2"
            >
              <span className="min-w-0 flex-1">
                <span dir="ltr" className="block text-right text-[15px] font-extrabold leading-snug">
                  {e.en}
                </span>
                <span className="block text-xs font-medium">{e.he}</span>
                <span dir="ltr" className="block truncate text-right text-[11px] font-latin italic text-muted">
                  {e.primary.slice(0, 3).map(latin).join(' · ')}
                </span>
              </span>
              <span className="text-muted" aria-hidden>
                ‹
              </span>
            </button>
          </li>
        ))}
      </ul>
      {list.length === 0 && (
        <p className="text-sm text-muted">
          לא נמצא תרגיל כזה. נסו שם אחר (למשל <bdi dir="ltr">bench</bdi>, סקוואט) או שם של שריר.
        </p>
      )}
    </div>
  )
}

const PHASE: Record<string, { he: string; en: string; cls: string }> = {
  concentric: { he: 'קונצנטרי: השריר מתקצר', en: 'Concentric', cls: 'bg-orange-500 text-white' },
  eccentric: { he: 'אקסצנטרי: השריר מתארך בשליטה', en: 'Eccentric', cls: 'bg-sky-600 text-white' },
  hold: { he: 'החזקה', en: 'Isometric', cls: 'bg-surface-2 text-fg' },
  rest: { he: 'מנוחה', en: 'Rest', cls: 'bg-surface-2 text-muted' },
  stretch: { he: 'נכנסים למתיחה: השרירים המסומנים מתארכים', en: 'Stretch', cls: 'bg-violet-600 text-white' },
  release: { he: 'שחרור: חוזרים לאט', en: 'Release', cls: 'bg-surface-2 text-fg' },
}
const STRETCH_HOLD = { he: 'מחזיקים את המתיחה', en: 'Hold', cls: 'bg-violet-500/20 text-fg' }

function PhaseBadge({ stretch = false }: { stretch?: boolean }) {
  const [phase, setPhase] = useState('')
  useEffect(() => {
    const t = setInterval(() => setPhase(live.phase), 100)
    return () => clearInterval(t)
  }, [])
  const p = stretch && phase === 'hold' ? STRETCH_HOLD : (PHASE[phase] ?? PHASE.rest)
  return (
    <div
      className={`flex min-h-9 items-center justify-between gap-2 rounded-lg px-3 text-sm font-bold transition-colors ${p.cls}`}
    >
      <span>{p.he}</span>
      <span dir="ltr" className="text-xs font-medium opacity-80">
        {p.en}
      </span>
    </div>
  )
}

function MuscleChips({ ids, tone }: { ids: string[]; tone: 'primary' | 'secondary' }) {
  const setMode = useStore((s) => s.setMode)
  const select = useStore((s) => s.select)
  const cls = tone === 'primary' ? 'border-[#ffb020] bg-[#ffb020]/15' : 'border-[#e6c34f] bg-[#f2d36b]/15'
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => {
        const m = MUSCLE_BY_ID.get(id)
        if (!m) return null
        return (
          <button
            key={id}
            onClick={() => {
              setMode('explore')
              select({ kind: 'muscle', id })
            }}
            className={`rounded-lg border px-2.5 py-1 text-start ${cls}`}
            title="פתיחת כרטיס השריר"
          >
            <span dir="ltr" className="block text-right text-[13px] font-bold font-latin italic leading-tight">
              {latin(id)}
            </span>
            <span className="block text-[11px] text-muted">{m.he}</span>
          </button>
        )
      })}
    </div>
  )
}

function ExercisePlayer({ ex }: { ex: Exercise }) {
  const open = useStore((s) => s.openExercise)
  const paused = useStore((s) => s.exercise?.pausedAt != null)
  const toggle = useStore((s) => s.toggleExercisePause)
  const resetCamera = useStore((s) => s.resetCamera)
  const [footer] = useState(() => document.getElementById('sheet-footer'))

  const controls = (
    <div className="flex gap-2 p-2 md:px-0">
      <button onClick={() => open(null)} className="min-h-11 rounded-xl border border-line px-3 text-sm font-medium">
        › כל התרגילים
      </button>
      <button onClick={toggle} className="min-h-11 flex-1 rounded-xl bg-accent px-3 text-sm font-bold text-surface">
        {paused ? '▶ המשך' : '⏸ עצירה'}
      </button>
      <button onClick={resetCamera} className="min-h-11 rounded-xl border border-line px-3 text-sm" title="מבט מלא">
        ⤢
      </button>
    </div>
  )

  return (
    <div className="space-y-4">
      <div>
        <h2 dir="ltr" className="text-right text-[26px] font-bold leading-tight tracking-tight">
          {ex.en}
        </h2>
        <div className="text-base font-medium">{ex.he}</div>
      </div>
      <PhaseBadge stretch={ex.stretch} />

      <section>
        <h3 className="mb-1.5 text-xs font-bold">
          <span className="me-1 inline-block h-2.5 w-2.5 rounded-full bg-[#ffb020] align-middle" />{' '}
          {ex.stretch ? 'השרירים שנמתחים' : 'שרירים עיקריים'}{' '}
          <span dir="ltr" className="font-normal text-muted">
            · {ex.stretch ? 'Stretched muscles' : 'Prime movers'}
          </span>
        </h3>
        <MuscleChips ids={ex.primary} tone="primary" />
      </section>
      {ex.secondary.length > 0 && (
        <section>
          <h3 className="mb-1.5 text-xs font-bold">
            <span className="me-1 inline-block h-2.5 w-2.5 rounded-full bg-[#f2d36b] align-middle" />{' '}
            {ex.stretch ? 'נמתחים פחות' : 'מסייעים ומייצבים'}{' '}
            <span dir="ltr" className="font-normal text-muted">
              · {ex.stretch ? 'Also stretched' : 'Synergists & stabilizers'}
            </span>
          </h3>
          <MuscleChips ids={ex.secondary} tone="secondary" />
        </section>
      )}

      <section>
        <h3 className="mb-1.5 text-xs font-bold">
          {ex.stretch ? 'מנח המפרקים שמאריך את השרירים' : 'תנועות במפרקים בשלב הקונצנטרי'}{' '}
          <span dir="ltr" className="font-normal text-muted">
            · {ex.stretch ? 'Stretch position' : 'Joint actions'}
          </span>
        </h3>
        <div className="space-y-1.5">
          {ex.actions.map((a) => (
            <div key={a.en} className="rounded-lg border border-line px-3 py-1.5">
              <div dir="ltr" className="text-right text-[15px] font-extrabold leading-tight">
                {a.en}
              </div>
              <div className="text-xs text-muted">{a.he}</div>
              <div dir="ltr" className="mt-0.5 text-right text-xs font-latin italic">
                {a.muscles.map(latin).join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-1.5 text-xs font-bold">דגשים</h3>
        <ul className="list-disc space-y-1 ps-5 text-sm leading-relaxed">
          {ex.cues.map((c) => (
            <li key={c}>
              <Iso text={c} />
            </li>
          ))}
        </ul>
      </section>
      <p className="text-xs text-muted">הקישו על שריר כדי לפתוח את הכרטיס שלו.</p>

      {footer ? createPortal(controls, footer) : <div className="border-t border-line pt-2">{controls}</div>}
    </div>
  )
}

export function Exercises() {
  const id = useStore((s) => s.exercise?.id)
  const ex = id ? EXERCISE_BY_ID.get(id) : undefined
  return ex ? <ExercisePlayer key={ex.id} ex={ex} /> : <ExerciseList />
}
