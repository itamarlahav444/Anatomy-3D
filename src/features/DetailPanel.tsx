import { useEffect, useState, type ReactNode } from 'react'
import { BONE_BY_ID, DEPTH_LABEL, GROUPS, MOTIONS, MUSCLE_BY_ID, MUSCLES } from '../data'
import type { Muscle, Term } from '../data/types'
import { useStore } from '../store'
import { live } from '../viewer/pose'

function Section({ title, en, children }: { title: string; en: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-3">
      <h3 className="mb-1.5 flex items-baseline gap-2 text-sm font-bold text-accent">
        {title}
        <span dir="ltr" className="text-xs font-normal text-muted">
          {en}
        </span>
      </h3>
      {children}
    </section>
  )
}

function TermList({ items }: { items: Term[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((x, i) => (
        <li key={i} className="text-sm leading-snug">
          <div>{x.he}</div>
          <div dir="ltr" className="text-left text-xs text-muted">
            {x.la}
          </div>
        </li>
      ))}
    </ul>
  )
}

function MuscleChips({ ids, tone }: { ids: string[]; tone: 'syn' | 'ant' }) {
  const select = useStore((s) => s.select)
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => {
        const m = MUSCLE_BY_ID.get(id)
        const cls =
          tone === 'syn'
            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
            : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30'
        return m ? (
          <button
            key={id}
            onClick={() => select({ kind: 'muscle', id })}
            className={`min-h-8 rounded-full border px-3 py-1 text-xs hover:brightness-110 ${cls}`}
            title={m.la}
          >
            {m.he}
          </button>
        ) : (
          <span key={id} dir="ltr" className={`rounded-full border px-2.5 py-0.5 text-xs opacity-80 ${cls}`}>
            {id}
          </span>
        )
      })}
    </div>
  )
}

function LiveLength() {
  const [v, setV] = useState({ ratio: 1, phase: '' })
  useEffect(() => {
    const t = setInterval(() => setV({ ratio: live.lengthRatio, phase: live.phase }), 100)
    return () => clearInterval(t)
  }, [])
  const pct = Math.round(v.ratio * 100)
  const phaseHe: Record<string, string> = {
    concentric: 'קונצנטרי – השריר מתקצר',
    hold: 'איזומטרי – החזקה',
    eccentric: 'אקסצנטרי – השריר מתארך תחת עומס',
    rest: 'מנוחה',
  }
  const bar = Math.max(0, Math.min(100, (v.ratio - 0.6) / 0.8 * 100))
  return (
    <div className="rounded-lg bg-surface-2 p-2.5 text-xs">
      <div className="mb-1 flex justify-between">
        <span>אורך השריר ביחס למנח האנטומי</span>
        <span className="font-mono font-bold">{pct}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full transition-[width] ${v.ratio < 0.98 ? 'bg-emerald-500' : v.ratio > 1.02 ? 'bg-sky-500' : 'bg-muted'}`}
          style={{ width: `${bar}%` }}
        />
      </div>
      {v.phase && <div className="mt-1.5 text-muted">{phaseHe[v.phase]}</div>}
    </div>
  )
}

function MuscleCard({ m }: { m: Muscle }) {
  const demo = useStore((s) => s.demo)
  const playDemo = useStore((s) => s.playDemo)
  const stopDemo = useStore((s) => s.stopDemo)
  return (
    <div className="space-y-3">
      <header>
        <div className="flex flex-wrap items-center gap-1.5 pe-12 text-[11px]">
          <span className="rounded bg-surface-2 px-1.5 py-0.5">{GROUPS[m.group].he}</span>
          {m.family && <span className="rounded bg-accent/15 px-1.5 py-0.5 text-accent">{m.family.he}</span>}
          <span className="rounded bg-surface-2 px-1.5 py-0.5">{DEPTH_LABEL[m.depth]}</span>
          <span className="rounded bg-surface-2 px-1.5 py-0.5">רמה {m.level}</span>
        </div>
        <h2 className="mt-2 pe-12 text-2xl font-extrabold leading-tight">{m.he}</h2>
        <div dir="ltr" className="text-left text-base italic text-muted">
          {m.la}
        </div>
      </header>

      <div className="space-y-2">
        <div className="text-xs font-bold text-muted">הדגמת תנועה בתלת-ממד</div>
        <div className="flex flex-wrap gap-1.5">
          {m.motions.map((id) => {
            const active = demo?.motion === id
            return (
              <button
                key={id}
                onClick={() => (active ? stopDemo() : playDemo(id))}
                className={`min-h-10 rounded-lg border px-3 py-1 text-sm font-medium transition ${
                  active ? 'border-accent bg-accent text-white' : 'border-line hover:border-accent'
                }`}
              >
                {active ? '■ ' : '▶ '}
                {MOTIONS[id].he}
                <span dir="ltr" className="ms-1 opacity-70">
                  ({MOTIONS[id].la})
                </span>
              </button>
            )
          })}
        </div>
        <LiveLength />
      </div>

      <Section title="תחילה" en="Origin">
        <TermList items={m.origin} />
      </Section>
      <Section title="אחיזה" en="Insertion">
        <TermList items={m.insertion} />
      </Section>
      <Section title="עצבוב" en="Innervation">
        <ul className="space-y-1.5">
          {m.innervation.map((n, i) => (
            <li key={i} className="text-sm">
              <div>
                {n.nerve.he} <span className="font-mono text-xs text-accent">{n.roots}</span>
                {n.note && <span className="text-xs text-muted"> · {n.note}</span>}
              </div>
              <div dir="ltr" className="text-left text-xs text-muted">
                {n.nerve.la} ({n.roots})
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="פעולות" en="Actions">
        <ul className="list-disc space-y-1 ps-5 text-sm marker:text-accent">
          {m.actions.primary.map((a) => (
            <li key={a} className="font-medium">
              {a}
            </li>
          ))}
          {m.actions.secondary.map((a) => (
            <li key={a} className="text-muted">
              {a}
            </li>
          ))}
        </ul>
      </Section>
      <Section title="סינרגיסטים" en="Synergists">
        <MuscleChips ids={m.synergists} tone="syn" />
      </Section>
      <Section title="אנטגוניסטים" en="Antagonists">
        <MuscleChips ids={m.antagonists} tone="ant" />
      </Section>
      <Section title="בחדר הכושר" en="Exercises">
        <ul className="list-disc space-y-1 ps-5 text-sm">
          {m.exercises.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Section>
      <Section title="רלוונטיות קלינית" en="Clinical / Physio">
        <ul className="list-disc space-y-1.5 ps-5 text-sm">
          {m.clinical.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Section>
      {m.tip && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-sm">
          <span className="font-bold">💡 טיפ: </span>
          {m.tip}
        </div>
      )}
    </div>
  )
}

const BONE_KEYWORDS: Record<string, string[]> = {
  hip_bone: ['iliac', 'ilium', 'ischi', 'pubi', 'acetabul', 'asis'],
  sacrum: ['sacrum', 'coccyx'],
  lumbar: ['t12', 'lumbar'],
  femur: ['femur', 'femoral', 'trochanter', 'linea aspera', 'gluteal tuberosity', 'supracondylar', 'spiral line', 'popliteal surface'],
  patella: ['patella'],
  tibia: ['tibia'],
  fibula: ['fibula'],
  foot: ['calcaneus', 'cuneiform', 'metatarsal'],
}

function BoneCard({ id }: { id: string }) {
  const b = BONE_BY_ID.get(id)
  if (!b) return null
  const keys = BONE_KEYWORDS[id] ?? []
  const attached = MUSCLES.filter((m) =>
    [...m.origin, ...m.insertion].some((x) => keys.some((k) => x.la.toLowerCase().includes(k))),
  )
  return (
    <div className="space-y-3">
      <header>
        <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px]">עצם</span>
        <h2 className="mt-2 text-2xl font-extrabold">{b.he}</h2>
        <div dir="ltr" className="text-left italic text-muted">
          {b.la}
        </div>
      </header>
      <Section title="נקודות ציון" en="Landmarks">
        <TermList items={b.landmarks} />
      </Section>
      {attached.length > 0 && (
        <Section title="שרירים שמתחברים" en="Attachments">
          <MuscleChips ids={attached.map((m) => m.id)} tone="syn" />
        </Section>
      )}
    </div>
  )
}

export function DetailPanel() {
  const selected = useStore((s) => s.selected)
  const select = useStore((s) => s.select)
  if (!selected) return null
  const m = selected.kind === 'muscle' ? MUSCLE_BY_ID.get(selected.id) : null
  return (
    <div className="relative">
      <button
        onClick={() => select(null)}
        className="absolute end-0 top-0 grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-lg text-muted"
        aria-label="סגירה"
      >
        ✕
      </button>
      {m ? <MuscleCard m={m} /> : <BoneCard id={selected.id} />}
    </div>
  )
}
