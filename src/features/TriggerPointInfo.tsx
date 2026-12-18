import { triggerPointOf } from '../data/triggerPoints'

/** The muscle's common trigger point and where it refers pain, when the muscle has one in the data. */
export function TriggerPointInfo({ id }: { id: string }) {
  const tp = triggerPointOf(id)
  if (!tp) return null
  return (
    <div className="space-y-1 text-sm leading-snug">
      <div>
        <span dir="ltr" className="font-bold">
          Trigger point
        </span>{' '}
        <span className="text-muted">איפה:</span> {tp.where}
      </div>
      <div>
        <span dir="ltr" className="font-bold">
          Referred pain
        </span>{' '}
        <span className="text-muted">מקרין אל:</span> {tp.refers}
      </div>
      {tp.note && <div className="text-xs text-muted">{tp.note}</div>}
    </div>
  )
}
