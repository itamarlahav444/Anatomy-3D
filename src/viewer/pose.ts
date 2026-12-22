import { EXERCISE_BY_ID, type ExPose } from '../data/exercises'
import { DEMO_TIMING, MOTIONS, NEUTRAL_POSE, type JointPose } from '../data/motions'
import { useStore } from '../store'

/** Mutable per-frame values shared between the 3D scene and the UI (no React re-renders). */
export const live = {
  pose: { ...NEUTRAL_POSE } as JointPose,
  /** Right-side joints during an exercise (differs from `pose` in one-sided positions). */
  poseR: { ...NEUTRAL_POSE } as JointPose,
  phase: '' as '' | 'concentric' | 'hold' | 'eccentric' | 'rest' | 'stretch' | 'release',
  /** Selected muscle length relative to its length in anatomical position (1 = rest). */
  lengthRatio: 1,
  /** Forward lean of the whole trunk (deg), used by exercises. */
  trunk: 0,
}

const KEYS = Object.keys(NEUTRAL_POSE) as (keyof JointPose)[]
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x)

function demoTarget(now: number): JointPose | null {
  const { demo } = useStore.getState()
  if (!demo) {
    live.phase = ''
    return null
  }
  const m = MOTIONS[demo.motion]
  const from = { ...NEUTRAL_POSE, ...m.from }
  const to = { ...NEUTRAL_POSE, ...m.to }
  // only the named movement is shown: move → hold → jump back to the start (no return movement,
  // which would look like the opposite action) → short pause
  const { concentric, hold, rest } = DEMO_TIMING
  const cycle = concentric + hold + rest
  // first 0.6s: glide into the start position
  const t = now - demo.startedAt - 0.6
  if (t < 0) {
    live.phase = 'rest'
    return from
  }
  const c = t % cycle
  let k: number
  if (c < concentric) {
    k = ease(c / concentric)
    live.phase = 'concentric'
  } else if (c < concentric + hold) {
    k = 1
    live.phase = 'hold'
  } else {
    k = 0
    live.phase = 'rest'
  }
  const out = { ...from }
  for (const key of KEYS) out[key] = from[key] + (to[key] - from[key]) * k
  return out
}

const EX_TIMING = { first: 1.5, hold: 0.4, second: 1.5, rest: 0.6 }
/** Stretches: ease in slowly, hold the stretch, release. */
const STRETCH_TIMING = { first: 2.2, hold: 3, second: 1.5, rest: 0.8 }

function full(p: ExPose) {
  return { ...NEUTRAL_POSE, trunk: 0, ...p }
}

let targetR: JointPose | null = null

function exerciseTarget(now: number): (JointPose & { trunk: number }) | null {
  const { exercise, mode } = useStore.getState()
  const ex = mode === 'exercise' && exercise ? EXERCISE_BY_ID.get(exercise.id) : undefined
  targetR = null
  if (!exercise || !ex) return null
  const from = full(ex.start)
  const to = full(ex.end)
  const fromR = full({ ...ex.start, ...ex.startR })
  const toR = full({ ...ex.end, ...ex.endR })
  const t = (exercise.pausedAt ?? now) - exercise.startedAt - 0.6
  const firstPhase = ex.stretch ? 'stretch' : ex.first
  const other = ex.stretch ? 'release' : ex.first === 'concentric' ? 'eccentric' : 'concentric'
  const { first, hold, second, rest } = ex.stretch ? STRETCH_TIMING : EX_TIMING
  const c = t < 0 ? -1 : t % (first + hold + second + rest)
  let k = 0
  if (c < 0) live.phase = 'rest'
  else if (c < first) {
    k = ease(c / first)
    live.phase = firstPhase
  } else if (c < first + hold) {
    k = 1
    live.phase = 'hold'
  } else if (c < first + hold + second) {
    k = 1 - ease((c - first - hold) / second)
    live.phase = other
  } else live.phase = 'rest'
  const out = { ...from }
  for (const key of [...KEYS, 'trunk'] as const) out[key] = from[key] + (to[key] - from[key]) * k
  targetR = { ...fromR }
  for (const key of KEYS) targetR[key] = fromR[key] + (toR[key] - fromR[key]) * k
  return out
}

/** Advance `live.pose` towards the demo or manual target. Call once per frame; returns whether it is still moving. */
export function stepPose(dt: number): boolean {
  const now = performance.now() / 1000
  const ex = exerciseTarget(now)
  const target = ex ?? demoTarget(now) ?? useStore.getState().pose
  const { demo, exercise } = useStore.getState()
  const started = ex ? exercise!.startedAt : demo?.startedAt
  // follow demo closely once running; glide softly for manual changes / transitions
  const rate = started !== undefined && now - started > 0.6 ? 30 : 7
  // a running demo jumps straight back to its start instead of animating the opposite movement
  const snap = !ex && demo && now - demo.startedAt > 0.6 && live.phase === 'rest'
  const a = snap ? 1 : 1 - Math.exp(-rate * dt)
  let left = 0
  for (const key of KEYS) {
    live.pose[key] += (target[key] - live.pose[key]) * a
    left = Math.max(left, Math.abs(target[key] - live.pose[key]))
  }
  const tR = targetR ?? target
  for (const key of KEYS) {
    live.poseR[key] += (tR[key] - live.poseR[key]) * a
    left = Math.max(left, Math.abs(tR[key] - live.poseR[key]))
  }
  const trunk = ex?.trunk ?? 0
  live.trunk += (trunk - live.trunk) * a
  left = Math.max(left, Math.abs(trunk - live.trunk))
  return !!demo || (!!ex && exercise!.pausedAt === null) || left > 0.02
}

// dev only: inspect the animated pose from the browser console
if (import.meta.env.DEV) (window as unknown as { __live: typeof live }).__live = live
