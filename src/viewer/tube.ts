import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Vector3 } from 'three'

export type Profile = [t: number, r: number][]

/** Fusiform (spindle) belly: thin at both tendons, widest in the middle. */
export const FUSIFORM: Profile = [
  [0, 0.22],
  [0.12, 0.6],
  [0.45, 1],
  [0.8, 0.7],
  [1, 0.2],
]

export interface TubeStyle {
  radius: number
  /** Cross-section scale along the "wide" axis (hint direction). */
  width?: number
  /** Cross-section scale perpendicular to the wide axis. */
  depth?: number
  profile?: Profile
  /** Path fractions [a, b]: t < a and t > b are drawn as tendon. */
  tendon?: [number, number]
  color?: string
  tendonColor?: string
}

export function sampleProfile(p: Profile, t: number): number {
  if (t <= p[0][0]) return p[0][1]
  for (let i = 1; i < p.length; i++) {
    if (t <= p[i][0]) {
      const [t0, r0] = p[i - 1]
      const [t1, r1] = p[i]
      const k = (t - t0) / (t1 - t0)
      const s = k * k * (3 - 2 * k) // smoothstep
      return r0 + (r1 - r0) * s
    }
  }
  return p[p.length - 1][1]
}

const SEGMENTS = 40
const RADIAL = 14

/** Allocate an indexed tube geometry (vertex positions are filled by updateTube). */
export function createTube(style: TubeStyle, segments = SEGMENTS, radial = RADIAL): BufferGeometry {
  const g = new BufferGeometry()
  const n = (segments + 1) * (radial + 1)
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(n * 3), 3))
  const colors = new Float32Array(n * 3)
  const belly = new Color(style.color ?? '#c0453b')
  const tendon = new Color(style.tendonColor ?? '#efe6d2')
  const [a, b] = style.tendon ?? [0.04, 0.96]
  const c = new Color()
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    // soft blend over ~4% of length at the musculotendinous junction
    const k = Math.min(1, Math.max(0, Math.min((t - a) / 0.04 + 0.5, (b - t) / 0.04 + 0.5)))
    c.copy(tendon).lerp(belly, k)
    for (let j = 0; j <= radial; j++) c.toArray(colors, (i * (radial + 1) + j) * 3)
  }
  g.setAttribute('color', new BufferAttribute(colors, 3))
  const idx: number[] = []
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < radial; j++) {
      const p = i * (radial + 1) + j
      const q = p + radial + 1
      idx.push(p, q, p + 1, p + 1, q, q + 1)
    }
  g.setIndex(idx)
  g.userData = { segments, radial }
  return g
}

const _c = new Vector3()
const _t = new Vector3()
const _side = new Vector3()
const _up = new Vector3()
const _v = new Vector3()
const FALLBACKS = [new Vector3(0, 0, 1), new Vector3(0, 1, 0), new Vector3(1, 0, 0)]

/**
 * Sweep a cross-section along a Catmull-Rom curve through `points`.
 * `hint` is the direction the cross-section is widest along. Returns the path length.
 */
export function updateTube(g: BufferGeometry, points: Vector3[], hint: Vector3, style: TubeStyle): number {
  const { segments, radial } = g.userData as { segments: number; radial: number }
  const curve = new CatmullRomCurve3(points, false, 'centripetal')
  const pos = g.getAttribute('position') as BufferAttribute
  const profile = style.profile ?? FUSIFORM
  const w = style.width ?? 1
  const d = style.depth ?? 1
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    curve.getPointAt(t, _c)
    curve.getTangentAt(t, _t)
    _side.copy(hint).addScaledVector(_t, -hint.dot(_t))
    for (let f = 0; _side.lengthSq() < 1e-6 && f < FALLBACKS.length; f++) {
      _side.copy(FALLBACKS[f]).addScaledVector(_t, -FALLBACKS[f].dot(_t))
    }
    _side.normalize()
    _up.crossVectors(_t, _side)
    const r = style.radius * sampleProfile(profile, t)
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2
      _v.copy(_c)
        .addScaledVector(_side, Math.cos(a) * r * w)
        .addScaledVector(_up, Math.sin(a) * r * d)
      pos.setXYZ(i * (radial + 1) + j, _v.x, _v.y, _v.z)
    }
  }
  pos.needsUpdate = true
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return curve.getLength()
}

/** Convenience: a static tube (used for bones). */
export function staticTube(points: [number, number, number][], style: TubeStyle, hint: [number, number, number] = [1, 0, 0]) {
  const g = createTube(style, 24, 12)
  updateTube(
    g,
    points.map((p) => new Vector3(...p)),
    new Vector3(...hint),
    style,
  )
  return g
}
