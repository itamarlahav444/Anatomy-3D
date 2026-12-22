import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { buildExam, examPool, PASS, type ExamQuestion } from '../data/exams'
import { LESSONS, UNITS } from '../data/lessons'
import { useStore } from '../store'
import { Iso } from './Lessons'

const pct = (x: number) => `${Math.round(x * 100)}%`

/** A topic exam: one try per question, the answer and its reason right after, a score and the mistakes at the end. */
export function ExamPlayer({ unit }: { unit: number }) {
  const [questions, setQuestions] = useState(() => buildExam(unit))
  const [i, setI] = useState(0)
  // the option picked for each question; only the first pick counts
  const [picks, setPicks] = useState<number[]>([])
  const openExam = useStore((s) => s.openExam)
  const openLesson = useStore((s) => s.openLesson)
  const record = useStore((s) => s.recordExam)
  const setFocus = useStore((s) => s.setFocus)
  const resetCamera = useStore((s) => s.resetCamera)
  const stopDemo = useStore((s) => s.stopDemo)
  const setSnap = useStore((s) => s.setSheetSnap)
  const [newBest, setNewBest] = useState(false)
  const [footer] = useState(() => document.getElementById('sheet-footer'))
  const q = questions[i] as ExamQuestion | undefined
  const finished = i >= questions.length
  const picked = picks[i]
  const right = questions.filter((qq, k) => picks[k] === qq.answer).length
  const score = questions.length ? right / questions.length : 0

  // each question starts at the top of the sheet, with the header in view
  const topRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' })
  }, [i])

  // a question about the highlighted structure shows it right away; any other question would give the answer
  // away, so its structures light up only once it has been answered
  const asksModel = !!q && /מודגש|מסומן|על המודל/.test(q.q)
  const show = q?.focus && (asksModel || picked !== undefined) ? q.focus : null
  useEffect(() => {
    stopDemo()
    setFocus(show)
    if (!show) resetCamera()
  }, [show, setFocus, resetCamera, stopDemo])

  // the answers need the tall sheet; a question about the model leaves the model in view
  useEffect(() => setSnap(asksModel ? 'half' : 'full'), [i, asksModel, setSnap])
  useEffect(() => () => setSnap('half'), [setSnap])

  const restart = () => {
    setQuestions(buildExam(unit))
    setPicks([])
    setI(0)
  }
  const next = () => {
    if (i === questions.length - 1) setNewBest(record(UNITS[unit].la, score))
    setI(i + 1)
  }

  const header = (
    <header ref={topRef} className="flex scroll-mt-4 items-start gap-2">
      <button
        onClick={() => openExam(null)}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-muted"
        aria-label="לרשימת השיעורים"
      >
        ☰
      </button>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] text-muted">
          מבחן · שלב {UNITS[unit].stage + 1} · {examPool(unit).length} שאלות בנושא
        </div>
        <div dir="ltr" className="truncate text-right text-lg font-extrabold font-latin leading-tight">
          Examen: {UNITS[unit].la}
        </div>
        <div className="text-sm text-muted">{UNITS[unit].he}</div>
      </div>
    </header>
  )

  if (finished) {
    const passed = score >= PASS
    const wrong = questions.filter((qq, k) => picks[k] !== qq.answer)
    const nextUnitLesson = LESSONS.find((l) => l.unit > unit)
    return (
      <div className="flex min-h-full flex-col gap-3">
        {header}
        <div
          className={`rounded-2xl p-4 text-center ${passed ? 'bg-emerald-500/12' : 'bg-amber-500/12'}`}
          role="status"
        >
          <div className="text-4xl font-extrabold">
            {right}/{questions.length}
          </div>
          <div className="mt-1 text-sm font-bold">
            {passed ? 'עברתם את המבחן' : `כדי לעבור צריך ${pct(PASS)}. כדאי לחזור על הטעויות ולנסות שוב`}
          </div>
          {newBest && <div className="mt-1 text-xs text-muted">שיא חדש בנושא הזה</div>}
        </div>
        {wrong.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-sm font-bold">לחזור על זה ({wrong.length})</h3>
            {wrong.map((qq, k) => (
              <div key={k} className="space-y-1 rounded-xl border border-line p-3 text-sm">
                <p className="font-bold">
                  <Iso text={qq.q} />
                </p>
                <p className="text-emerald-700 dark:text-emerald-400">
                  ✓ <Iso text={qq.options[qq.answer]} />
                </p>
                <p className="text-fg/80">
                  <Iso text={qq.why} />
                </p>
                <button onClick={() => openLesson(qq.lesson.id)} className="min-h-10 text-xs font-bold text-accent">
                  לשיעור: {qq.lesson.he} ←
                </button>
              </div>
            ))}
          </section>
        )}
        <div className="mt-auto space-y-2">
          {passed && nextUnitLesson ? (
            <button
              onClick={() => openLesson(nextUnitLesson.id)}
              className="min-h-12 w-full rounded-xl bg-accent px-4 font-bold text-surface"
            >
              לנושא הבא: {UNITS[nextUnitLesson.unit].he} ←
            </button>
          ) : null}
          <button
            onClick={restart}
            className={`min-h-12 w-full rounded-xl px-4 font-bold ${passed ? 'border border-line text-sm' : 'bg-accent text-surface'}`}
          >
            מבחן חוזר עם שאלות אחרות
          </button>
          <button onClick={() => openExam(null)} className="min-h-11 w-full rounded-xl border border-line px-4 text-sm">
            לרשימת השיעורים
          </button>
        </div>
      </div>
    )
  }

  if (!q) return null
  const answered = picked !== undefined
  const nav = (
    <div className="flex gap-2 pt-2 pb-1">
      <button
        disabled={!answered}
        onClick={next}
        className="min-h-12 flex-1 rounded-xl bg-accent px-4 font-bold text-surface disabled:opacity-40"
      >
        {!answered ? 'בחרו תשובה' : i === questions.length - 1 ? 'לתוצאה ✓' : 'לשאלה הבאה ←'}
      </button>
    </div>
  )

  return (
    <div className="flex min-h-full flex-col gap-3">
      {header}
      <div className="flex gap-1" aria-label={`שאלה ${i + 1} מתוך ${questions.length}`}>
        {questions.map((qq, k) => (
          <span
            key={k}
            className={`h-1.5 flex-1 rounded-full ${
              k < i ? (picks[k] === qq.answer ? 'bg-emerald-500' : 'bg-red-500') : k === i ? 'bg-accent' : 'bg-line'
            }`}
          />
        ))}
      </div>
      {i === 0 && !answered && (
        <p className="rounded-lg bg-surface-2 p-2.5 text-sm">
          {questions.length} שאלות מכל השיעורים בנושא. יש ניסיון אחד לכל שאלה, ואחרי כל תשובה רואים את ההסבר.
        </p>
      )}
      <div className="flex-1 space-y-2">
        <div className="text-xs font-bold text-accent">
          שאלה {i + 1} מתוך {questions.length}
        </div>
        <p className="text-base font-bold">
          <Iso text={q.q} />
        </p>
        <div className="space-y-1.5">
          {q.options.map((o, k) => {
            const ok = k === q.answer
            const mine = k === picked
            return (
              <button
                key={o}
                disabled={answered}
                onClick={() => {
                  const p = [...picks]
                  p[i] = k
                  setPicks(p)
                }}
                className={`min-h-11 w-full rounded-lg border px-3 py-2 text-start text-sm transition ${
                  answered && ok
                    ? 'border-emerald-500 bg-emerald-500/15 font-bold'
                    : answered && mine
                      ? 'border-red-500 bg-red-500/10 line-through opacity-70'
                      : answered
                        ? 'border-line opacity-60'
                        : 'border-line hover:border-accent'
                }`}
              >
                <Iso text={o} />
              </button>
            )
          })}
        </div>
        {answered && (
          <p className={`rounded-lg p-2.5 text-sm ${picked === q.answer ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
            {picked === q.answer ? '✓ נכון. ' : '✗ לא נכון. '}
            <Iso text={q.why} />
          </p>
        )}
      </div>
      {footer ? createPortal(nav, footer) : <div className="sticky bottom-0 bg-surface">{nav}</div>}
    </div>
  )
}
