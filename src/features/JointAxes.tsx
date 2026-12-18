import { JOINTS, jointActions, PLANES } from '../data/jointActions'

/** Per joint the muscle crosses: the joint (Latin first), then each movement with its plane and axis. */
export function JointAxes({ id }: { id: string }) {
  const acts = jointActions(id)
  if (!acts.length)
    return <p className="text-xs text-muted">השריר הזה לא מניע מפרק (שריר הבעה, נשימה, בליעה או דחיסת בטן).</p>
  return (
    <div className="space-y-2">
      {acts.length > 1 && <p className="text-xs text-muted">פועל על {acts.length} מפרקים:</p>}
      {acts.map(({ joint, moves }) => {
        const j = JOINTS[joint]
        return (
          <div key={joint} className="rounded-lg border border-line px-2.5 py-1.5">
            <div dir="ltr" className="text-right font-latin text-base font-bold italic leading-tight">
              {j.la}
            </div>
            <div className="text-xs text-muted">
              <span dir="ltr">{j.en}</span> · {j.he} · {j.type}
            </div>
            <ul className="mt-1 space-y-1">
              {moves.map((mv) => {
                const p = mv.plane && PLANES[mv.plane]
                return (
                  <li key={mv.en} className="text-sm leading-snug">
                    <span dir="ltr" className="font-bold">
                      {mv.en}
                    </span>{' '}
                    <span className="text-muted">{mv.he}</span>
                    <div className="text-xs">
                      {p ? (
                        <>
                          <span dir="ltr">{p.la}</span> · {p.he} · <span className="text-accent">{p.axisHe}</span>
                        </>
                      ) : (
                        <span className="text-muted">תנועה משולבת, בלי מישור אחד</span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
      {acts.some((a) => a.joint === 'thumb') && (
        <p className="text-xs text-muted">
          האגודל מסובב בכ-90° משאר האצבעות, ולכן אצלו כפיפה ופשיטה הן במישור הפרונטלי, והרחקה וקירוב במישור הסגיטלי.
        </p>
      )}
    </div>
  )
}
