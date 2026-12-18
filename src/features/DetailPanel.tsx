import { useEffect, useState, type ReactNode } from 'react'
import { BONE_BY_ID, DEPTH_LABEL, GROUPS, MOTIONS, MUSCLE_BY_ID, MUSCLES } from '../data'
import type { Muscle, Term } from '../data/types'
import { useStore } from '../store'
import { live } from '../viewer/pose'
import { otherLabel } from '../data/structures'
import { JointAxes } from './JointAxes'
import { TriggerPointInfo } from './TriggerPointInfo'
import { triggerPointOf } from '../data/triggerPoints'
import { NameBlock } from './Names'
import { studyLevel } from '../data/studyLevels'

function Section({ title, en, children }: { title: string; en: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-3">
      <h3 className="mb-1.5 flex items-baseline gap-2 text-sm font-bold text-accent">
        <span dir="ltr">{en}</span>
        <span className="text-xs font-normal text-muted">{title}</span>
      </h3>
      {children}
    </section>
  )
}

function TermList({ items }: { items: Term[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((x, i) => (
        <li key={i} className="leading-snug">
          <div dir="ltr" className="text-right text-sm font-medium">
            {x.la}
          </div>
          <div className="text-xs text-muted">{x.he}</div>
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
            className={`flex min-h-9 flex-col items-center rounded-2xl border px-3 py-1 leading-tight hover:brightness-110 ${cls}`}
            title={m.en}
          >
            <span dir="ltr" className="text-xs font-bold font-latin italic">
              {m.la}
            </span>
            <span className="text-[10px] opacity-80">{m.he}</span>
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
    concentric: 'קונצנטרי – השריר מתקצר ומבצע את התנועה',
    hold: 'איזומטרי – החזקה',
    rest: 'חזרה למנח ההתחלה',
    stretch: 'מתיחה – השריר מתארך',
    release: 'שחרור המתיחה',
  }
  const bar = Math.max(0, Math.min(100, ((v.ratio - 0.6) / 0.8) * 100))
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

/** Why a card has no 3D movement demo: the model only moves the joints listed in JointPose. */
function noMotionReason(m: Muscle) {
  if (m.group === 'head') return 'הוא מזיז את הלסת או את עור הפנים, ובמודל אין מפרקים בפנים.'
  if (m.group === 'neck' || m.region === 'head_neck')
    return 'הוא מזיז את הצוואר, את הראש או את עצם הלשון, ובמודל הצוואר והראש עדיין לא זזים.'
  if (m.group === 'hand' || m.group === 'foot') return 'הוא מזיז את האצבעות, ובמודל האצבעות עדיין לא זזות.'
  if (
    ['trapezius', 'rhomboids', 'levator_scapulae', 'pectoralis_minor', 'serratus_anterior', 'subclavius'].includes(m.id)
  )
    return 'הוא מזיז את השכמה או את עצם הבריח, ובמודל השכמה מחוברת לגו ולא זזה לבד.'
  if (
    [
      'pronator_teres',
      'pronator_quadratus',
      'supinator',
      'abductor_pollicis_longus',
      'extensor_pollicis_brevis',
      'extensor_pollicis_longus',
      'flexor_pollicis_longus',
    ].includes(m.id)
  )
    return 'התנועה שלו היא סיבוב האמה (פרונציה/סופינציה) או תנועת אגודל, ובמודל הרדיוס לא מסתובב סביב האולנה והאצבעות לא זזות.'
  return 'הפעולה שלו היא בעיקר ייצוב, נשימה או הידוק, ולא תנועה של מפרק שהמודל מזיז.'
}

function MuscleCard({ m }: { m: Muscle }) {
  const demo = useStore((s) => s.demo)
  const playDemo = useStore((s) => s.playDemo)
  const stopDemo = useStore((s) => s.stopDemo)
  return (
    <div className="space-y-3">
      <header>
        <h2 className="sr-only">{m.la}</h2>
        <NameBlock item={m} className="pe-12" />
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
          {m.family && (
            <span dir="ltr" className="rounded bg-accent/15 px-1.5 py-0.5 font-bold text-accent" title={m.family.he}>
              {m.family.la}
            </span>
          )}
          <span className="rounded bg-surface-2 px-1.5 py-0.5" title={GROUPS[m.group].la}>
            {GROUPS[m.group].he}
          </span>
          <span className="rounded bg-surface-2 px-1.5 py-0.5">{DEPTH_LABEL[m.depth]}</span>
          <span className="rounded bg-surface-2 px-1.5 py-0.5">רמה {studyLevel(m)}</span>
        </div>
      </header>

      {m.motions.length === 0 && (
        <p className="rounded-lg bg-surface-2 p-2.5 text-xs leading-relaxed text-muted">
          <span className="font-bold text-fg">אין הדגמת תנועה לשריר הזה. </span>
          {noMotionReason(m)}
        </p>
      )}
      {m.motions.length > 0 && (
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
                    active ? 'border-accent bg-accent text-surface' : 'border-line hover:border-accent'
                  }`}
                >
                  {active ? '■ ' : '▶ '}
                  <span dir="ltr">{MOTIONS[id].la}</span>
                  <span className="ms-1 text-xs opacity-70">{MOTIONS[id].he}</span>
                </button>
              )
            })}
          </div>
          <LiveLength />
        </div>
      )}

      <Section title="מפרק, מישור וציר" en="Joints & axes">
        <JointAxes id={m.id} />
      </Section>
      <Section title="תחילה" en="Origin">
        <TermList items={m.origin} />
      </Section>
      <Section title="אחיזה" en="Insertion">
        <TermList items={m.insertion} />
      </Section>
      <Section title="עצבוב" en="Innervation">
        <ul className="space-y-1.5">
          {m.innervation.map((n, i) => (
            <li key={i}>
              <div dir="ltr" className="text-right text-sm font-medium">
                {n.nerve.la} <span className="font-mono text-xs text-accent">({n.roots})</span>
              </div>
              <div className="text-xs text-muted">
                {n.nerve.he}
                {n.note && <span> · {n.note}</span>}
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
      {m.synergists.length > 0 && (
        <Section title="סינרגיסטים" en="Synergists">
          <MuscleChips ids={m.synergists} tone="syn" />
        </Section>
      )}
      {m.antagonists.length > 0 && (
        <Section title="אנטגוניסטים" en="Antagonists">
          <MuscleChips ids={m.antagonists} tone="ant" />
        </Section>
      )}
      {m.exercises.length > 0 && (
        <Section title="בחדר הכושר" en="Exercises">
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {m.exercises.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Section>
      )}
      {triggerPointOf(m.id) && (
        <Section title="נקודות לחץ" en="Trigger points">
          <TriggerPointInfo id={m.id} />
        </Section>
      )}
      {m.clinical.length > 0 && (
        <Section title="רלוונטיות קלינית" en="Clinical / Physio">
          <ul className="list-disc space-y-1.5 ps-5 text-sm">
            {m.clinical.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Section>
      )}
      {m.tip && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-sm">
          <span className="font-bold">טיפ: </span>
          {m.tip}
        </div>
      )}
    </div>
  )
}

const BONE_KEYWORDS: Record<string, string[]> = {
  hip_bone: ['iliac', 'ilium', 'ischi', 'pubi', 'acetabul', 'asis', 'psis', 'inguinal'],
  sacrum: ['sacrum', 'coccyx'],
  lumbar: ['t12', 'lumbar'],
  thoracic: ['thoracic', 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12'],
  cervical: ['cervical', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'nuchae'],
  ribs: ['rib', 'costal'],
  sternum: ['stern', 'xiphoid', 'manubri'],
  skull: ['mastoid', 'nuchal line', 'occipital', 'skull'],
  hyoid: ['hyoid'],
  clavicle: ['clavic'],
  scapula: ['scapula', 'acromion', 'coracoid', 'glenoid', 'supraspinous', 'infraspinous', 'subscapular'],
  humerus: ['humer', 'tubercle of humerus', 'intertubercular', 'epicondyle', 'supracondylar ridge'],
  radius: ['radius', 'radial'],
  ulna: ['ulna', 'olecranon', 'coronoid'],
  hand: ['carpal', 'phalan'],
  femur: ['femur', 'femoral', 'trochanter', 'linea aspera', 'gluteal tuberosity', 'spiral line', 'popliteal surface'],
  patella: ['patella'],
  tibia: ['tibia'],
  fibula: ['fibula'],
  foot: ['calcaneus', 'cuneiform', 'metatarsal', 'navicular', 'cuboid'],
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
        <NameBlock item={b} className="pe-12" />
        <span className="mt-2 inline-block rounded bg-surface-2 px-1.5 py-0.5 text-[11px]">Os · עצם</span>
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

function OtherCard({ id }: { id: string }) {
  const base = id.slice(2)
  return (
    <div className="space-y-2">
      <div dir="ltr" className="pe-12 text-right text-2xl font-bold font-latin italic leading-tight">
        {otherLabel(base)}
      </div>
      <p className="text-sm text-muted">
        מבנה מהמודל האנטומי (Z-Anatomy). עדיין אין לו כרטיס מלא עם תחילה, אחיזה ועצבוב – זה מגיע בהמשך.
      </p>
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
      {m ? (
        <MuscleCard m={m} />
      ) : selected.kind === 'other' ? (
        <OtherCard id={selected.id} />
      ) : (
        <BoneCard id={selected.id} />
      )}
    </div>
  )
}
