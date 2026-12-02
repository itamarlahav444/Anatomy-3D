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

  const done = find.feedback?.ok || find.revealed
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-xl border border-accent/40 bg-accent/10 p-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-muted">🎯 הקישו על:</div>
          <div className="truncate text-xl font-extrabold leading-tight">{target.he}</div>
          <div dir="ltr" className="truncate text-left text-sm italic text-muted">
            {target.la}
          </div>
        </div>
        <button
          onClick={next}
          className={`min-h-11 shrink-0 rounded-lg px-4 text-sm font-bold ${done ? 'bg-accent text-white' : 'border border-line bg-surface'}`}
        >
          {done ? 'הבא ←' : 'דלג'}
        </button>
      </div>

      {find.feedback && (
        <div
          className={`rounded-lg p-2.5 text-sm ${find.feedback.ok ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/15 text-red-700 dark:text-red-300'}`}
        >
          {find.feedback.ok ? '✔ נכון! כל הכבוד.' : `✘ זה ${clicked?.he} (${clicked?.la}). נסו שוב.`}
        </div>
      )}
      {find.revealed && <div className="rounded-lg bg-amber-500/15 p-2.5 text-sm">השריר מסומן בצהוב על המודל.</div>}
      {!done && (
        <button onClick={reveal} className="min-h-11 w-full rounded-lg border border-line text-sm">
          הראו לי איפה הוא
        </button>
      )}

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
      <p className="text-xs text-muted">אפשר לסובב את המודל ולקלף שכבות (☰) כדי להגיע לשרירים עמוקים.</p>
    </div>
  )
}
