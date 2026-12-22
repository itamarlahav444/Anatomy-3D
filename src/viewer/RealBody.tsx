import { useGLTF } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  Color,
  DoubleSide,
  MeshStandardMaterial,
  Quaternion,
  SkinnedMesh,
  Vector3,
  Euler,
  type Bone,
  type Object3D,
} from 'three'
import { MUSCLE_BY_ID } from '../data'
import { EXERCISE_BY_ID, type Exercise } from '../data/exercises'
import { NEUTRAL_POSE } from '../data/motions'
import type { GroupId } from '../data/types'
import { defaultDepth, MANIFEST, structureIdOf, type MeshInfo } from '../data/structures'
import type { Depth } from '../data/types'
import { useStore } from '../store'
import { live, stepPose } from './pose'

export const HOME_POSITION: [number, number, number] = [0.9, 1.15, 2.9]
export const HOME_TARGET: [number, number, number] = [0, 0.9, 0]

export const MODEL_URL = `${import.meta.env.BASE_URL}models/body.glb?v=2`

type Visual = 'normal' | 'hover' | 'selected' | 'secondary' | 'ghost' | 'correct' | 'wrong' | 'reveal'

interface Entry {
  mesh: SkinnedMesh
  info: MeshInfo
  sid: string
  skind: 'muscle' | 'bone' | 'other'
  depth: Depth
  tone: string
}

const INFO = new Map(MANIFEST.meshes.map((m) => [m.node, m]))
const MUSCLE_TONES = ['#b8382f', '#a93229', '#c2453a', '#b13d33']
const BONE_COLOR = '#ece2cc'
const CONNECTIVE_COLOR = '#e4dccb'

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

const matCache = new Map<string, MeshStandardMaterial>()
function material(tone: string, visual: Visual, bone: boolean) {
  const key = `${tone}|${visual}`
  let m = matCache.get(key)
  if (m) return m
  m = new MeshStandardMaterial({ color: tone, roughness: bone ? 0.65 : 0.5, metalness: 0, side: DoubleSide })
  if (visual === 'hover') m.emissive = new Color('#ffcc66').multiplyScalar(0.28)
  if (visual === 'selected') {
    m.color.set(bone ? '#7fb2ff' : '#ffb020')
    m.emissive = new Color(bone ? '#3a6fd8' : '#ff8a00').multiplyScalar(0.45)
  }
  if (visual === 'secondary') {
    m.color.set('#f2d36b')
    m.emissive = new Color('#c9a227').multiplyScalar(0.3)
  }
  if (visual === 'reveal') m.emissive = new Color('#ffb020').multiplyScalar(0.6)
  if (visual === 'correct') m.emissive = new Color('#22c55e').multiplyScalar(0.7)
  if (visual === 'wrong') m.emissive = new Color('#ef4444').multiplyScalar(0.7)
  if (visual === 'ghost') {
    m.transparent = true
    m.opacity = bone ? 0.16 : 0.07
    m.depthWrite = false
  }
  matCache.set(key, m)
  return m
}

const noRaycast = () => {}

type Store = ReturnType<typeof useStore.getState>

function activeExercise(s: Store) {
  return s.mode === 'exercise' && s.exercise ? EXERCISE_BY_ID.get(s.exercise.id) : undefined
}

function isVisible(e: Entry, s: Store) {
  const ex = activeExercise(s)
  // highlighted exercise muscles follow the layer toggles too, so a deep worker can be seen on its own
  if (ex && (ex.primary.includes(e.sid) || ex.secondary.includes(e.sid)))
    return s.showMuscles && s.layers[e.depth - 1] !== false
  if (s.mode === 'explore' && s.selected?.id === e.sid) return true
  if (s.mode === 'learn' && s.focus?.includes(e.sid)) return true
  if (e.skind === 'bone' || e.info.kind === 'bone') return s.showSkeleton
  // the find quiz picks from every layer, so it shows them all and see-throughs whatever covers the target
  if (s.mode === 'find') {
    const f = s.find
    if (f.targetId === e.sid) return true
    // a deeper target: the layers above it are peeled away (hidden), like the layer toggles in ☰
    const target = f.targetId && !f.revealed ? MUSCLE_BY_ID.get(f.targetId) : null
    if (target && e.info.kind === 'muscle' && e.depth < target.depth) return false
    return s.showMuscles
  }
  return s.showMuscles && s.layers[e.depth - 1]
}

function visualOf(e: Entry, s: Store): Visual {
  if (s.mode === 'find') {
    const f = s.find
    if (f.feedback?.clickedId === e.sid) return f.feedback.ok ? 'correct' : 'wrong'
    // once answered or revealed, and in "name it" (the learner types the highlighted muscle's name),
    // everything else turns see-through so a muscle buried inside, like the diaphragm under the ribs, is seen
    if (f.revealed || f.feedback?.ok || s.findType === 'name') return f.targetId === e.sid ? 'reveal' : 'ghost'
    return s.hovered === e.sid ? 'hover' : 'normal'
  }
  if (s.mode === 'exercise') {
    const ex = activeExercise(s)
    if (!ex) return s.hovered === e.sid ? 'hover' : 'normal'
    if (e.info.kind === 'bone') return 'normal'
    return ex.primary.includes(e.sid) ? 'selected' : ex.secondary.includes(e.sid) ? 'secondary' : 'ghost'
  }
  if (s.mode === 'learn') {
    if (!s.focus) return s.hovered === e.sid ? 'hover' : 'normal'
    return s.focus.includes(e.sid) ? 'selected' : 'ghost'
  }
  if (!s.selected) {
    if (s.hovered === e.sid) return 'hover'
    return s.ghost && e.info.kind !== 'bone' ? 'ghost' : 'normal'
  }
  if (s.selected.id === e.sid) return 'selected'
  if (s.hovered === e.sid) return 'hover'
  // everything else turns see-through so the selected structure is never hidden, even deep ones
  return 'ghost'
}

const _v = new Vector3()
const _w = new Vector3()
const _qt = new Quaternion()
/** Trunk movements pivot around the middle of the hip joints. */
const HIP_PIVOT = new Vector3(0, 0.861, -0.005)
/** Hip joints relative to the pelvis joint (which sits at HIP_PIVOT). */
const HIP_L_REL = new Vector3(0.0841, 0, 0)
const HIP_R_REL = new Vector3(-0.0841, 0, 0)
const _e = new Euler()

/** Muscle length estimate: path from one end, through the point nearest each crossed joint, to the other end. */
interface LengthProbe {
  mesh: SkinnedMesh
  indices: number[]
  rest: number
}

function makeProbe(entries: Entry[], bones: Map<string, Bone>): LengthProbe | null {
  const e = entries.find((x) => x.info.side === 'R') ?? entries[0]
  if (!e) return null
  const geo = e.mesh.geometry
  const pos = geo.getAttribute('position')
  const si = geo.getAttribute('skinIndex')
  const sw = geo.getAttribute('skinWeight')
  const size = new Vector3(e.info.max[0] - e.info.min[0], e.info.max[1] - e.info.min[1], e.info.max[2] - e.info.min[2])
  const axis = size.x > size.y && size.x > size.z ? 0 : size.y > size.z ? 1 : 2
  let lo = 0
  let hi = 0
  const used = new Set<number>()
  for (let i = 0; i < pos.count; i++) {
    const p = pos.getComponent(i, axis)
    if (p < pos.getComponent(lo, axis)) lo = i
    if (p > pos.getComponent(hi, axis)) hi = i
    for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0.15) used.add(si.getComponent(i, k))
  }
  const skeletonBones = e.mesh.skeleton.bones
  const wraps: number[] = []
  for (const j of used) {
    const bone = skeletonBones[j]
    if (!bone || bone.name === 'joint_trunk' || !bones.has(bone.name)) continue
    bone.getWorldPosition(_w)
    let best = 0
    let bestD = Infinity
    for (let i = 0; i < pos.count; i++) {
      _v.fromBufferAttribute(pos, i)
      const d = _v.distanceToSquared(_w)
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    wraps.push(best)
  }
  const order = [hi, ...wraps.sort((a, b) => pos.getComponent(b, axis) - pos.getComponent(a, axis)), lo]
  const probe: LengthProbe = { mesh: e.mesh, indices: order, rest: 1 }
  probe.rest = probeLength(probe)
  return probe
}

function probeLength(p: LengthProbe) {
  let total = 0
  p.mesh.getVertexPosition(p.indices[0], _v)
  for (let k = 1; k < p.indices.length; k++) {
    p.mesh.getVertexPosition(p.indices[k], _w)
    total += _v.distanceTo(_w)
    _v.copy(_w)
  }
  return total
}

const D = Math.PI / 180

const BACK_GROUPS = new Set<GroupId>([
  'back_superficial',
  'back_deep',
  'gluteal',
  'posterior_thigh',
  'posterior_leg',
  'arm_posterior',
])
const BACK_MUSCLES = new Set(['supraspinatus', 'infraspinatus', 'teres_minor', 'teres_major'])

/** Camera goal that frames one structure: its right-side part (or midline), seen from the side it is easiest to see. */
function frameGoal(sids: string[], list: Entry[], fov: number) {
  const sid = sids[0]
  const parts = list.filter((e) => sids.includes(e.sid))
  if (!parts.length) return null
  const one = parts.filter((e) => e.info.side !== 'L')
  const use = one.length ? one : parts
  const lo = new Vector3(Infinity, Infinity, Infinity)
  const hi = new Vector3(-Infinity, -Infinity, -Infinity)
  for (const e of use) {
    lo.min(_v.fromArray(e.info.min))
    hi.max(_v.fromArray(e.info.max))
  }
  const center = lo.clone().add(hi).multiplyScalar(0.5)
  const radius = Math.max(0.06, hi.distanceTo(lo) / 2)
  const card = MUSCLE_BY_ID.get(sid)
  const back = card ? BACK_GROUPS.has(card.group) || BACK_MUSCLES.has(sid) : center.z < -0.06
  // several structures spanning both sides: look from straight ahead/behind
  const both = sids.length > 1 && hi.x > 0.03 && lo.x < -0.03
  const side = both ? 0 : center.x > 0.03 ? 1 : center.x < -0.03 ? -1 : 0
  const dir = new Vector3(side * 0.45, 0.12, back ? -1 : 1).normalize()
  const dist = Math.min(2.6, Math.max(0.6, (radius / Math.sin(((fov / 2) * Math.PI) / 180)) * 1.6))
  return { target: center, position: center.clone().addScaledVector(dir, dist) }
}

/** Rest-pose positions (y, z) of the points an exercise can pin in place. */
const REST = { ankle: [0.066, -0.036], toe: [0.015, 0.12], hand: [0.859, 0.016], hip: [0.861, -0.005] } as const
/** Ball of the foot in the ankle joint's frame (the skeleton's rest pose has no bone rotations). */
const TOE = new Vector3(0, REST.toe[0] - REST.ankle[0], REST.toe[1] - REST.ankle[1])
const ANCHOR_BONE = { ankle: 'joint_foot_L', toe: 'joint_foot_L', hand: 'joint_hand_L', hip: 'joint_thigh_L' } as const

/** Camera goal that shows the whole exercise from its best side. */
function exerciseGoal(ex: Exercise) {
  const lean = Math.max(ex.start.trunk ?? 0, ex.end.trunk ?? 0)
  // supine (bench) or nearly prone (push-up)
  const lying = Math.min(ex.start.trunk ?? 0, ex.end.trunk ?? 0) < -60 || lean > 80
  const [dy, dz] = ex.anchor.at ?? [0, 0]
  const hanging = ex.anchor.point === 'hand' && dy > 0
  const side = ex.view === 'side'
  // a forward lean moves the upper body towards +z: aim between hips and head so both stay in frame
  const reach = side && !lying ? Math.sin((lean * Math.PI) / 180) : 0
  const target = lying
    ? new Vector3(0, 0.4, dz * 0.4)
    : new Vector3(
        0,
        hanging ? 0.95 + dy * 0.6 : ex.anchor.point === 'hip' ? 0.6 : 0.85 - reach * 0.15,
        0.05 + reach * 0.3,
      )
  const dir = side
    ? lying
      ? new Vector3(1, 0.2, 0.04)
      : new Vector3(1, 0.12, 0.22)
    : ex.view === 'back'
      ? new Vector3(-0.25, 0.12, -1)
      : new Vector3(0.3, 0.1, 1)
  let dist = lying ? 3.2 : 3.1 + reach * 0.9
  if (ex.frame) {
    target.y = ex.frame[0]
    dist = ex.frame[1]
  }
  return { target, position: target.clone().addScaledVector(dir.normalize(), dist) }
}

export function RealBody() {
  const { scene } = useGLTF(MODEL_URL, false, true)

  const { entries, bones } = useMemo(() => {
    const entries: Entry[] = []
    const bones = new Map<string, Bone>()
    scene.traverse((o: Object3D) => {
      if ((o as Bone).isBone) bones.set(o.name, o as Bone)
      const mesh = o as SkinnedMesh
      if (!mesh.isSkinnedMesh) return
      const info = INFO.get(mesh.name)
      if (!info) return
      const { kind, id } = structureIdOf(info)
      const card = kind === 'muscle' ? MUSCLE_BY_ID.get(id) : undefined
      mesh.frustumCulled = false
      mesh.userData.sid = id
      const tone =
        info.kind === 'bone'
          ? BONE_COLOR
          : info.kind === 'connective'
            ? CONNECTIVE_COLOR
            : MUSCLE_TONES[hash(info.base) % MUSCLE_TONES.length]
      entries.push({
        mesh,
        info,
        sid: id,
        skind: kind,
        depth: card?.depth ?? defaultDepth(info.base),
        tone,
      })
    })
    return { entries, bones }
  }, [scene])

  // visuals: materials, visibility and pickability follow the store without React re-renders
  useEffect(() => {
    const apply = (s: Store) => {
      for (const e of entries) {
        const visible = isVisible(e, s)
        const visual = visualOf(e, s)
        e.mesh.visible = visible
        const pickable = visible && !(s.mode === 'find' && visual === 'ghost')
        e.mesh.raycast = pickable ? SkinnedMesh.prototype.raycast : noRaycast
        e.mesh.material = material(e.tone, visual, e.info.kind !== 'muscle')
        e.mesh.renderOrder = visual === 'ghost' ? 2 : 0
      }
    }
    apply(useStore.getState())
    return useStore.subscribe(apply)
  }, [entries])

  // length probe for the selected muscle
  const probe = useRef<LengthProbe | null>(null)
  useEffect(() => {
    const pick = (s: Store) => {
      const id = s.selected?.kind === 'muscle' ? s.selected.id : null
      if (probe.current?.mesh.userData.sid === id) return
      probe.current = id
        ? makeProbe(
            entries.filter((e) => e.sid === id),
            bones,
          )
        : null
      live.lengthRatio = 1
    }
    pick(useStore.getState())
    return useStore.subscribe(pick)
  }, [entries, bones])

  // fly the camera to whatever gets selected (until the user grabs the controls)
  const camera = useThree((st) => st.camera) as import('three').PerspectiveCamera
  const controls = useThree((st) => st.controls) as unknown as {
    target: Vector3
    update: () => void
    addEventListener: (t: string, f: () => void) => void
    removeEventListener: (t: string, f: () => void) => void
  } | null
  const fly = useRef<{ target: Vector3; position: Vector3; t: number; t0?: Vector3; p0?: Vector3 } | null>(null)
  // "reset view" glides back to the starting camera. Subscribed before the selection below, so a structure
  // that gets highlighted by the same change wins.
  useEffect(() => {
    let tick = useStore.getState().cameraResetTick
    return useStore.subscribe((s) => {
      if (s.cameraResetTick === tick) return
      tick = s.cameraResetTick
      fly.current = { target: new Vector3(...HOME_TARGET), position: new Vector3(...HOME_POSITION), t: 0 }
    })
  }, [])
  useEffect(() => {
    let last: string | null = null
    const onSel = (s: Store) => {
      const ex = activeExercise(s)
      const ids =
        s.mode === 'explore'
          ? s.selected
            ? [s.selected.id]
            : null
          : s.mode === 'learn'
            ? s.focus
            : s.mode === 'find' && (s.find.revealed || s.find.feedback?.ok || s.findType === 'name') && s.find.targetId
              ? [s.find.targetId]
              : null
      const id = ex ? `ex:${ex.id}` : (ids?.join(',') ?? null)
      if (id === last) return
      last = id
      const g = ex ? exerciseGoal(ex) : ids?.length ? frameGoal(ids, entries, camera.fov) : null
      fly.current = g ? { ...g, t: 0 } : null
    }
    onSel(useStore.getState())
    return useStore.subscribe(onSel)
  }, [entries, camera])
  useEffect(() => {
    if (!controls) return
    const stop = () => (fly.current = null)
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controls])

  const lastBounds = useRef({ key: '', t: 0 })
  useFrame((state, dt) => {
    // the first frame after a still spell reports the whole pause as its delta
    dt = Math.min(dt, 0.05)
    let moving = stepPose(dt)
    const f = fly.current
    if (f && controls) {
      f.t0 ??= controls.target.clone()
      f.p0 ??= camera.position.clone()
      f.t = Math.min(1, f.t + dt / 0.9)
      const k = 1 - (1 - f.t) ** 3
      controls.target.lerpVectors(f.t0, f.target, k)
      camera.position.lerpVectors(f.p0, f.position, k)
      controls.update()
      if (f.t >= 1) fly.current = null
    }
    const p = live.pose
    // outside exercises only the right leg moves, so hip/knee/ankle demos look like standing on one leg
    // (moving both legs together would lift the body into the air)
    const bothLegs = !!activeExercise(useStore.getState())
    for (const side of ['L', 'R'] as const) {
      const s = side === 'L' ? 1 : -1
      // exercises can pose the right side differently (one-legged / one-armed positions)
      const own = side === 'R' && bothLegs ? live.poseR : p
      const leg = side === 'R' || bothLegs ? own : NEUTRAL_POSE
      bones.get(`joint_thigh_${side}`)?.rotation.set(-leg.hipFlex * D, s * leg.hipRot * D, s * leg.hipAbd * D, 'ZXY')
      bones.get(`joint_leg_${side}`)?.rotation.set(leg.kneeFlex * D, 0, 0)
      bones.get(`joint_foot_${side}`)?.rotation.set(-leg.ankleDorsi * D, 0, 0)
      bones
        .get(`joint_arm_${side}`)
        ?.rotation.set(-own.shoulderFlex * D, s * own.shoulderRot * D, s * own.shoulderAbd * D, 'ZXY')
      bones.get(`joint_forearm_${side}`)?.rotation.set(-own.elbowFlex * D, 0, 0)
      bones.get(`joint_hand_${side}`)?.rotation.set(-own.wristFlex * D, 0, 0)
    }
    const trunk = bones.get('joint_trunk')
    const st = useStore.getState()
    const ex = activeExercise(st)
    const trunkMoves = !ex && Math.abs(p.trunkFlex) + Math.abs(p.trunkSide) + Math.abs(p.trunkRot) > 0.05
    if (trunk && ex) {
      trunk.rotation.set(live.trunk * D, 0, 0)
      trunk.position.set(0, 0, 0)
    } else if (trunk) {
      // spine + pelvis move as one block around the hips; the legs keep their own orientation in space
      trunk.rotation.set(p.trunkFlex * D, p.trunkRot * D, p.trunkSide * D, 'YXZ')
      trunk.position.copy(HIP_PIVOT).sub(_v.copy(HIP_PIVOT).applyEuler(trunk.rotation))
      if (trunkMoves) {
        _qt.copy(trunk.quaternion).invert()
        for (const side of ['L', 'R'] as const) {
          const thigh = bones.get(`joint_thigh_${side}`)
          if (thigh) thigh.quaternion.premultiply(_qt)
        }
      }
    }
    // pelvis alone: tilts around the hip joints (APT/PPT) or hikes the right side, pivoting on the left hip.
    // The lumbar spine blends between pelvis and rib cage; the hip joints ride along with the pelvis.
    const pelvis = bones.get('joint_pelvis')
    if (pelvis) {
      _e.set(p.pelvisTilt * D, 0, -p.pelvisSide * D)
      pelvis.quaternion.setFromEuler(_e)
      // rotate about the left hip for a hike: origin moves by (pivot - R·pivot) in pelvis space
      _v.copy(HIP_L_REL).applyQuaternion(pelvis.quaternion)
      pelvis.position.copy(HIP_PIVOT).add(HIP_L_REL).sub(_v)
      for (const side of ['L', 'R'] as const) {
        const thigh = bones.get(`joint_thigh_${side}`)
        if (!thigh) continue
        _v.copy(side === 'L' ? HIP_L_REL : HIP_R_REL).applyQuaternion(pelvis.quaternion)
        thigh.position.copy(pelvis.position).add(_v)
      }
    }
    scene.updateMatrixWorld(true)

    // keep the exercise's support point (feet, hands, seat) fixed in space
    const goal = _w.set(0, 0, 0)
    if (trunkMoves) {
      // side bends lift one hip: stand on the lower foot, the other leg hikes up
      let low = Infinity
      for (const side of ['L', 'R'] as const) {
        bones.get(`joint_foot_${side}`)?.getWorldPosition(_v)
        low = Math.min(low, _v.y - scene.position.y)
      }
      goal.set(0, REST.ankle[0] - low, 0)
    }
    if (ex) {
      const a = ex.anchor
      const bone = bones.get(ANCHOR_BONE[a.point])
      if (bone) {
        if (a.point === 'toe') _v.copy(TOE).applyMatrix4(bone.matrixWorld)
        else bone.getWorldPosition(_v)
        const [dy, dz] = a.at ?? [0, 0]
        goal.set(0, scene.position.y + REST[a.point][0] + dy - _v.y, scene.position.z + REST[a.point][1] + dz - _v.z)
      }
    }
    if (!goal.equals(scene.position)) {
      const running = st.exercise && performance.now() / 1000 - st.exercise.startedAt > 0.6
      scene.position.lerp(goal, (ex && running) || trunkMoves ? 1 : 1 - Math.exp(-7 * dt))
      if (scene.position.distanceToSquared(goal) < 1e-8) scene.position.copy(goal)
      else moving = true
      scene.updateMatrixWorld(true)
    }
    if (probe.current) live.lengthRatio = probeLength(probe.current) / probe.current.rest

    // skinned bounding spheres go stale when joints move; refresh them (throttled) for picking
    const key = [...Object.values(p), ...Object.values(live.poseR), live.trunk].map((x) => Math.round(x / 4)).join(',')
    const now = state.clock.elapsedTime
    if (key !== lastBounds.current.key && now - lastBounds.current.t > 0.4) {
      lastBounds.current = { key, t: now }
      const all = Math.abs(live.trunk) > 0.5 || trunkMoves
      for (const e of entries)
        if (all || e.info.side !== 'M') (e.mesh as unknown as { boundingSphere: unknown }).boundingSphere = null
    }
    if (moving || fly.current || key !== lastBounds.current.key) state.invalidate()
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return
    e.stopPropagation()
    const sid = e.object.userData.sid as string | undefined
    if (!sid) return
    const st = useStore.getState()
    const kind = sid.startsWith('z:') ? 'other' : MUSCLE_BY_ID.has(sid) ? 'muscle' : 'bone'
    if (st.mode === 'learn' || st.mode === 'exercise') return
    if (st.mode === 'find') {
      if (st.findType === 'name') return
      // tapping the right spot counts even when another muscle (or its sheet of tendon) lies on top of the target…
      const target = st.find.targetId
      // …but only just under the surface (5 cm), so a tap on the back doesn't count for a muscle at the front
      const first = e.intersections[0]?.distance ?? 0
      const under = target && e.intersections.some((i) => i.object.userData.sid === target && i.distance - first < 0.05)
      if (under) st.answerFind(target)
      else if (kind === 'muscle') st.answerFind(sid)
      return
    }
    st.select({ kind, id: sid })
  }
  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.pointerType === 'mouse') useStore.getState().hover((e.object.userData.sid as string) ?? null)
  }
  const onOut = () => useStore.getState().hover(null)

  return <primitive object={scene} onClick={onClick} onPointerOver={onOver} onPointerOut={onOut} />
}
