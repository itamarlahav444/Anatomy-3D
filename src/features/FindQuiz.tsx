import { DEPTH_LABEL, MUSCLE_BY_ID } from '../data'
import { STUDY_LEVELS } from '../data/studyLevels'
import { bag, findPool, useStore } from '../store'
import { NameBlock } from './Names'

/** "Find the muscle" mode: the user must locate the named muscle on the 3D model. */
export function FindQuiz() {
  const find = useStore((s) => s.find)
  const next = useStore((s) => s.nextFindTarget)
  const reveal = useStore((s) => s.revealFind)
  const target = find.targetId ? MUSCLE_BY_ID.get(find.targetId) : null
  const clicked = find.feedback ? MUSCLE_BY_ID.get(find.feedback.clickedId) : null
  const pct = find.attempts ? Math.round((find.score / find.attempts) * 100) : 0
  const levels = useStore((s) => s.findLevels)
  const depths = useStore((s) => s.findDepths) ?? [true, true, true]
  const setDepths = useStore((s) => s.setFindDepths)
  const setLevels = useStore((s) => s.setFindLevels)

  const levelPicker = (
    <div>
      <div className="mb-1.5 text-xs font-bold">על אילו רמות להיבחן? הרמות לפי סדר השיעורים, ואפשר לבחור כמה</div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {STUDY_LEVELS.map(({ he }, i) => {
          const on = !!levels[i]
          const [num, name] = he.split(' · ')
          const count = findPool(
            [0, 1, 2, 3].map((k) => k === i),
            depths,
          ).length
          return (
            <button
              key={he}
              aria-pressed={on}
              onClick={() => {
                const next = [0, 1, 2, 3, 4].map((k) => (k === i ? !on : !!levels[k])) as [
                  boolean,
                  boolean,
                  boolean,
                  boolean,
                  boolean,
                ]
                if (next.some(Boolean)) setLevels(next)
              }}
              className={`flex min-h-12 flex-col items-center justify-center rounded-lg border px-1 text-center leading-tight ${
                on ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'
              }`}
            >
              <span className="text-sm font-bold">
                {on ? '✓ ' : ''}
                {num}
              </span>
              <span className="text-[11px]">{name}</span>
              <span className="text-[10px] opacity-70">{count} שרירים</span>
            </button>
          )
        })}
      </div>
      <div className="mb-1.5 mt-3 text-xs font-bold">ובאילו שכבות?</div>
      <div className="grid grid-cols-3 gap-1.5">
        {(['Superficial · שטחי', 'Intermediate · ביניים', 'Deep · עמוק'] as const).map((t, i) => {
          const on = depths[i]
          const [la, he] = t.split(' · ')
          const count = findPool(
            levels,
            [0, 1, 2].map((k) => k === i),
          ).length
          return (
            <button
              key={t}
              aria-pressed={on}
              onClick={() => {
                const next = [0, 1, 2].map((k) => (k === i ? !on : depths[k])) as [boolean, boolean, boolean]
                if (next.some(Boolean)) setDepths(next)
              }}
              className={`flex min-h-12 flex-col items-center justify-center rounded-lg border px-1 text-center leading-tight ${
                on ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'
              }`}
            >
              <span className="text-sm font-bold">
                {on ? '✓ ' : ''}
                {he}
              </span>
              <span dir="ltr" className="text-[11px] italic">
                {la}
              </span>
              <span className="text-[10px] opacity-70">{count} שרירים</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  if (!target)
    return (
      <div className="space-y-2">
        {levelPicker}
        <p className="text-sm text-muted">אין שרירים בשילוב הזה של רמה ושכבה. בחרו עוד רמה או שכבה.</p>
      </div>
    )

  const done = find.feedback?.ok || find.revealed
  return (
    <div className="space-y-3">
      {levelPicker}
      <div className="flex items-center gap-3 rounded-xl border border-accent/40 bg-accent/10 p-3">
        <div className="min-w-0 flex-1">
          <div className="flex justify-between text-xs font-bold text-muted">
            <span>🎯 הקישו על:</span>
            {bag.total > 1 && (
              <span className="font-normal">
                {bag.total - bag.ids.length} מתוך {bag.total} בסבב
              </span>
            )}
          </div>
          <NameBlock item={target} size="lg" />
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
          {find.feedback.ok ? '✔ נכון! כל הכבוד.' : `✘ זה ${clicked?.la} (${clicked?.he}). נסו שוב.`}
        </div>
      )}
      {find.revealed && (
        <div className="rounded-lg bg-amber-500/15 p-2.5 text-sm">
          השריר מסומן בצהוב, וכל השאר שקופים כדי שיהיה אפשר לראות אותו.
        </div>
      )}
      {!done && target.depth > 1 && (
        <p className="text-xs text-muted">
          שריר {DEPTH_LABEL[target.depth]}: השכבות שמעליו קולפו, והוא חשוף עכשיו. סובבו את המודל כדי למצוא אותו.
        </p>
      )}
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
    </div>
  )
}
