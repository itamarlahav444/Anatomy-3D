import { DEPTH_LABEL, MUSCLE_BY_ID } from '../data'
import { STUDY_LEVELS } from '../data/studyLevels'
import { bag, findPool, useStore } from '../store'
import { useState } from 'react'
import { checkName, type NameCheck } from './nameAnswer'
import { NameBlock } from './Names'
import { WeakBanner, WeakMuscles } from './WeakMuscles'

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
  const type = useStore((s) => s.findType) ?? 'find'
  const setType = useStore((s) => s.setFindType)
  const answer = useStore((s) => s.answerFind)
  const weakOnly = useStore((s) => s.findWeak) ?? false
  const setWeak = useStore((s) => s.setFindWeak)
  const [typed, setTyped] = useState('')
  const [check, setCheck] = useState<NameCheck | null>(null)
  const [shownFor, setShownFor] = useState<string | null>(null)
  // a new question clears the answer box
  if (shownFor !== find.targetId) {
    setShownFor(find.targetId)
    setTyped('')
    setCheck(null)
  }

  const typePicker = (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1">
      {(
        [
          ['find', 'מצאו את השריר'],
          ['name', 'כתבו את השם'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          aria-pressed={type === id}
          onClick={() => type !== id && setType(id)}
          className={`min-h-10 rounded-lg text-sm font-bold ${type === id ? 'bg-surface text-accent shadow' : 'text-muted'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )

  const levelPicker = weakOnly ? (
    <WeakBanner />
  ) : (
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
              <span dir="ltr" className="text-[11px] font-latin italic">
                {la}
              </span>
              <span className="text-[10px] opacity-70">{count} שרירים</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  if (!target && weakOnly)
    return (
      <div className="space-y-3">
        {typePicker}
        <div className="space-y-2 rounded-xl bg-emerald-500/10 p-4 text-center">
          <p className="font-bold">אין יותר שרירים חלשים ברשימה</p>
          <p className="text-sm text-muted">עניתם נכון על כולם פעמיים ברצף.</p>
          <button
            onClick={() => setWeak(false)}
            className="min-h-12 w-full rounded-xl bg-accent px-4 font-bold text-surface"
          >
            חזרה למבחן על כל השרירים
          </button>
        </div>
      </div>
    )

  if (!target)
    return (
      <div className="space-y-2">
        {typePicker}
        {levelPicker}
        <p className="text-sm text-muted">אין שרירים בשילוב הזה של רמה ושכבה. בחרו עוד רמה או שכבה.</p>
      </div>
    )

  const done = find.feedback?.ok || find.revealed

  if (type === 'name') {
    const submit = () => {
      if (done || !typed.trim()) return
      const c = checkName(target, typed)
      setCheck(c)
      answer(c.ok ? target.id : c.ok === false && c.other ? c.other.id : '__typed__')
    }
    const round = bag.total > 1 ? `${bag.total - bag.ids.length} מתוך ${bag.total} בסבב` : ''
    return (
      <div className="space-y-3">
        <div data-peek-end className="space-y-3">
          <div className="space-y-2 rounded-xl border border-accent/40 bg-accent/10 p-3">
            <div className="flex justify-between text-xs font-bold text-muted">
              <span>איך קוראים לשריר שמסומן בצהוב?</span>
              <span className="font-normal">{round}</span>
            </div>
            {done ? (
              <NameBlock item={target} size="lg" />
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  submit()
                }}
                className="flex gap-2"
              >
                <input
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  dir="auto"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  placeholder="בלטינית, באנגלית או בעברית"
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-base"
                />
                <button
                  type="submit"
                  className="min-h-11 shrink-0 rounded-lg bg-accent px-4 text-sm font-bold text-surface"
                >
                  בדיקה
                </button>
              </form>
            )}
          </div>

          {check && (
            <div
              className={`rounded-lg p-2.5 text-sm ${check.ok ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/15 text-red-700 dark:text-red-300'}`}
            >
              {check.ok
                ? check.exact
                  ? '✔ נכון! כל הכבוד.'
                  : `✔ נכון, עם טעות כתיב קטנה. הכתיב הנכון: ${target.la}`
                : check.vague
                  ? 'כמעט: זה שם של קבוצה. כתבו את השם של השריר הזה בדיוק.'
                  : check.other
                    ? `✘ ${check.other.la} (${check.other.he}) הוא שריר אחר. נסו שוב.`
                    : '✘ לא נכון. נסו שוב.'}
            </div>
          )}
          <div className="flex gap-2">
            {!done && (
              <button onClick={reveal} className="min-h-11 flex-1 rounded-lg border border-line text-sm">
                הראו לי את התשובה
              </button>
            )}
            <button
              onClick={next}
              className={`min-h-11 flex-1 rounded-lg text-sm font-bold ${done ? 'bg-accent text-surface' : 'border border-line'}`}
            >
              {done ? 'הבא ←' : 'דלג'}
            </button>
          </div>
        </div>
        {typePicker}
        {levelPicker}
        <p className="text-xs text-muted">אפשר לכתוב שם לטיני, אנגלי או עברי, וגם כינוי כמו Lats או Quads.</p>
        {!weakOnly && <WeakMuscles />}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div data-peek-end className="space-y-3">
        <div className="flex items-center gap-3 rounded-xl border border-accent/40 bg-accent/10 p-3">
          <div className="min-w-0 flex-1">
            <div className="flex justify-between text-xs font-bold text-muted">
              <span>הקישו על:</span>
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
            className={`min-h-11 shrink-0 rounded-lg px-4 text-sm font-bold ${done ? 'bg-accent text-surface' : 'border border-line bg-surface'}`}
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
      </div>
      {!done && (
        <button onClick={reveal} className="min-h-11 w-full rounded-lg border border-line text-sm">
          הראו לי איפה הוא
        </button>
      )}

      {typePicker}
      {levelPicker}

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
      {!weakOnly && <WeakMuscles />}
    </div>
  )
}
