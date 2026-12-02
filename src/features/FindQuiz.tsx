import { MUSCLE_BY_ID } from '../data'
import { useStore } from '../store'

/** "Find the muscle" mode: the user must locate the named muscle on the 3D model. */
export function FindQuiz() {
  const find = useStore((s) => s.find)
  const next = useStore((s) => s.nextFindTarget)
  const reveal = useStore((s) => s.revealFind)
  const target = find.targetId ? MUSCLE_BY_ID.get(find.targetId) : null
  const clicked = find.feedback ? MUSCLE_BY_ID.get(find.feedback.clickedId) : null
  const pct = find.attempts ? Math.round((find.score / find.attempts) * 100) : 0

  if (!target) return <div className="text-sm text-muted">אין שרירים גלויים – שנו את רמת הלימוד או את קילוף השכבות.</div>

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-bold text-muted">🎯 מצא את השריר</div>
        <div className="mt-1 text-sm">לחצו על השריר במודל (אפשר לסובב ולקלף שכבות):</div>
        <div className="mt-2 rounded-xl border border-accent/40 bg-accent/10 p-3 text-center">
          <div className="text-2xl font-extrabold">{target.he}</div>
          <div dir="ltr" className="italic text-muted">
            {target.la}
          </div>
        </div>
      </div>

      {find.feedback && (
        <div
          className={`rounded-lg p-2.5 text-sm ${find.feedback.ok ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/15 text-red-700 dark:text-red-300'}`}
        >
          {find.feedback.ok ? '✔ נכון! כל הכבוד.' : `✘ זה ${clicked?.he} (${clicked?.la}). נסו שוב.`}
        </div>
      )}
      {find.revealed && <div className="rounded-lg bg-amber-500/15 p-2.5 text-sm">השריר מסומן בצהוב על המודל.</div>}

      <div className="flex gap-2">
        <button onClick={next} className="flex-1 rounded-lg bg-accent px-3 py-2 text-sm font-bold text-white">
          {find.feedback?.ok || find.revealed ? 'השריר הבא ←' : 'דלג'}
        </button>
        {!find.feedback?.ok && !find.revealed && (
          <button onClick={reveal} className="rounded-lg border border-line px-3 py-2 text-sm">
            הראה לי
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-surface-2 p-2">
          <div className="text-lg font-bold">{pct}%</div>
          דיוק בניסיון ראשון
        </div>
        <div className="rounded-lg bg-surface-2 p-2">
          <div className="text-lg font-bold">{find.streak}</div>
          רצף נוכחי
        </div>
        <div className="rounded-lg bg-surface-2 p-2">
          <div className="text-lg font-bold">{find.best}</div>
          שיא רצף
        </div>
      </div>
    </div>
  )
}
