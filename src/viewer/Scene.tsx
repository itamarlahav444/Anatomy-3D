import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { Group, PerspectiveCamera } from 'three'
import { MathUtils } from 'three'
import { useStore, visibleMuscles } from '../store'
import { AxialBones, FemurBone, FootBones, HipBone, LegBones } from './Bones'
import { MuscleMesh, type Nodes, type Updater } from './Muscle'
import { live, stepPose } from './pose'

const D = MathUtils.degToRad

/** Hip joint centre offset from the midline, knee and ankle offsets (metres). */
const HIP = [0.085, 0, 0] as const
const KNEE = [-0.005, -0.44, 0] as const
const ANKLE = [0, -0.42, 0] as const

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

function PoseDriver() {
  useFrame((_, dt) => stepPose(Math.min(dt, 0.05)), -1)
  return null
}

/** One lower limb + hemipelvis. side=1 is the subject's left (+x), side=-1 the right (mirrored). */
function Limb({ side }: { side: 1 | -1 }) {
  const root = useRef<Group>(null)
  const pelvis = useRef<Group>(null)
  const thigh = useRef<Group>(null)
  const leg = useRef<Group>(null)
  const foot = useRef<Group>(null)
  const updaters = useRef(new Set<Updater>())
  const register = useCallback((u: Updater) => {
    updaters.current.add(u)
    return () => void updaters.current.delete(u)
  }, [])

  const showSkeleton = useStore((s) => s.showSkeleton)
  const level = useStore((s) => s.level)
  const peel = useStore((s) => s.peel)
  const showMuscles = useStore((s) => s.showMuscles)
  const muscles = useMemo(() => visibleMuscles({ level, peel, showMuscles }), [level, peel, showMuscles])

  useFrame(() => {
    if (!root.current || !thigh.current || !leg.current || !foot.current) return
    const p = live.pose
    thigh.current.rotation.set(D(-p.hipFlex), D(p.hipRot), D(p.hipAbd), 'ZXY')
    leg.current.rotation.x = D(p.kneeFlex)
    foot.current.rotation.x = D(-p.ankleDorsi)
    root.current.updateMatrixWorld(true)
    const nodes: Nodes = { pelvis: pelvis.current, thigh: thigh.current, leg: leg.current, foot: foot.current }
    for (const u of updaters.current) u(root.current, nodes)
  })

  return (
    <group ref={root} scale={[side, 1, 1]}>
      <group ref={pelvis} visible={showSkeleton}>
        <HipBone />
      </group>
      <group ref={thigh} position={HIP}>
        <group visible={showSkeleton}>
          <FemurBone />
        </group>
        <group ref={leg} position={KNEE}>
          <group visible={showSkeleton}>
            <LegBones />
          </group>
          <group ref={foot} position={ANKLE}>
            <group visible={showSkeleton}>
              <FootBones />
            </group>
          </group>
        </group>
      </group>
      {muscles.map((m) => (
        <MuscleMesh key={m.id} muscle={m} side={side} register={register} />
      ))}
    </group>
  )
}

function Body() {
  const showSkeleton = useStore((s) => s.showSkeleton)
  return (
    <group position={[0, 0.95, 0]}>
      <group visible={showSkeleton}>
        <AxialBones />
      </group>
      <Limb side={1} />
      <Limb side={-1} />
    </group>
  )
}

export default function Scene() {
  const select = useStore((s) => s.select)
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0.75, 0.85, 2.25], fov: 36, near: 0.01, far: 20 }}
      onPointerMissed={(e) => {
        if (e.type === 'click' && useStore.getState().mode === 'explore') select(null)
      }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
    >
      <PoseDriver />
      <CameraRig />
      <hemisphereLight args={['#ffffff', '#5d4a3a', 0.9]} />
      <directionalLight position={[1.2, 2.4, 1.8]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-1.5, 1.2, -1.6]} intensity={0.7} />
      <Body />
      <ContactShadows position={[0, 0.0, 0]} opacity={0.35} scale={2.2} blur={2.4} far={1.2} />
      <OrbitControls makeDefault target={[0, 0.66, 0]} enableDamping minDistance={0.25} maxDistance={4} />
    </Canvas>
  )
}
