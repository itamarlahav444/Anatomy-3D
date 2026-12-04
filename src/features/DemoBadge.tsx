import { useEffect, useState } from 'react'
import { demoMovement } from '../data/motions'
import { useStore } from '../store'
import { live } from '../viewer/pose'

const STYLE: Record<string, string> = {
  concentric: 'bg-orange-500 text-white',
  eccentric: 'bg-sky-600 text-white',
  hold: 'bg-surface text-fg',
  rest: 'bg-surface text-muted',
}

/**
 * Floating label over the 3D view while a muscle demo plays: names the joint movement happening right now
 * and whether the muscle is shortening (concentric) or lengthening under control (eccentric).
 */
export function DemoBadge() {
  const motion = useStore((s) => (s.mode !== 'exercise' ? s.demo?.motion : undefined))
  const [phase, setPhase] = useState('')
  useEffect(() => {
    if (!motion) return
    const t = setInterval(() => setPhase(live.phase), 80)
    return () => clearInterval(t)
  }, [motion])
  if (!motion || !phase) return null
  const mv = demoMovement(motion, phase)
  return (
    <div className={`pointer-events-none rounded-xl px-3 py-1.5 text-center shadow-lg transition-colors ${STYLE[phase] ?? STYLE.rest}`}>
      {mv ? (
        <>
          <div className="text-[15px] font-extrabold leading-tight">
            {phase === 'eccentric' && <span className="font-medium">חזרה: </span>}
            <span dir="ltr">{mv.la}</span> <span className="text-sm font-medium">· {mv.he}</span>
          </div>
          <div className="text-[11px] opacity-90">
            {phase === 'concentric' ? 'קונצנטרי: השריר מתקצר' : 'אקסצנטרי: השריר מתארך בשליטה'}
          </div>
        </>
      ) : (
        <div className="text-sm font-bold">{phase === 'hold' ? 'החזקה (איזומטרי)' : 'מנוחה'}</div>
      )}
    </div>
  )
}
