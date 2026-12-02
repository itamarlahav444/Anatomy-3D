import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useStore } from '../store'

export type Snap = 'peek' | 'half' | 'full'

function heights(peek: number) {
  const vh = window.innerHeight
  return { peek, half: Math.round(vh * 0.5), full: Math.round(vh * 0.86) }
}

/**
 * Mobile bottom sheet over the 3D canvas, with three snap points.
 * Drag the handle (or tap it) to resize. Reports its height so the camera can keep the model centred above it.
 */
export function BottomSheet({ snap, onSnap, peek, contentKey, children }: {
  snap: Snap
  onSnap: (s: Snap) => void
  peek: number
  /** Scroll back to the top whenever this changes (e.g. a different muscle). */
  contentKey?: string
  children: ReactNode
}) {
  const setSheetInset = useStore((s) => s.setSheetInset)
  const [drag, setDrag] = useState<number | null>(null)
  const [vh, setVh] = useState(() => window.innerHeight)
  const start = useRef<{ y: number; h: number; t: number } | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const H = heights(peek)
  void vh // re-render on viewport changes
  const height = drag ?? H[snap]

  useEffect(() => {
    // while dragging, keep the model still; re-centre once the sheet settles
    if (drag === null) setSheetInset(H[snap])
  }, [drag, snap, H.peek, H.half, H.full, setSheetInset]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => setSheetInset(0), [setSheetInset])

  useEffect(() => {
    if (snap === 'peek') scroller.current?.scrollTo({ top: 0 })
  }, [snap])
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [contentKey])

  const onDown = (e: React.PointerEvent) => {
    ;(e.target as Element).setPointerCapture(e.pointerId)
    start.current = { y: e.clientY, h: height, t: performance.now() }
  }
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return
    const h = start.current.h + (start.current.y - e.clientY)
    setDrag(Math.max(H.peek * 0.8, Math.min(H.full, h)))
  }
  const onUp = (e: React.PointerEvent) => {
    const s = start.current
    start.current = null
    if (!s) return
    const dy = s.y - e.clientY
    setDrag(null)
    if (Math.abs(dy) < 6) {
      onSnap(snap === 'peek' ? 'half' : snap === 'half' ? 'full' : 'half')
      return
    }
    const v = dy / Math.max(1, performance.now() - s.t) // px/ms, positive = up
    const h = s.h + dy + v * 180
    const order: Snap[] = ['peek', 'half', 'full']
    let best: Snap = 'peek'
    for (const k of order) if (Math.abs(H[k] - h) < Math.abs(H[best] - h)) best = k
    onSnap(best)
  }

  return (
    <div
      className={`absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-2xl border-t border-line bg-surface shadow-[0_-8px_30px_rgba(0,0,0,0.18)] ${
        drag === null ? 'transition-[height] duration-300 ease-out' : ''
      }`}
      style={{ height }}
    >
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="flex h-7 shrink-0 cursor-grab touch-none items-center justify-center"
        role="button"
        aria-label="הגדלה או הקטנה של החלונית"
      >
        <span className="h-1.5 w-12 rounded-full bg-line" />
      </div>
      <div
        ref={scroller}
        className={`min-h-0 flex-1 overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${snap === 'peek' && drag === null ? 'overflow-hidden' : 'overflow-y-auto'}`}
      >
        {children}
      </div>
      {/* fixed action bar that panels (e.g. a lesson's Back/Next) can portal into */}
      <div id="sheet-footer" className="shrink-0 border-t border-line px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] empty:hidden" />
    </div>
  )
}
