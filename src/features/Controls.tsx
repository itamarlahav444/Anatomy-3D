import { useState } from 'react'
import { LEVELS, MUSCLE_BY_ID, REGIONS } from '../data'
import { matchesMuscle } from '../data/aliases'
import type { Region } from '../data/types'
import { JOINT_LIMITS, type JointPose } from '../data/motions'
import { useStore, visibleMuscles } from '../store'
import { NameBlock } from './Names'
import { VoiceSettings } from './Speak'

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`min-h-9 rounded-lg border px-3 py-1 text-sm font-medium transition ${
        on ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:border-accent'
      }`}
      aria-pressed={on}
    >
      {label}
    </button>
  )
}

const LAYERS = [
  { la: 'Superficial', he: 'שטחי', eg: 'Deltoid, Pec major, Latissimus, Rectus abdominis, Quadriceps' },
  { la: 'Intermediate', he: 'ביניים', eg: 'Erector spinae, Rhomboids, Rotator cuff, Internal oblique, Soleus' },
  { la: 'Deep', he: 'עמוק', eg: 'Quadratus lumborum, Multifidus, Transversus abdominis, Iliopsoas, Diaphragm' },
] as const

/** Layer / level / joint settings, shared by the desktop panel and the mobile popover. */
function ViewSettings() {
  const s = useStore()
  const [jointsOpen, setJointsOpen] = useState(false)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        <Toggle on={s.showSkeleton} onChange={(v) => s.set({ showSkeleton: v })} label="🦴 שלד" />
        <Toggle on={s.showMuscles} onChange={(v) => s.set({ showMuscles: v })} label="💪 שרירים" />
        {s.mode === 'explore' && <Toggle on={s.ghost} onChange={(v) => s.set({ ghost: v })} label="👻 מצב רנטגן" />}
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-bold">שכבות שרירים</span>
          <span className="flex gap-1">
            <button className="rounded px-1.5 text-accent" onClick={() => s.set({ layers: [true, true, true] })}>
              הכל
            </button>
            <button className="rounded px-1.5 text-accent" onClick={() => s.set({ layers: [false, false, true] })}>
              רק עמוק
            </button>
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-2 p-1">
          {LAYERS.map((l, i) => {
            const on = s.layers[i]
            return (
              <button
                key={l.la}
                aria-pressed={on}
                onClick={() => {
                  const next = [...s.layers] as [boolean, boolean, boolean]
                  next[i] = !on
                  s.set({ layers: next })
                }}
                className={`flex min-h-11 flex-col items-center justify-center rounded-md px-1 leading-tight ${on ? 'bg-surface text-accent shadow' : 'text-muted line-through opacity-70'}`}
              >
                <span dir="ltr" className="text-xs font-bold italic">
                  {l.la}
                </span>
                <span className="text-[11px]">{l.he}</span>
              </button>
            )
          })}
        </div>
        <p dir="ltr" className="mt-1 text-right text-[11px] leading-snug text-muted">
          {LAYERS.filter((_, i) => s.layers[i])
            .map((l) => l.eg)
            .join(' · ') || 'No muscle layers shown'}
        </p>
      </div>
      <div>
        <span className="mb-1.5 block text-xs font-bold">רמת לימוד</span>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-2 p-1">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              onClick={() => s.set({ level: l.id })}
              title={l.desc}
              className={`min-h-9 rounded-md px-1 text-xs font-medium ${s.level === l.id ? 'bg-surface text-accent shadow' : 'text-muted'}`}
            >
              {l.he}
            </button>
          ))}
        </div>
        <p className="mt-1 text-[11px] text-muted">{LEVELS.find((l) => l.id === s.level)?.desc}</p>
      </div>
      <VoiceSettings />
      <div>
        <button onClick={() => setJointsOpen(!jointsOpen)} className="min-h-9 text-xs font-bold text-accent">
          {jointsOpen ? '▾' : '◂'} הנעת מפרקים ידנית
        </button>
        {jointsOpen && (
          <div className="mt-1 space-y-2">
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
                  className="h-7 w-full accent-[var(--accent)]"
                />
              </label>
            ))}
            <button onClick={s.resetPose} className="min-h-9 text-xs text-muted underline">
              חזרה למנח אנטומי
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Desktop: a floating settings card over the canvas. */
export function ViewerControls() {
  const [open, setOpen] = useState(true)
  const resetCamera = useStore((s) => s.resetCamera)
  return (
    <div className="pointer-events-auto w-[320px] rounded-xl border border-line bg-surface/90 p-3 text-sm shadow-lg backdrop-blur">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-muted">שכבות ותצוגה</span>
        <span className="flex gap-1">
          <button
            onClick={resetCamera}
            className="rounded px-1.5 text-xs text-muted hover:bg-surface-2"
            title="איפוס מבט"
          >
            ⟲ מבט
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="rounded px-1.5 text-muted hover:bg-surface-2"
            aria-label="מזעור"
          >
            {open ? '▴' : '▾'}
          </button>
        </span>
      </div>
      {open && (
        <div className="mt-2.5">
          <ViewSettings />
        </div>
      )}
    </div>
  )
}

function Fab({ on, onClick, label, children }: { on?: boolean; onClick: () => void; label: string; children: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      className={`grid h-12 w-12 place-items-center rounded-full border text-xl shadow-lg backdrop-blur transition active:scale-95 ${
        on ? 'border-accent bg-accent text-white' : 'border-line bg-surface/90'
      }`}
    >
      {children}
    </button>
  )
}

/** Mobile: a column of large round buttons; the settings icon opens a popover. */
export function MobileFabs() {
  const s = useStore()
  const [open, setOpen] = useState(false)
  return (
    <div className="pointer-events-auto flex flex-col items-end gap-2">
      {open && <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} aria-hidden />}
      <div className="relative z-40">
        <Fab on={open} onClick={() => setOpen(!open)} label={open ? 'סגירה' : 'שכבות ותצוגה'}>
          {open ? '✕' : '☰'}
        </Fab>
      </div>
      {open && (
        <div className="absolute end-14 top-0 z-40 max-h-[60dvh] w-[min(80vw,300px)] overflow-y-auto rounded-2xl border border-line bg-surface/95 p-3 text-sm shadow-2xl backdrop-blur">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-muted">שכבות ותצוגה</span>
            <button
              onClick={() => setOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full bg-surface-2 text-base text-muted"
              aria-label="סגירה"
            >
              ✕
            </button>
          </div>
          <ViewSettings />
        </div>
      )}
      <Fab on={s.showSkeleton} onClick={() => s.set({ showSkeleton: !s.showSkeleton })} label="שלד">
        🦴
      </Fab>
      {s.mode === 'explore' && (
        <Fab on={s.ghost} onClick={() => s.set({ ghost: !s.ghost })} label="מצב רנטגן">
          👻
        </Fab>
      )}
      <Fab onClick={s.resetCamera} label="איפוס מבט">
        ⟲
      </Fab>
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
      <span dir="ltr" className="font-bold italic">
        {m.la}
      </span>{' '}
      · {m.he}
    </div>
  )
}

export function MuscleList() {
  const level = useStore((s) => s.level)
  const layers = useStore((s) => s.layers)
  const showMuscles = useStore((s) => s.showMuscles)
  const select = useStore((s) => s.select)
  const [q, setQ] = useState('')
  const [region, setRegion] = useState<Region | 'all'>('all')
  const visible = new Set(visibleMuscles({ layers, showMuscles }).map((m) => m.id))
  const query = q.trim()
  // a search looks through every muscle, whatever the level filter is set to
  const list = [...MUSCLE_BY_ID.values()].filter(
    (m) => (query ? matchesMuscle(m, query) : m.level <= level) && (region === 'all' || m.region === region),
  )
  const chip = (active: boolean) =>
    `min-h-9 shrink-0 rounded-full border px-3 text-xs font-medium ${active ? 'border-accent bg-accent text-white' : 'border-line text-muted'}`
  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-lg font-extrabold">
          <span dir="ltr">Musculi</span> <span className="text-sm font-medium text-muted">· Muscles · שרירים</span>
        </h2>
        <p className="text-sm text-muted">
          <span className="md:hidden">הקישו על שריר במודל או ברשימה. אצבע אחת לסיבוב, שתיים לזום והזזה.</span>
          <span className="hidden md:inline">
            לחצו על שריר במודל או ברשימה. גררו לסיבוב, גלגלת לזום, קליק ימני להזזה.
          </span>
        </p>
      </div>
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <button className={chip(region === 'all')} onClick={() => setRegion('all')}>
          הכל
        </button>
        {REGIONS.map((r) => (
          <button key={r.id} className={chip(region === r.id)} onClick={() => setRegion(r.id)} title={r.name.la}>
            {r.name.he}
          </button>
        ))}
      </div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search · חיפוש (Latin / English / עברית / QL, VMO…)"
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-base md:text-sm"
      />
      {REGIONS.map((r) => {
        const items = list.filter((m) => m.region === r.id)
        if (!items.length) return null
        return (
          <section key={r.id}>
            <h3 className="sticky top-0 z-10 bg-surface/95 py-1 text-xs font-bold text-accent backdrop-blur">
              <span dir="ltr">{r.name.la}</span> <span className="font-normal text-muted">· {r.name.he}</span>
            </h3>
            <ul className="divide-y divide-line">
              {items.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => select({ kind: 'muscle', id: m.id })}
                    className={`flex min-h-12 w-full items-center justify-between gap-2 px-1 py-2 text-start hover:bg-surface-2 ${visible.has(m.id) ? '' : 'opacity-45'}`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: m.color }} />
                      <NameBlock item={m} size="md" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {list.length === 0 && (
        <p className="text-sm text-muted">{query ? 'לא נמצא שריר בשם או בכינוי הזה.' : 'לא נמצאו שרירים ברמה הזו.'}</p>
      )}
    </div>
  )
}
