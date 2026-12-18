import { DEGREE_PHASE_BY_ID, DEGREE_PHASES, type DegreePhase } from '../data/degreeProgram'
import { LESSONS, STAGES, UNITS } from '../data/lessons'
import { useStore } from '../store'

const MODE_LABEL = { explore: 'חקירה במודל', exercise: 'מצב תרגילים', find: 'מבחן: מצא את השריר' } as const

function PhaseCard({ phase, n }: { phase: DegreePhase; n: number }) {
  const done = useStore((s) => s.learn.done)
  const open = useStore((s) => s.openLesson)
  const setMode = useStore((s) => s.setMode)
  const lessons = LESSONS.filter((l) => phase.stages.includes(UNITS[l.unit].stage))
  const doneHere = lessons.filter((l) => done.includes(l.id)).length
  const next = lessons.find((l) => !done.includes(l.id)) ?? lessons[0]
  const complete = lessons.length > 0 && doneHere === lessons.length
  return (
    <li className="relative ps-9">
      {/* the prerequisite chain: a numbered node on a vertical line */}
      <span
        className={`absolute start-0 top-0 grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
          complete ? 'bg-emerald-500 text-white' : 'bg-accent text-surface'
        }`}
      >
        {complete ? '✓' : n}
      </span>
      <details className="group rounded-lg border border-line p-2">
        <summary className="cursor-pointer list-none">
          <div className="flex items-baseline gap-2">
            <span dir="ltr" lang="la" className="min-w-0 text-lg italic leading-tight">
              {phase.la}
            </span>
            <span className="ms-auto shrink-0 text-[11px] text-muted">{phase.years}</span>
          </div>
          <div className="text-xs text-muted">
            <span dir="ltr">{phase.en}</span> · {phase.he}
          </div>
          {lessons.length > 0 && (
            <div className="mt-1.5 flex items-center gap-2 text-[11px]">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${(doneHere / lessons.length) * 100}%` }}
                />
              </div>
              <span className="font-mono">
                {doneHere}/{lessons.length}
              </span>
            </div>
          )}
        </summary>
        <div className="mt-2 space-y-2 text-sm">
          {phase.after.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 text-xs">
              <span className="text-muted">בנוי על:</span>
              {phase.after.map((id) => (
                <span
                  key={id}
                  dir="ltr"
                  className="rounded-full bg-accent/10 px-2 py-0.5 font-latin italic text-accent"
                >
                  {DEGREE_PHASE_BY_ID.get(id)?.la}
                </span>
              ))}
            </div>
          )}
          <p className="leading-relaxed">
            <span className="font-bold">למה כאן: </span>
            {phase.why}
          </p>
          <ul className="space-y-1">
            {phase.topics.map((t) => (
              <li key={t.la} className="flex items-baseline gap-2">
                <span className={t.inApp ? 'text-emerald-600' : 'text-muted'} aria-hidden>
                  {t.inApp ? '✓' : '○'}
                </span>
                <span className="min-w-0">
                  <span dir="ltr" className="font-latin italic">
                    {t.la}
                  </span>{' '}
                  <span className="text-xs text-muted">· {t.he}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-muted">✓ נלמד באפליקציה · ○ נלמד בתואר, עוד לא באפליקציה</p>
          <div className="rounded-lg bg-surface-2 p-2">
            <div className="text-xs font-bold text-accent">
              <span dir="ltr">Visual learning</span>{' '}
              <span className="font-normal text-muted">· איך ללמוד את זה בעיניים</span>
            </div>
            <ul className="mt-1 list-disc space-y-0.5 ps-4 text-xs leading-snug">
              {phase.visual.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
          {phase.stages.length > 0 && (
            <p className="text-xs text-muted">
              במסלול השיעורים: {phase.stages.map((s) => `שלב ${s + 1} (${STAGES[s].he})`).join(', ')}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {next && (
              <button
                onClick={() => open(next.id)}
                className="min-h-11 rounded-xl bg-accent px-3 text-sm font-bold text-surface"
              >
                {complete ? 'לחזור על: ' : doneHere ? 'להמשיך: ' : 'להתחיל: '}
                {next.he}
              </button>
            )}
            {phase.modes?.map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className="min-h-11 rounded-xl border border-line px-3 text-sm"
              >
                {MODE_LABEL[m]}
              </button>
            ))}
          </div>
        </div>
      </details>
    </li>
  )
}

/** The B.P.T. degree as a chain of phases, each tied to the lessons and modes that teach it. */
export function DegreeMap() {
  return (
    <details className="rounded-xl border border-accent/40 bg-accent/5 p-2">
      <summary className="cursor-pointer list-none px-1">
        <div className="flex items-baseline gap-2">
          <span dir="ltr" lang="la" className="text-xl italic leading-none">
            Curriculum B.P.T.
          </span>
          <span className="text-xs text-muted">תוכנית התואר בפיזיותרפיה</span>
          <span className="ms-auto text-xs text-accent">פתיחה ▾</span>
        </div>
        <p className="mt-1 text-xs leading-snug text-muted">
          הסדר שבו כל תוכניות הפיזיותרפיה בארץ מלמדות: קודם מבנה, אחר כך תנועה, אחר כך בדיקה, ורק אז טיפול וחשיבה
          קלינית. לכל שלב: על מה הוא בנוי, למה הוא כאן, ומה מזה כבר יש באפליקציה.
        </p>
      </summary>
      <ol className="relative mt-3 space-y-3 before:absolute before:start-3.5 before:top-2 before:bottom-2 before:w-px before:bg-line">
        {DEGREE_PHASES.map((p, i) => (
          <PhaseCard key={p.id} phase={p} n={i + 1} />
        ))}
      </ol>
    </details>
  )
}
