import type { ThreeEvent } from '@react-three/fiber'
import { useState, type ReactNode } from 'react'
import { DoubleSide } from 'three'
import { useStore } from '../store'
import { staticTube, type Profile } from './tube'

type V3 = [number, number, number]

const BONE_COLOR = '#e9dfc7'
const SHAFT: Profile = [
  [0, 1.25],
  [0.12, 0.85],
  [0.5, 0.72],
  [0.88, 0.9],
  [1, 1.3],
]

function useBoneHandlers(id: string) {
  const select = useStore((s) => s.select)
  const hover = useStore((s) => s.hover)
  return {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (e.delta > 4) return
      e.stopPropagation()
      if (useStore.getState().mode === 'find') return
      select({ kind: 'bone', id })
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      if (e.pointerType === 'mouse') hover(`bone:${id}`)
    },
    onPointerOut: () => hover(null),
  }
}

function BoneMaterial({ id }: { id: string }) {
  const selected = useStore((s) => s.selected?.kind === 'bone' && s.selected.id === id)
  const hovered = useStore((s) => s.hovered === `bone:${id}`)
  return (
    <meshStandardMaterial
      color={BONE_COLOR}
      roughness={0.62}
      metalness={0}
      emissive={selected ? '#3a6fd8' : hovered ? '#6b5a30' : '#000000'}
      emissiveIntensity={selected ? 0.55 : 0.35}
      side={DoubleSide}
    />
  )
}

/** A bone made of several primitive parts that act as one clickable object. */
function BoneGroup({ id, children }: { id: string; children: ReactNode }) {
  const h = useBoneHandlers(id)
  return (
    <group {...h} userData={{ bone: id }}>
      {children}
    </group>
  )
}

function Tube({ id, points, radius, profile = SHAFT, hint = [1, 0, 0], width, depth }: {
  id: string
  points: V3[]
  radius: number
  profile?: Profile
  hint?: V3
  width?: number
  depth?: number
}) {
  const [geo] = useState(() => staticTube(points, { radius, profile, width, depth, tendon: [0, 1] }, hint))
  return (
    <mesh geometry={geo} castShadow>
      <BoneMaterial id={id} />
    </mesh>
  )
}

function Blob({ id, position, radius, scale = [1, 1, 1], rotation = [0, 0, 0] }: {
  id: string
  position: V3
  radius: number
  scale?: V3
  rotation?: V3
}) {
  return (
    <mesh position={position} scale={scale} rotation={rotation} castShadow>
      <sphereGeometry args={[radius, 20, 14]} />
      <BoneMaterial id={id} />
    </mesh>
  )
}

/** Left hip bone (os coxae) in pelvis frame. Mirrored for the right side. */
export function HipBone() {
  const id = 'hip_bone'
  return (
    <BoneGroup id={id}>
      {/* iliac wing: a thin curved plate facing anterolaterally */}
      <Blob id={id} position={[0.105, 0.115, -0.015]} radius={1} scale={[0.012, 0.072, 0.075]} rotation={[0, -0.55, -0.28]} />
      {/* iliac crest rim */}
      <Tube
        id={id}
        points={[
          [0.125, 0.09, 0.062],
          [0.14, 0.15, 0.035],
          [0.125, 0.185, -0.03],
          [0.085, 0.165, -0.075],
          [0.055, 0.12, -0.085],
        ]}
        radius={0.008}
        profile={[
          [0, 1],
          [1, 1],
        ]}
      />
      {/* body of ilium to acetabulum */}
      <Tube id={id} points={[[0.09, 0.0, 0.0], [0.098, 0.06, -0.01], [0.105, 0.1, -0.02]]} radius={0.022} />
      {/* acetabulum rim */}
      <Blob id={id} position={[0.088, 0.0, 0.0]} radius={0.03} scale={[0.8, 1, 1]} />
      <Blob id={id} position={[0.125, 0.09, 0.062]} radius={0.009} />
      <Blob id={id} position={[0.105, 0.045, 0.05]} radius={0.007} />
      {/* ischium down to the tuberosity */}
      <Tube id={id} points={[[0.08, -0.01, -0.03], [0.068, -0.05, -0.036], [0.056, -0.078, -0.03]]} radius={0.014} />
      <Blob id={id} position={[0.056, -0.078, -0.03]} radius={0.015} scale={[0.9, 1.1, 1]} />
      {/* ischiopubic ramus */}
      <Tube
        id={id}
        points={[[0.055, -0.08, -0.022], [0.04, -0.078, 0.015], [0.02, -0.05, 0.05]]}
        radius={0.008}
        profile={[[0, 1], [1, 1]]}
      />
      {/* superior pubic ramus */}
      <Tube
        id={id}
        points={[[0.08, 0.002, 0.03], [0.05, -0.012, 0.055], [0.012, -0.028, 0.062]]}
        radius={0.01}
        profile={[[0, 1.2], [1, 1]]}
      />
      {/* pubic body (symphysis side) */}
      <Blob id={id} position={[0.01, -0.04, 0.058]} radius={0.016} scale={[0.55, 1.35, 0.8]} />
      {/* sacroiliac contact */}
      <Blob id={id} position={[0.048, 0.1, -0.085]} radius={0.022} scale={[0.6, 1.3, 0.8]} />
    </BoneGroup>
  )
}

/** Sacrum, coccyx and lumbar spine (midline). */
export function AxialBones() {
  const vertebrae = [0, 1, 2, 3, 4]
  return (
    <>
      <BoneGroup id="sacrum">
        <Tube
          id="sacrum"
          points={[[0, 0.135, -0.07], [0, 0.07, -0.092], [0, 0.0, -0.1], [0, -0.04, -0.085]]}
          radius={0.05}
          profile={[[0, 1], [0.6, 0.65], [1, 0.2]]}
          width={1}
          depth={0.32}
        />
      </BoneGroup>
      <BoneGroup id="lumbar">
        {vertebrae.map((i) => {
          const y = 0.175 + i * 0.045
          return (
            <group key={i} position={[0, y, -0.045]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.024, 0.024, 0.03, 20]} />
                <BoneMaterial id="lumbar" />
              </mesh>
              <mesh position={[0, 0.0, -0.045]} castShadow>
                <boxGeometry args={[0.008, 0.022, 0.04]} />
                <BoneMaterial id="lumbar" />
              </mesh>
              <mesh position={[0, 0.002, -0.025]} castShadow>
                <boxGeometry args={[0.085, 0.008, 0.01]} />
                <BoneMaterial id="lumbar" />
              </mesh>
              <mesh position={[0, -0.0225, 0]}>
                <cylinderGeometry args={[0.022, 0.022, 0.012, 20]} />
                <meshStandardMaterial color="#9fb4c9" roughness={0.8} />
              </mesh>
            </group>
          )
        })}
      </BoneGroup>
    </>
  )
}

/** Left femur in thigh frame (origin = femoral head centre). */
export function FemurBone() {
  const id = 'femur'
  return (
    <BoneGroup id={id}>
      <Blob id={id} position={[0, 0, 0]} radius={0.023} />
      <Tube id={id} points={[[0.005, -0.004, 0], [0.03, -0.03, -0.004], [0.052, -0.055, -0.006]]} radius={0.014} profile={[[0, 1], [1, 1.15]]} />
      <Blob id={id} position={[0.064, -0.035, -0.008]} radius={0.019} scale={[0.85, 1.25, 1]} />
      <Blob id={id} position={[0.028, -0.078, -0.016]} radius={0.009} />
      <Tube
        id={id}
        points={[[0.055, -0.05, -0.004], [0.036, -0.2, 0.008], [0.016, -0.35, 0.004], [0.0, -0.41, -0.004]]}
        radius={0.016}
      />
      <Blob id={id} position={[0.022, -0.425, -0.008]} radius={0.022} scale={[0.95, 1, 1.35]} />
      <Blob id={id} position={[-0.024, -0.425, -0.008]} radius={0.023} scale={[0.95, 1, 1.35]} />
    </BoneGroup>
  )
}

/** Tibia, fibula, patella and patellar ligament in leg frame (origin = knee centre). */
export function LegBones() {
  const [patellarLigament] = useState(
    () =>
      staticTube(
        [
          [0, 0.008, 0.045],
          [0, -0.03, 0.042],
          [0, -0.07, 0.034],
        ],
        { radius: 0.009, width: 1.4, depth: 0.5, profile: [[0, 1], [1, 0.9]], tendon: [1, 0] },
      ),
  )
  return (
    <>
      <BoneGroup id="tibia">
        <mesh position={[0, -0.022, -0.004]} scale={[1, 1, 0.75]} castShadow>
          <cylinderGeometry args={[0.04, 0.032, 0.03, 28]} />
          <BoneMaterial id="tibia" />
        </mesh>
        <Tube id="tibia" points={[[0, -0.03, -0.004], [0.002, -0.2, 0.006], [-0.004, -0.4, 0]]} radius={0.019} profile={[[0, 1.4], [0.2, 0.9], [0.7, 0.75], [1, 1.15]]} />
        <Blob id="tibia" position={[0, -0.07, 0.026]} radius={0.01} scale={[1, 1.4, 0.8]} />
        <Blob id="tibia" position={[-0.02, -0.418, 0.0]} radius={0.012} scale={[0.8, 1.3, 1]} />
      </BoneGroup>
      <BoneGroup id="fibula">
        <Tube id="fibula" points={[[0.042, -0.035, -0.016], [0.037, -0.2, -0.012], [0.031, -0.415, -0.008]]} radius={0.008} profile={[[0, 1.2], [0.5, 0.85], [1, 1.2]]} />
        <Blob id="fibula" position={[0.042, -0.036, -0.016]} radius={0.012} />
        <Blob id="fibula" position={[0.031, -0.428, -0.008]} radius={0.012} scale={[0.8, 1.4, 1]} />
      </BoneGroup>
      <BoneGroup id="patella">
        <Blob id="patella" position={[0, 0.032, 0.05]} radius={0.022} scale={[1, 1.15, 0.5]} />
      </BoneGroup>
      <mesh geometry={patellarLigament}>
        <meshStandardMaterial vertexColors roughness={0.5} side={DoubleSide} />
      </mesh>
    </>
  )
}

/** Simplified foot skeleton in ankle frame. */
export function FootBones() {
  const id = 'foot'
  const metatarsals: [number, number][] = [
    [-0.024, 0.0105],
    [-0.01, 0.0075],
    [0.004, 0.007],
    [0.017, 0.0065],
    [0.03, 0.007],
  ]
  return (
    <BoneGroup id={id}>
      <Blob id={id} position={[0, -0.02, 0]} radius={0.022} scale={[1, 0.8, 1.25]} />
      <Blob id={id} position={[0.004, -0.042, -0.032]} radius={0.024} scale={[0.85, 0.85, 1.55]} />
      <Blob id={id} position={[-0.004, -0.035, 0.045]} radius={0.025} scale={[1.35, 0.6, 0.9]} />
      {metatarsals.map(([x, r], i) => (
        <Tube
          key={i}
          id={id}
          points={[[x * 0.8, -0.04, 0.065], [x, -0.055, 0.12], [x * 1.1, -0.065, 0.152 - i * 0.008]]}
          radius={r}
          profile={[[0, 1.2], [0.5, 0.8], [1, 1.2]]}
        />
      ))}
    </BoneGroup>
  )
}
