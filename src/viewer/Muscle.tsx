import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Color, DoubleSide, MeshStandardMaterial, Vector3, type Mesh, type Object3D } from 'three'
import type { Muscle } from '../data/types'
import { useStore } from '../store'
import { MUSCLE_SHAPES, type MusclePart, type Segment } from './muscleShapes'
import { live } from './pose'
import { createTube, updateTube } from './tube'

export type Nodes = Record<Segment, Object3D | null>
export type Updater = (root: Object3D, nodes: Nodes) => void

const _p = new Vector3()
const _q = new Vector3()

function anchorToRoot(root: Object3D, node: Object3D, x: number, y: number, z: number, out: Vector3) {
  out.set(x, y, z)
  node.localToWorld(out)
  return root.worldToLocal(out)
}

type Visual = 'normal' | 'selected' | 'dim' | 'ghost' | 'correct' | 'wrong' | 'reveal'

function useVisual(id: string): { visual: Visual; hovered: boolean } {
  const key = useStore((s) => {
    const r = visualOf(s, id)
    return `${r.visual}|${r.hovered ? 1 : 0}`
  })
  const [visual, h] = key.split('|')
  return { visual: visual as Visual, hovered: h === '1' }
}

function visualOf(s: ReturnType<typeof useStore.getState>, id: string): { visual: Visual; hovered: boolean } {
  {
    const hovered = s.hovered === id
    if (s.mode === 'find') {
      const f = s.find
      if (f.feedback?.clickedId === id) return { visual: f.feedback.ok ? 'correct' : 'wrong', hovered }
      if (f.revealed && f.targetId === id) return { visual: 'reveal', hovered }
      return { visual: 'normal', hovered }
    }
    if (!s.selected) return { visual: 'normal', hovered }
    if (s.selected.kind === 'muscle' && s.selected.id === id) return { visual: 'selected', hovered }
    return { visual: s.ghost ? 'ghost' : 'dim', hovered }
  }
}

const EMISSIVE: Record<Visual, [string, number]> = {
  normal: ['#000000', 0],
  selected: ['#ffb020', 0.45],
  dim: ['#000000', 0],
  ghost: ['#000000', 0],
  correct: ['#22c55e', 0.7],
  wrong: ['#ef4444', 0.7],
  reveal: ['#ffb020', 0.6],
}

const NO_PARTS: MusclePart[] = []

export function MuscleMesh({ muscle, side, register }: {
  muscle: Muscle
  side: 1 | -1
  register: (u: Updater) => () => void
}) {
  const parts = MUSCLE_SHAPES[muscle.id] ?? NO_PARTS
  const { visual, hovered } = useVisual(muscle.id)

  const geos = useMemo(
    () => parts.map((p) => createTube({ ...p.style, color: p.style.color ?? muscle.color })),
    [parts, muscle.color],
  )
  const [material] = useState(
    () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, side: DoubleSide }),
  )
  const restLength = useRef<number | null>(null)

  useEffect(() => {
    const [em, ei] = EMISSIVE[visual]
    material.emissive = new Color(em)
    material.emissiveIntensity = hovered && visual === 'normal' ? 0.25 : ei
    if (hovered && visual === 'normal') material.emissive.set('#ffcc66')
    material.color.set(visual === 'dim' ? '#a39b95' : '#ffffff')
    material.transparent = visual === 'ghost'
    material.opacity = visual === 'ghost' ? 0.13 : 1
    material.depthWrite = visual !== 'ghost'
    material.needsUpdate = true
  }, [visual, hovered, material])

  useEffect(() => {
    const update: Updater = (root, nodes) => {
      let total = 0
      parts.forEach((part: MusclePart, i) => {
        const pts = part.path.map(([seg, x, y, z]) => {
          const node = nodes[seg]
          return node ? anchorToRoot(root, node, x, y, z, new Vector3()) : new Vector3(x, y, z)
        })
        const flatNode = nodes[part.flatOn ?? part.path[Math.floor(part.path.length / 2)][0]]
        const [fx, fy, fz] = part.flat ?? [1, 0, 0]
        let hint = _p.set(fx, fy, fz)
        if (flatNode) {
          anchorToRoot(root, flatNode, 0, 0, 0, _q)
          anchorToRoot(root, flatNode, fx, fy, fz, _p)
          hint = _p.sub(_q)
        }
        total += updateTube(geos[i], pts, hint, part.style)
      })
      if (restLength.current === null) {
        const p = live.pose
        const offNeutral = Math.abs(p.hipFlex) + Math.abs(p.hipAbd) + Math.abs(p.hipRot) + Math.abs(p.kneeFlex) + Math.abs(p.ankleDorsi)
        if (offNeutral > 1) return
        restLength.current = total
      }
      const s = useStore.getState().selected
      if (side === -1 && s?.kind === 'muscle' && s.id === muscle.id) live.lengthRatio = total / restLength.current
    }
    return register(update)
  }, [parts, geos, register, side, muscle.id])

  const select = useStore((s) => s.select)
  const hover = useStore((s) => s.hover)

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return
    e.stopPropagation()
    const st = useStore.getState()
    if (st.mode === 'find') st.answerFind(muscle.id)
    else select({ kind: 'muscle', id: muscle.id })
  }

  return (
    <group userData={{ muscle: muscle.id }}>
      {geos.map((g, i) => (
        <mesh
          key={i}
          geometry={g}
          material={material}
          castShadow={visual !== 'ghost'}
          renderOrder={visual === 'ghost' ? 2 : 0}
          onClick={onClick}
          onPointerOver={(e) => {
            e.stopPropagation()
            // touch "hover" sticks after a tap on iOS, so only highlight for a real mouse
            if (e.pointerType === 'mouse') hover(muscle.id)
          }}
          onPointerOut={() => hover(null)}
          ref={(m: Mesh | null) => {
            if (m) m.frustumCulled = false
          }}
        />
      ))}
    </group>
  )
}
