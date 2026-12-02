import { ContactShadows, OrbitControls, useProgress } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import type { PerspectiveCamera } from 'three'
import { useStore } from '../store'
import { RealBody } from './RealBody'

/** Camera reset + keeps the model centred in the part of the canvas not covered by the bottom sheet. */
function CameraRig() {
  const controls = useThree((s) => s.controls) as unknown as { reset: () => void } | null
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)
  const tick = useStore((s) => s.cameraResetTick)
  const offset = useRef(0)
  useEffect(() => {
    if (tick) controls?.reset()
  }, [tick, controls])
  useFrame((_, dt) => {
    const target = Math.min(useStore.getState().sheetInset, size.height * 0.7)
    if (Math.abs(target - offset.current) < 0.5 && camera.view?.enabled === target > 0) return
    offset.current += (target - offset.current) * (1 - Math.exp(-10 * dt))
    if (Math.abs(target - offset.current) < 0.5) offset.current = target
    const o = offset.current
    if (o < 0.5) camera.clearViewOffset()
    else {
      // shrink the virtual view to the uncovered height (zooming out) and pin it to the top,
      // so the whole model fits and is centred in the visible area above the sheet
      const k = (size.height - o) / size.height
      camera.setViewOffset(size.width * k, size.height * k, (size.width * k - size.width) / 2, 0, size.width, size.height)
    }
  })
  return null
}

function LoadingOverlay() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center">
      <div className="rounded-xl bg-surface/90 px-4 py-3 text-center text-sm shadow">
        <div>טוען מודל אנטומי מלא…</div>
        <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}

export default function Scene() {
  const select = useStore((s) => s.select)
  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0.9, 1.15, 2.9], fov: 36, near: 0.01, far: 30 }}
        onPointerMissed={(e) => {
          if (e.type === 'click' && useStore.getState().mode === 'explore') select(null)
        }}
        gl={{ antialias: true }}
      >
        <hemisphereLight args={['#ffffff', '#5d4a3a', 1.0]} />
        <directionalLight position={[1.5, 3, 2.5]} intensity={1.8} />
        <directionalLight position={[-2, 1.5, -2]} intensity={0.8} />
        <directionalLight position={[0, -1, 2]} intensity={0.25} />
        <Suspense fallback={null}>
          <RealBody />
          <ContactShadows position={[0, 0.005, 0]} opacity={0.3} scale={2.4} blur={2.4} far={1.5} frames={1} />
        </Suspense>
        <CameraRig />
        <OrbitControls makeDefault target={[0, 0.9, 0]} enableDamping minDistance={0.2} maxDistance={6} />
      </Canvas>
      <LoadingOverlay />
    </div>
  )
}
