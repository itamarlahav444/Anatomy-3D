import { useState } from 'react'
import { LEVELS, MUSCLE_BY_ID } from '../data'
import { JOINT_LIMITS, type JointPose } from '../data/motions'
import { useStore, visibleMuscles } from '../store'

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
        on ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:border-accent'
      }`}
      aria-pressed={on}
    >
      {label}
    </button>
  )
}

const PEEL_LABELS = ['כל השכבות', 'ללא שטחיים', 'עמוקים בלבד']

/** Floating layer / level / joint controls over the 3D canvas. */
export function ViewerControls() {
  const s = useStore()
  const [jointsOpen, setJointsOpen] = useState(false)
  const [open, setOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 768)
  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="pointer-events-auto rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-sm font-bold shadow-lg backdrop-blur"
      >
        ⚙ שכבות ותצוגה
      </button>
    )
  return (
    <div className="pointer-events-auto w-[min(100%,330px)] space-y-2.5 rounded-xl border border-line bg-surface/90 p-3 text-sm shadow-lg backdrop-blur">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-muted">שכבות ותצוגה</span>
        <button onClick={() => setOpen(false)} className="text-muted" aria-label="מזעור">
          ▴
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Toggle on={s.showSkeleton} onChange={(v) => s.set({ showSkeleton: v })} label="🦴 שלד" />
        <Toggle on={s.showMuscles} onChange={(v) => s.set({ showMuscles: v })} label="💪 שרירים" />
        {s.mode === 'explore' && <Toggle on={s.ghost} onChange={(v) => s.set({ ghost: v })} label="👻 מצב רנטגן" />}
      </div>
      <label className="block">
        <div className="mb-1 flex justify-between text-xs">
          <span className="font-bold">קילוף שכבות</span>
          <span className="text-muted">{PEEL_LABELS[s.peel]}</span>
        </div>
        <input
          type="range"
          min={0}
          max={2}
          step={1}
          value={s.peel}
          onChange={(e) => s.set({ peel: Number(e.target.value) as 0 | 1 | 2 })}
          className="w-full accent-[var(--accent)]"
        />
      </label>
      <label className="block text-xs">
        <span className="mb-1 block font-bold">רמת לימוד</span>
        <select
          value={s.level}
          onChange={(e) => s.set({ level: Number(e.target.value) as 1 | 2 | 3 })}
          className="w-full rounded-md border border-line bg-surface px-2 py-1"
        >
          {LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.he} {l.id < 3 ? '' : '(הכול)'}
            </option>
          ))}
        </select>
      </label>
      <div>
        <button onClick={() => setJointsOpen(!jointsOpen)} className="text-xs font-bold text-accent">
          {jointsOpen ? '▾' : '◂'} הנעת מפרקים ידנית
        </button>
        {jointsOpen && (
          <div className="mt-2 space-y-1.5">
            {(Object.keys(JOINT_LIMITS) as (keyof JointPose)[]).map((k) => (
              <label key={k} className="block text-xs">
                <div className="flex justify-between">
                  <span>{JOINT_LIMITS[k].he}</span>
                  <span className="font-mono">{Math.round(s.pose[k])}°</span>
                </div>
                <input
                  type="range"
                  dir="ltr"
                  min={JOINT_LIMITS[k].min}
                  max={JOINT_LIMITS[k].max}
                  value={s.pose[k]}
                  onChange={(e) => s.setPose({ [k]: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </label>
            ))}
            <button onClick={s.resetPose} className="text-xs text-muted underline">
              חזרה למנח אנטומי
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function HoverLabel() {
  const hovered = useStore((s) => s.hovered)
  const mode = useStore((s) => s.mode)
  if (!hovered || mode === 'find' || hovered.startsWith('bone:')) return null
  const m = MUSCLE_BY_ID.get(hovered)
  if (!m) return null
  return (
    <div className="pointer-events-none rounded-lg bg-black/75 px-3 py-1.5 text-sm text-white shadow">
      {m.he} · <span dir="ltr">{m.la}</span>
    </div>
  )
}

export function MuscleList() {
  const level = useStore((s) => s.level)
  const peel = useStore((s) => s.peel)
  const showMuscles = useStore((s) => s.showMuscles)
  const select = useStore((s) => s.select)
  const [q, setQ] = useState('')
  const visible = new Set(visibleMuscles({ level, peel, showMuscles }).map((m) => m.id))
  const all = [...MUSCLE_BY_ID.values()].filter((m) => m.level <= level)
  const query = q.trim().toLowerCase()
  const list = all.filter((m) => !query || m.he.includes(query) || m.la.toLowerCase().includes(query))
  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-lg font-extrabold">גפה תחתונה</h2>
        <p className="text-sm text-muted">לחצו על שריר במודל או ברשימה. גררו לסיבוב, גלגלת לזום, קליק ימני להזזה.</p>
      </div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="חיפוש שריר (עברית / Latin)…"
        className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm"
      />
      <ul className="divide-y divide-line">
        {list.map((m) => (
          <li key={m.id}>
            <button
              onClick={() => select({ kind: 'muscle', id: m.id })}
              className={`flex w-full items-center justify-between gap-2 px-1 py-2 text-start hover:bg-surface-2 ${visible.has(m.id) ? '' : 'opacity-45'}`}
            >
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: m.color }} />
                <span className="text-sm font-medium">{m.he}</span>
              </span>
              <span dir="ltr" className="text-xs text-muted">
                {m.la}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
