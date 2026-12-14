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
export function BottomSheet({
  snap,
  onSnap,
  peek,
  contentKey,
  children,
}: {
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
  const scroller = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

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

  // Drag starts from the handle at any size, and from anywhere on the sheet while it is peeking.
  // Capture only after the finger actually moves, so taps on buttons/inputs inside still work.
  const start = useRef<{ y: number; h: number; t: number; handle: boolean; dragging: boolean; id: number } | null>(null)
  const onDown = (e: React.PointerEvent) => {
    const handle = !!(e.target as Element).closest('[data-sheet-handle]')
    if (!handle && snap !== 'peek') return
    start.current = { y: e.clientY, h: height, t: performance.now(), handle, dragging: false, id: e.pointerId }
  }
  const onMove = (e: React.PointerEvent) => {
    const s = start.current
    if (!s) return
    if (!s.dragging) {
      if (Math.abs(s.y - e.clientY) < 6) return
      s.dragging = true
      ;(e.currentTarget as Element).setPointerCapture(s.id)
    }
    const h = s.h + (s.y - e.clientY)
    setDrag(Math.max(H.peek * 0.8, Math.min(H.full, h)))
  }
  const onUp = (e: React.PointerEvent) => {
    const s = start.current
    start.current = null
    if (!s) return
    if (!s.dragging) {
      // a tap: on the handle it cycles the size; elsewhere it is a normal tap on the content
      if (s.handle && e.type === 'pointerup') onSnap(snap === 'peek' ? 'half' : snap === 'half' ? 'full' : 'half')
      return
    }
    const dy = s.y - e.clientY
    setDrag(null)
    const v = dy / Math.max(1, performance.now() - s.t) // px/ms, positive = up
    const h = s.h + dy + v * 180
    const order: Snap[] = ['peek', 'half', 'full']
    let best: Snap = 'peek'
    for (const k of order) if (Math.abs(H[k] - h) < Math.abs(H[best] - h)) best = k
    onSnap(best)
  }

  // iOS Safari: switching touch-action / overflow on the fly can leave the list unable to scroll,
  // so the list is always scrollable and a peeking (or dragged) sheet blocks the native scroll here instead.
  const blockScroll = useRef(snap === 'peek')
  useEffect(() => {
    blockScroll.current = snap === 'peek'
  }, [snap])
  useEffect(() => {
    const el = sheet.current
    if (!el) return
    const onTouchMove = (e: TouchEvent) => {
      if (blockScroll.current || start.current?.dragging) e.preventDefault()
    }
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => el.removeEventListener('touchmove', onTouchMove)
  }, [])

  return (
    <div
      ref={sheet}
      className={`absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-2xl border-t border-line bg-surface shadow-[0_-8px_30px_rgba(0,0,0,0.18)] ${
        drag === null ? 'transition-[height] duration-300 ease-out' : ''
      }`}
      style={{ height }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div
        data-sheet-handle
        className="flex h-9 shrink-0 cursor-grab touch-none items-center justify-center"
        role="button"
        aria-label="הגדלה או הקטנה של החלונית"
      >
        <span className="h-1.5 w-12 rounded-full bg-line" />
      </div>
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        {children}
      </div>
      {/* fixed action bar that panels (e.g. a lesson's Back/Next) can portal into */}
      <div
        id="sheet-footer"
        className="shrink-0 border-t border-line px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] empty:hidden"
      />
    </div>
  )
}
