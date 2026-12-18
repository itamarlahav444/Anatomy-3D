import { useState } from 'react'
import { MASTERED_RUN, useStore, weakMuscles } from '../store'

/** "My weak muscles": the muscles answered wrong most often in the quiz, and a button to practise only them. */
export function WeakMuscles() {
  const stats = useStore((s) => s.stats)
  const setWeak = useStore((s) => s.setFindWeak)
  const [all, setAll] = useState(false)
  const weak = weakMuscles(stats)
  const shown = all ? weak : weak.slice(0, 5)

  return (
    <section className="space-y-2 rounded-xl border border-line p-3">
      <h3>
        <span className="text-base font-extrabold">השרירים החלשים שלי</span>{' '}
        {weak.length > 0 && <span className="text-sm text-muted">({weak.length})</span>}
      </h3>
      {weak.length === 0 ? (
        <p className="text-sm text-muted">
          {Object.keys(stats ?? {}).length
            ? 'אין כרגע שרירים חלשים. כל הכבוד! שריר שתטעו בו במבחן יופיע כאן.'
            : 'עוד אין כאן כלום. כל שריר שתטעו בו במבחן, או שתבקשו לראות את התשובה שלו, יופיע כאן.'}
        </p>
      ) : (
        <>
          <button
            onClick={() => setWeak(true)}
            className="min-h-12 w-full rounded-xl bg-accent px-4 font-bold text-surface"
          >
            ▶ לתרגל רק אותם ({weak.length})
          </button>
          <ol className="divide-y divide-line">
            {shown.map(({ muscle: m, stat }) => (
              <li key={m.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <div dir="ltr" lang="la" className="truncate text-right text-[15px] font-extrabold italic">
                    {m.la}
                  </div>
                  {m.en && m.en.toLowerCase() !== m.la.toLowerCase() && (
                    <div dir="ltr" lang="en" className="truncate text-right text-[11px] text-muted">
                      {m.en}
                    </div>
                  )}
                  <div className="text-xs font-medium">{m.he}</div>
                </div>
                <div className="shrink-0 text-center text-[11px] leading-tight">
                  <div className="font-bold text-red-600 dark:text-red-400">✘ {stat.wrong}</div>
                  <div className="text-muted">✔ {stat.right}</div>
                  <div
                    className="mt-0.5 flex justify-center gap-0.5"
                    aria-label={`${stat.run} מתוך ${MASTERED_RUN} נכונות ברצף`}
                  >
                    {Array.from({ length: MASTERED_RUN }, (_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 w-1.5 rounded-full ${i < stat.run ? 'bg-emerald-500' : 'bg-line'}`}
                      />
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {weak.length > 5 && (
            <button onClick={() => setAll(!all)} className="min-h-10 w-full text-sm text-accent">
              {all ? 'להציג פחות' : `להציג את כל ${weak.length}`}
            </button>
          )}
          <p className="text-xs text-muted">
            ✘ טעויות · ✔ תשובות נכונות. שריר יוצא מהרשימה אחרי {MASTERED_RUN} תשובות נכונות ברצף. ההיסטוריה נשמרת
            בטלפון.
          </p>
        </>
      )}
    </section>
  )
}

/** Replaces the level pickers while practising weak muscles. */
export function WeakBanner() {
  const stats = useStore((s) => s.stats)
  const setWeak = useStore((s) => s.setFindWeak)
  const left = weakMuscles(stats).length
  return (
    <div className="flex items-center gap-2 rounded-xl border border-amber-500/50 bg-amber-500/10 p-2.5">
      <div className="min-w-0 flex-1 text-sm">
        <div className="font-bold">מתרגלים רק שרירים חלשים</div>
        <div className="text-xs text-muted">נשארו {left} ברשימה</div>
      </div>
      <button
        onClick={() => setWeak(false)}
        className="min-h-10 shrink-0 rounded-lg border border-line bg-surface px-3 text-sm"
      >
        לכל השרירים
      </button>
    </div>
  )
}
