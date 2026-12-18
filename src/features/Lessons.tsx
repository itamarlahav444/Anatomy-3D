import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { DEPTH_LABEL, GROUPS, MOTIONS, MUSCLE_BY_ID } from '../data'
import { isUnlocked, LESSON_BY_ID, LESSONS, STAGES, UNITS, type Lesson, type LessonStep } from '../data/lessons'
import { useStore, weakMuscles } from '../store'
import { JointAxes } from './JointAxes'
import { TriggerPointInfo } from './TriggerPointInfo'
import { triggerPointOf } from '../data/triggerPoints'
import { NameBlock } from './Names'
import { DegreeMap } from './DegreeMap'
import { Diagram } from './Diagrams'
import { ExamPlayer } from './Exam'
import { examPool, PASS } from '../data/exams'

/** Latin/English runs inside Hebrew text, isolated so their punctuation doesn't jump around in RTL. */
// an opening bracket right before a Latin word belongs to the run, so "(Valgus)" stays whole
const LATIN_RUN = /(\(?[A-Za-z][A-Za-z0-9'’&+/().\- –]*[A-Za-z0-9)])/g

export function Iso({ text }: { text: string }) {
  const parts = text.split(LATIN_RUN)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <bdi key={i} dir="ltr">
            {p}
          </bdi>
        ) : (
          p
        ),
      )}
    </>
  )
}

/** Renders **bold** inside lesson text, with English runs isolated. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <strong key={i} className="font-bold text-fg">
            <Iso text={p} />
          </strong>
        ) : (
          <Iso key={i} text={p} />
        ),
      )}
    </>
  )
}

/** One term per row: Latin/English first and larger, the Hebrew explanation underneath. */
function TermRow({ term, he }: { term: string; he: string }) {
  return (
    <div className="rounded-lg border border-line px-3 py-1.5">
      <div dir="ltr" className="text-right text-base font-extrabold font-latin leading-tight">
        {term}
      </div>
      <div className="mt-0.5 text-sm leading-snug text-fg/85">
        <Rich text={he} />
      </div>
    </div>
  )
}

/** "עברית · English" titles render English first and large. */
function StepTitle({ title }: { title: string }) {
  const [he, en] = title.split(' · ')
  if (!en)
    return (
      <h3 className="text-lg font-bold leading-snug">
        <Iso text={he} />
      </h3>
    )
  return (
    <h3>
      <span dir="ltr" className="block text-right text-lg font-extrabold leading-tight">
        {en}
      </span>
      <span className="block text-sm font-medium text-muted">{he}</span>
    </h3>
  )
}

function LessonsHome() {
  const done = useStore((s) => s.learn.done)
  const open = useStore((s) => s.openLesson)
  const next = LESSONS.find((l) => !done.includes(l.id))
  const weakCount = useStore((s) => weakMuscles(s.stats).length)
  const setMode = useStore((s) => s.setMode)
  const setWeak = useStore((s) => s.setFindWeak)
  // only the stage you are in is open; the rest fold to one line each
  const [openStage, setOpenStage] = useState<number | null>(() => (next ? UNITS[next.unit].stage : 0))
  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-baseline gap-2">
          <span dir="ltr" lang="la" className="text-[26px] leading-none">
            Lectiones
          </span>{' '}
          <span className="text-sm text-muted">Lessons · שיעורים</span>
        </h2>
        <div className="mt-2 flex items-center gap-2 text-xs">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${(done.length / LESSONS.length) * 100}%` }}
            />
          </div>
          <span className="font-mono">
            {done.length}/{LESSONS.length}
          </span>
        </div>
        {next && (
          <button
            onClick={() => open(next.id)}
            className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-accent px-4 py-3.5 text-start text-surface active:scale-[0.99]"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xs opacity-80">
                {done.length ? 'להמשיך מכאן' : 'להתחיל מכאן'} · שיעור {LESSONS.indexOf(next) + 1}
              </span>
              <span dir="ltr" lang="la" className="block truncate text-right text-xl leading-tight">
                {next.la}
              </span>
              <span className="block truncate text-sm opacity-90">{next.he}</span>
            </span>
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface/20 text-lg">
              ▶
            </span>
          </button>
        )}
        {weakCount > 0 && (
          <button
            onClick={() => {
              setMode('find')
              setWeak(true)
            }}
            className="mt-2 min-h-11 w-full rounded-xl border border-amber-500/60 bg-amber-500/10 px-4 text-start text-sm font-bold"
          >
            לתרגל את השרירים החלשים שלי ({weakCount})
          </button>
        )}
      </div>
      <DegreeMap />
      {STAGES.map((st, si) => {
        const units = UNITS.map((u, ui) => ({ ...u, ui })).filter((u) => u.stage === si)
        const lessons = LESSONS.filter((l) => UNITS[l.unit].stage === si)
        const stageDone = lessons.filter((l) => done.includes(l.id)).length
        return (
          <section
            key={st.la}
            className={`rounded-2xl border ${openStage === si ? 'border-line bg-surface' : 'border-transparent bg-surface-2/60'}`}
          >
            <h3>
              <button
                onClick={() => setOpenStage(openStage === si ? null : si)}
                aria-expanded={openStage === si}
                className="flex min-h-14 w-full items-center gap-3 px-3 text-start"
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    stageDone === lessons.length ? 'bg-emerald-500 text-white' : 'bg-accent/12 text-accent'
                  }`}
                >
                  {stageDone === lessons.length ? '✓' : si + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span dir="ltr" lang="la" className="block truncate text-right text-lg leading-tight">
                    {st.la}
                  </span>
                  <span className="block truncate text-xs text-muted">{st.he}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-muted">
                  {stageDone}/{lessons.length}
                </span>
                <span
                  aria-hidden
                  className={`shrink-0 text-muted transition-transform ${openStage === si ? 'rotate-180' : ''}`}
                >
                  ⌄
                </span>
              </button>
            </h3>
            {openStage === si && (
              <div className="px-2 pb-2">
                {units.map(({ la, he, ui }) => (
                  <div key={la}>
                    {units.length > 1 && (
                      <h4 className="mt-2 px-1 text-xs font-bold text-accent">
                        <span dir="ltr">{la}</span> <span className="font-normal text-muted">· {he}</span>
                      </h4>
                    )}
                    <ol className="divide-y divide-line">
                      {LESSONS.filter((l) => l.unit === ui).map((l) => {
                        const n = LESSONS.indexOf(l) + 1
                        const isDone = done.includes(l.id)
                        const unlocked = isUnlocked(l.id, done)
                        return (
                          <li key={l.id}>
                            {/* the order is a recommendation, never a wall: a lost or reset progress must not lock anyone out */}
                            <button
                              onClick={() => open(l.id)}
                              className={`flex min-h-14 w-full items-center gap-3 px-1 py-2 text-start ${unlocked ? '' : 'opacity-60'}`}
                            >
                              <span
                                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                                  isDone
                                    ? 'bg-emerald-500 text-white'
                                    : unlocked
                                      ? 'bg-accent/15 text-accent'
                                      : 'bg-surface-2 text-muted'
                                }`}
                              >
                                {isDone ? '✓' : n}
                              </span>
                              <span className="min-w-0">
                                <span dir="ltr" className="block truncate text-right text-sm font-bold font-latin">
                                  {l.la}
                                </span>
                                <span className="block text-xs text-muted">{l.he}</span>
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ol>
                    <ExamRow unit={ui} />
                  </div>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

/** The topic's exam, under its lessons: the best score so far, and a nudge once every lesson is done. */
function ExamRow({ unit }: { unit: number }) {
  const done = useStore((s) => s.learn.done)
  const result = useStore((s) => s.exams[UNITS[unit].la])
  const openExam = useStore((s) => s.openExam)
  if (examPool(unit).length < 3) return null
  const ready = LESSONS.filter((l) => l.unit === unit).every((l) => done.includes(l.id))
  const passed = result && result.best >= PASS
  const nudge = ready && !passed
  return (
    <button
      onClick={() => openExam(unit)}
      className={`mt-1 mb-2 flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 py-2 text-start ${
        nudge ? 'border-accent bg-accent/10' : 'border-dashed border-line'
      }`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
          passed ? 'bg-emerald-500 text-white' : 'bg-accent/15 text-accent'
        }`}
        aria-hidden
      >
        {passed ? '✓' : '?'}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">מבחן על הנושא</span>
        <span className="block text-xs text-muted">
          {result
            ? `הכי טוב: ${Math.round(result.best * 100)}% · ${result.tries} ${result.tries === 1 ? 'ניסיון' : 'ניסיונות'}`
            : ready
              ? 'סיימתם את השיעורים. בואו נבדוק מה נשאר'
              : 'אפשר לנסות כבר עכשיו'}
        </span>
      </span>
    </button>
  )
}

function Row({ en, he, children }: { en: string; he: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-2">
      <div className="text-xs font-bold text-accent">
        <span dir="ltr">{en}</span> <span className="font-normal text-muted">{he}</span>
      </div>
      {children}
    </div>
  )
}

function MuscleStep({ id, note, basic }: { id: string; note?: string; basic?: boolean }) {
  const m = MUSCLE_BY_ID.get(id)
  const demo = useStore((s) => s.demo)
  const playDemo = useStore((s) => s.playDemo)
  const stopDemo = useStore((s) => s.stopDemo)
  if (!m) return null
  return (
    <div className="space-y-2">
      <NameBlock item={m} size="lg" />
      {note && (
        <p className="rounded-lg bg-amber-500/10 p-2 text-sm">
          <Iso text={note} />
        </p>
      )}
      {basic ? (
        <Row en="Location" he="איפה הוא">
          <div className="text-sm">
            {GROUPS[m.group].he}, שריר {DEPTH_LABEL[m.depth]}
          </div>
        </Row>
      ) : (
        <>
          <Row en="Joints & axes" he="איזה מפרק ואילו צירים">
            <JointAxes id={m.id} />
          </Row>
          <Row en="Origin" he="תחילה">
            {m.origin.map((x) => (
              <div key={x.la} dir="ltr" className="text-right text-sm">
                {x.la}
              </div>
            ))}
          </Row>
          <Row en="Insertion" he="אחיזה">
            {m.insertion.map((x) => (
              <div key={x.la} dir="ltr" className="text-right text-sm">
                {x.la}
              </div>
            ))}
          </Row>
          <Row en="Innervation" he="עצבוב">
            {m.innervation.map((n) => (
              <div key={n.nerve.la} dir="ltr" className="text-right text-sm">
                {n.nerve.la} <span className="font-mono text-xs text-accent">({n.roots})</span>
              </div>
            ))}
          </Row>
          {triggerPointOf(m.id) && (
            <Row en="Trigger points" he="נקודות לחץ">
              <TriggerPointInfo id={m.id} />
            </Row>
          )}
        </>
      )}
      <Row en="Actions" he="פעולות">
        <ul className="list-disc ps-5 text-sm">
          {m.actions.primary.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </Row>
      {m.motions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {m.motions.map((id) => (
            <button
              key={id}
              onClick={() => (demo?.motion === id ? stopDemo() : playDemo(id))}
              className={`min-h-10 rounded-lg border px-3 text-sm ${demo?.motion === id ? 'border-accent bg-accent text-surface' : 'border-line'}`}
            >
              {demo?.motion === id ? '■ ' : '▶ '}
              <span dir="ltr">{MOTIONS[id].la}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function QuizStep({ step, onAnswered }: { step: Extract<LessonStep, { kind: 'quiz' }>; onAnswered: () => void }) {
  const [picked, setPicked] = useState<number[]>([])
  const solved = picked.includes(step.answer)
  return (
    <div className="space-y-2">
      <div className="text-xs font-bold text-accent">שאלה · Quiz</div>
      <p className="text-base font-bold">
        <Iso text={step.q} />
      </p>
      <div className="space-y-1.5">
        {step.options.map((o, i) => {
          const tried = picked.includes(i)
          const ok = i === step.answer
          return (
            <button
              key={o}
              disabled={solved}
              onClick={() => {
                setPicked([...picked, i])
                if (ok) onAnswered()
              }}
              className={`min-h-11 w-full rounded-lg border px-3 py-2 text-start text-sm transition ${
                tried && ok
                  ? 'border-emerald-500 bg-emerald-500/15 font-bold'
                  : tried
                    ? 'border-red-500 bg-red-500/10 line-through opacity-70'
                    : 'border-line hover:border-accent'
              }`}
            >
              <Iso text={o} />
            </button>
          )
        })}
      </div>
      {picked.length > 0 && !solved && <p className="text-sm text-red-600 dark:text-red-400">לא בדיוק. נסו שוב.</p>}
      {solved && (
        <p className="rounded-lg bg-emerald-500/10 p-2.5 text-sm">
          ✓ נכון. <Iso text={step.why} />
        </p>
      )}
    </div>
  )
}

/** Applies a step's 3D view: highlighted structures and a looping movement demo. */
function useStepView(step: LessonStep | undefined) {
  const setFocus = useStore((s) => s.setFocus)
  const playDemo = useStore((s) => s.playDemo)
  const stopDemo = useStore((s) => s.stopDemo)
  const resetCamera = useStore((s) => s.resetCamera)
  useEffect(() => {
    if (!step) return
    const focus = step.kind === 'muscle' ? [step.id] : (step.focus ?? null)
    setFocus(focus)
    if (!focus) resetCamera()
    const motion =
      step.kind === 'read' ? step.motion : step.kind === 'muscle' ? MUSCLE_BY_ID.get(step.id)?.motions[0] : undefined
    if (motion) playDemo(motion)
    else stopDemo()
  }, [step, setFocus, playDemo, stopDemo, resetCamera])
}

/** A read step's body in bites: each paragraph alone, term rows in threes. Shown one bite at a time. */
type Bite = { kind: 'p'; text: string } | { kind: 'terms'; rows: [string, string][] }
function bites(body: (string | [string, string])[]): Bite[] {
  const out: Bite[] = []
  for (const p of body) {
    if (typeof p === 'string') out.push({ kind: 'p', text: p })
    else {
      const last = out[out.length - 1]
      if (last?.kind === 'terms' && last.rows.length < 3) last.rows.push(p)
      else out.push({ kind: 'terms', rows: [p] })
    }
  }
  return out
}

function ReadStep({ step, shown }: { step: Extract<LessonStep, { kind: 'read' }>; shown: number }) {
  const list = bites(step.body)
  const lastRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (shown > 1) lastRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [shown])
  return (
    <div className="space-y-3">
      <StepTitle title={step.title} />
      {list.slice(0, shown).map((b, i) => {
        const current = i === shown - 1
        return (
          <div
            key={i}
            ref={current ? lastRef : undefined}
            className={`bite space-y-1.5 transition-opacity ${current ? '' : 'opacity-60'}`}
          >
            {b.kind === 'p' ? (
              <p className="text-[16px] leading-7">
                <Rich text={b.text} />
              </p>
            ) : (
              b.rows.map(([t, he]) => <TermRow key={t} term={t} he={he} />)
            )}
          </div>
        )
      })}
      {/* the drawing comes in with the last bite, once the words it labels have been read */}
      {step.diagram && shown >= list.length && (
        <div className="bite">
          <Diagram id={step.diagram} />
        </div>
      )}
      {step.focus && shown >= list.length && <p className="text-xs text-muted">המבנים המודגשים בכתום במודל.</p>}
    </div>
  )
}

function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const stepIdx = useStore((s) => s.learn.step)
  const setStep = useStore((s) => s.setLessonStep)
  const open = useStore((s) => s.openLesson)
  const complete = useStore((s) => s.completeLesson)
  const [answered, setAnswered] = useState<Set<number>>(new Set())
  const step = lesson.steps[stepIdx]
  useStepView(step)
  const total = lesson.steps.length
  const biteCount = step?.kind === 'read' ? bites(step.body).length : 1
  // how many bites of the current step are open; a step reached by going back opens whole
  const [shownAt, setShownAt] = useState<{ step: number; n: number }>({ step: stepIdx, n: 1 })
  const shown = shownAt.step === stepIdx ? shownAt.n : 1
  const more = shown < biteCount
  const last = stepIdx === total - 1 && !more
  const blocked = step?.kind === 'quiz' && !answered.has(stepIdx)
  // reaching the last step (and answering it, if it's a quiz) counts as finishing, even without tapping "finish"
  useEffect(() => {
    if (last && !blocked) complete(lesson.id)
  }, [last, blocked, complete, lesson.id])
  const n = LESSONS.indexOf(lesson)
  const nextLesson = LESSONS[n + 1]
  const finished = stepIdx >= total
  const openExam = useStore((s) => s.openExam)
  const endsTopic = nextLesson?.unit !== lesson.unit && examPool(lesson.unit).length >= 3
  // the mobile sheet already exists when a lesson opens, so it can be looked up once
  const [footer] = useState(() => document.getElementById('sheet-footer'))

  if (finished) {
    return (
      <div className="space-y-3 text-center">
        <h2 className="text-xl font-extrabold">סיימתם את השיעור</h2>
        <p dir="ltr" className="font-bold font-latin">
          {lesson.la}
        </p>
        {endsTopic && (
          <>
            <p className="text-sm">זה היה השיעור האחרון בנושא. מבחן קצר יעזור לזכור את מה שלמדתם.</p>
            <button
              onClick={() => openExam(lesson.unit)}
              className="min-h-12 w-full rounded-xl bg-accent px-4 font-bold text-surface"
            >
              למבחן על {UNITS[lesson.unit].he}
            </button>
          </>
        )}
        {nextLesson ? (
          <button
            onClick={() => open(nextLesson.id)}
            className={`min-h-12 w-full rounded-xl px-4 font-bold ${endsTopic ? 'border border-line text-sm' : 'bg-accent text-surface'}`}
          >
            לשיעור הבא: {nextLesson.he} ←
          </button>
        ) : (
          <p className="text-sm">סיימתם את כל המסלול. כל הכבוד!</p>
        )}
        <button onClick={() => open(null)} className="min-h-11 w-full rounded-xl border border-line px-4 text-sm">
          לרשימת השיעורים
        </button>
      </div>
    )
  }

  const nav = (
    <div className="flex gap-2 pt-2 pb-1">
      <button
        disabled={stepIdx === 0}
        onClick={() => {
          const prev = lesson.steps[stepIdx - 1]
          setShownAt({ step: stepIdx - 1, n: prev?.kind === 'read' ? bites(prev.body).length : 1 })
          setStep(stepIdx - 1)
        }}
        className="min-h-12 rounded-xl border border-line px-4 text-sm disabled:opacity-40"
      >
        → הקודם
      </button>
      <button
        disabled={blocked}
        onClick={() => {
          if (more) return setShownAt({ step: stepIdx, n: shown + 1 })
          if (last) complete(lesson.id)
          setShownAt({ step: stepIdx + 1, n: 1 })
          setStep(stepIdx + 1)
        }}
        className="min-h-12 flex-1 rounded-xl bg-accent px-4 font-bold text-surface disabled:opacity-40"
      >
        {blocked ? 'ענו נכון כדי להמשיך' : more ? 'המשך ↓' : last ? 'סיום השיעור ✓' : 'הבא ←'}
      </button>
    </div>
  )

  return (
    <div className="flex min-h-full flex-col gap-3">
      <header className="flex items-start gap-2">
        <button
          onClick={() => open(null)}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-muted"
          aria-label="לרשימת השיעורים"
        >
          ☰
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] text-muted">
            שיעור {n + 1} · שלב {UNITS[lesson.unit].stage + 1}: {UNITS[lesson.unit].he}
          </div>
          <div dir="ltr" className="truncate text-right text-lg font-extrabold font-latin leading-tight">
            {lesson.la}
          </div>
          <div className="text-sm text-muted">{lesson.he}</div>
        </div>
      </header>
      <div className="flex gap-1" aria-label={`שלב ${stepIdx + 1} מתוך ${total}`}>
        {lesson.steps.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i < stepIdx ? 'bg-emerald-500' : i === stepIdx ? 'bg-accent' : 'bg-line'}`}
          />
        ))}
      </div>
      {stepIdx === 0 && (
        <p className="rounded-lg bg-surface-2 p-2.5 text-sm">
          <Iso text={lesson.goal} />
        </p>
      )}

      <div className="flex-1">
        {step.kind === 'read' && <ReadStep step={step} shown={shown} />}
        {step.kind === 'muscle' && <MuscleStep id={step.id} note={step.note} basic={step.basic} />}
        {step.kind === 'quiz' && (
          <QuizStep
            key={`${lesson.id}:${stepIdx}`}
            step={step}
            onAnswered={() => setAnswered(new Set(answered).add(stepIdx))}
          />
        )}
      </div>

      {footer ? createPortal(nav, footer) : <div className="sticky bottom-0 bg-surface">{nav}</div>}
    </div>
  )
}

export function Lessons() {
  const lessonId = useStore((s) => s.learn.lessonId)
  const exam = useStore((s) => s.exam)
  const lesson = lessonId ? LESSON_BY_ID.get(lessonId) : undefined
  if (exam !== null && UNITS[exam]) return <ExamPlayer key={exam} unit={exam} />
  // a fresh player per lesson so quiz answers don't carry over
  return lesson ? <LessonPlayer key={lesson.id} lesson={lesson} /> : <LessonsHome />
}
