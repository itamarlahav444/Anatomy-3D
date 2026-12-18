import { useState, type ReactNode } from 'react'
import { MUSCLE_BY_ID, REGIONS } from '../data'
import { STUDY_LEVELS as LEVELS, studyLevel } from '../data/studyLevels'
import { matchesMuscle } from '../data/aliases'
import type { Region } from '../data/types'
import { JOINT_LIMITS, type JointPose } from '../data/motions'
import { useStore, visibleMuscles } from '../store'
import { NameBlock } from './Names'
import { VoiceSettings } from './Speak'
import { BoneIcon, CloseIcon, LayersIcon, ResetIcon, XrayIcon } from './Icons'

const LAYERS = [
  { la: 'Superficial', he: 'שטחי', eg: 'דלתואיד, חזה, ארבע־ראשי' },
  { la: 'Intermediate', he: 'ביניים', eg: 'זוקפי הגב, רומבואידים, סולאוס' },
  { la: 'Deep', he: 'עמוק', eg: 'מרובע המותני, פסואס, סרעפת' },
] as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-3 first:border-t-0 first:pt-0">
      <h3 className="mb-2 text-[13px] font-bold">{title}</h3>
      {children}
    </section>
  )
}

/** Layer / level / joint settings, shared by the desktop panel and the mobile popover. */
function ViewSettings() {
  const s = useStore()
  const [jointsOpen, setJointsOpen] = useState(false)
  const seg = (on: boolean) =>
    `flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg border px-1 text-center leading-tight transition ${
      on ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'
    }`
  const shown = [
    { on: s.showSkeleton, label: 'שלד', set: (v: boolean) => s.set({ showSkeleton: v }) },
    { on: s.showMuscles, label: 'שרירים', set: (v: boolean) => s.set({ showMuscles: v }) },
    ...(s.mode === 'explore' ? [{ on: s.ghost, label: 'שקוף', set: (v: boolean) => s.set({ ghost: v }) }] : []),
  ]
  return (
    <div className="space-y-3">
      <Section title="מה רואים על המודל">
        <div className={`grid gap-1.5 ${shown.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {shown.map((t) => (
            <button key={t.label} aria-pressed={t.on} onClick={() => t.set(!t.on)} className={seg(t.on)}>
              <span className="text-sm font-medium">{t.label}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="שכבות שרירים">
        <div className="space-y-1.5">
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
                className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg border px-2.5 text-start transition ${
                  on ? 'border-accent bg-accent/10' : 'border-line opacity-60'
                }`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded border text-[11px] text-surface ${
                    on ? 'border-accent bg-accent' : 'border-line'
                  }`}
                  aria-hidden
                >
                  {on ? '✓' : ''}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-sm font-bold">{l.he}</span>{' '}
                  <span dir="ltr" className="text-xs font-latin italic text-muted">
                    {l.la}
                  </span>
                  <span className="block truncate text-[11px] text-muted">למשל {l.eg}</span>
                </span>
              </button>
            )
          })}
        </div>
        {!s.layers.every(Boolean) && (
          <button
            onClick={() => s.set({ layers: [true, true, true] })}
            className="mt-1.5 min-h-9 text-xs font-medium text-accent"
          >
            הצגת כל השכבות
          </button>
        )}
      </Section>

      <Section title="רמת לימוד">
        <div className="space-y-1.5">
          {LEVELS.map((l) => {
            const on = s.level === l.id
            const [num, name] = l.he.split(' · ')
            return (
              <button
                key={l.id}
                aria-pressed={on}
                onClick={() => s.set({ level: l.id })}
                className={`flex min-h-11 w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-start transition ${
                  on ? 'border-accent bg-accent/10' : 'border-line'
                }`}
              >
                <span
                  className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${on ? 'border-accent bg-accent shadow-[inset_0_0_0_2px_var(--surface)]' : 'border-line'}`}
                  aria-hidden
                />
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-bold ${on ? 'text-accent' : ''}`}>
                    {num} · {name}
                  </span>
                  <span className="block text-[11px] leading-snug text-muted">{l.desc}</span>
                </span>
              </button>
            )
          })}
        </div>
      </Section>
      <section className="border-t border-line pt-3">
        <VoiceSettings />
      </section>

      <section className="border-t border-line pt-2">
        <button
          onClick={() => setJointsOpen(!jointsOpen)}
          className="flex min-h-11 w-full items-center justify-between text-[13px] font-bold"
          aria-expanded={jointsOpen}
        >
          הנעת מפרקים ידנית <span className="text-muted">{jointsOpen ? '▾' : '◂'}</span>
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
      </section>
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
            איפוס מבט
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

function Fab({
  on,
  onClick,
  label,
  children,
}: {
  on?: boolean
  onClick: () => void
  label: string
  children: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      className={`grid h-11 w-11 place-items-center rounded-full border shadow-[0_1px_2px_rgba(16,32,43,0.08),0_4px_14px_rgba(16,32,43,0.08)] backdrop-blur transition active:scale-95 ${
        on ? 'border-accent bg-accent text-surface' : 'border-line bg-surface/85 text-fg'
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
          {open ? <CloseIcon /> : <LayersIcon />}
        </Fab>
      </div>
      {open && (
        <div className="absolute end-14 top-0 z-40 max-h-[min(70dvh,560px)] w-[min(82vw,320px)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-3 text-sm shadow-2xl backdrop-blur">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-muted">שכבות ותצוגה</span>
            <button
              onClick={() => setOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full bg-surface-2 text-muted"
              aria-label="סגירה"
            >
              <CloseIcon />
            </button>
          </div>
          <ViewSettings />
        </div>
      )}
      <Fab on={s.showSkeleton} onClick={() => s.set({ showSkeleton: !s.showSkeleton })} label="שלד">
        <BoneIcon />
      </Fab>
      {s.mode === 'explore' && (
        <Fab on={s.ghost} onClick={() => s.set({ ghost: !s.ghost })} label="מצב שקוף">
          <XrayIcon />
        </Fab>
      )}
      <Fab onClick={s.resetCamera} label="איפוס מבט">
        <ResetIcon />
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
    <div className="pointer-events-none rounded-full bg-[#10202b]/85 px-4 py-1.5 text-sm text-white shadow backdrop-blur">
      <span dir="ltr" lang="la" className="text-base italic">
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
    (m) => (query ? matchesMuscle(m, query) : studyLevel(m) <= level) && (region === 'all' || m.region === region),
  )
  const chip = (active: boolean) =>
    `min-h-9 shrink-0 rounded-full border px-3 text-xs font-medium ${active ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:text-fg'}`
  return (
    <div className="space-y-3">
      <div>
        <h2 className="flex items-baseline gap-2">
          <span dir="ltr" lang="la" className="text-[26px] italic leading-none">
            Musculi
          </span>{' '}
          <span className="text-sm text-muted">Muscles · שרירים</span>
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
        className="w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-base placeholder:text-muted/80 focus:border-accent focus:bg-surface md:text-sm"
      />
      {REGIONS.map((r) => {
        const items = list.filter((m) => m.region === r.id)
        if (!items.length) return null
        return (
          <section key={r.id}>
            <h3 className="sticky top-0 z-10 flex items-baseline gap-2 bg-surface/95 pb-1 pt-3 backdrop-blur">
              <span dir="ltr" lang="la" className="text-[17px] italic">
                {r.name.la}
              </span>
              <span className="text-xs text-muted">{r.name.he}</span>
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
