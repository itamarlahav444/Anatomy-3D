#!/usr/bin/env node
/**
 * Builds public/models/body.glb + src/data/bodyManifest.json from a Z-Anatomy full-body GLB.
 *
 * Source: a Draco-compressed export of Z-Anatomy (https://www.z-anatomy.com, CC BY-SA 4.0,
 * itself based on BodyParts3D © The Database Center for Life Science, CC BY-SA 2.1 JP).
 *
 *   node scripts/build-model.mjs path/to/source.glb
 *
 * Steps: drop non-musculoskeletal structures (bursae, tendon sheaths, teeth, larynx, ear ossicles,
 * eye muscles), name every mesh by a stable slug + side, classify it (bone / muscle / connective),
 * bake transforms, then quantize + meshopt-compress (decoded locally, no CDN).
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, flatten, meshopt, prune, quantize, transformMesh } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'
import { MeshoptEncoder } from 'meshoptimizer'
import { readFileSync, writeFileSync } from 'node:fs'

const [src, bp3dDir, out = 'public/models/body.glb', manifestOut = 'src/data/bodyManifest.json'] = process.argv.slice(2)
if (!src) {
  console.error('usage: node scripts/build-model.mjs <z-anatomy.glb> [bodyparts3d-stl-dir]')
  process.exit(1)
}

const EXCLUDE = [
  /bursa/i, /sheath/i, /tooth|incisor|canine|premolar|molar/i, /cartilage of (?!.*rib)/i, /arytenoid|corniculate|cricoid|thyroid cartilage|epiglott/i,
  /^(incus|malleus|stapes)$/i, /tarsus$/i, /pharyngeal constrictor/i, /common tendinous ring/i, /trochlea of superior oblique/i,
  /^(superior|inferior|medial|lateral) rectus muscle$/i, /^(superior|inferior) oblique muscle$/i, /levator palpebrae/i,
  /cricothyroid|thyro-?arytenoid|vocalis|aryepiglottic|ary-epiglottic/i,
  /nasal septal|alar cartilage|lateral process of nasal/i, /glossus|pharyngeus/i,
]

const BONE = /bone|vertebra|\brib\b|^atlas|^axis|femur|tibia|fibula|humerus|radius|ulna|scapula|clavicle|patella|sacrum|coccyx|sternum|manubrium|xiphoid|mandible|maxilla|vomer|hyoid|ethmoid|sphenoid|phalan|metacarp|metatars|calcaneus|talus|hamate|lunate|pisiform|scaphoid|trapezium|trapezoid|triquetr|capitate|cuneiform|cuboid|navicular|costal cartilage|sesamoid/i
const CONNECTIVE = /aponeurosis|linea alba|tendon|ligament|retinaculum|tract/i
// muscles whose names contain bone words ("tibialis", "head of ...", "levator scapulae", "...hyoid")
const MUSCLE_FIRST = /muscle|fibularis|tibialis|head of|deltoid|scapulae|subscapularis|(genio|mylo|omo|sterno|stylo|thyro)hyoid/i

/** Rig segment a bone belongs to. Everything else is "trunk" (does not move in demos). */
function boneSegment(base) {
  if (base === 'femur') return 'thigh'
  if (['patella', 'tibia', 'fibula'].includes(base)) return 'leg'
  if (/talus|calcaneus|navicular|cuboid|cuneiform|metatarsal|of_foot|sesamoid_bones_of_foot/.test(base)) return 'foot'
  if (base === 'humerus') return 'arm'
  if (base === 'radius' || base === 'ulna') return 'forearm'
  if (/scaphoid|lunate|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal|of_hand/.test(base)) return 'hand'
  return 'trunk'
}
const LIMB_SEGMENTS = ['thigh', 'leg', 'foot', 'arm', 'forearm', 'hand']
const PARENT = { thigh: 'trunk', leg: 'thigh', foot: 'leg', arm: 'trunk', forearm: 'arm', hand: 'forearm' }

const slug = (s) =>
  s
    .replace(/[()]/g, '')
    .replace(/\bmuscle\b/gi, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'meshopt.encoder': MeshoptEncoder,
  })
const doc = await io.read(src)
const root = doc.getRoot()

// Structures missing from the Z-Anatomy export, taken from BodyParts3D 3.0 binary STL files
// (FMA ids). BodyParts3D uses mm with Z up and −Y anterior; the affine map below was fitted on the hip
// bones, which exist in both datasets.
const BP3D_EXTRA = { FMA22425: 'Tensor fasciae latae', FMA22426: 'Tensor fasciae latae' }
const S = 0.001034
const toZ = ([x, y, z]) => [x * S, z * S + 0.0121, -y * S - 0.1012]
if (bp3dDir) {
  const buffer = root.listBuffers()[0]
  for (const [fma, label] of Object.entries(BP3D_EXTRA)) {
    const b = readFileSync(`${bp3dDir}/${fma}.stl`)
    const tris = b.readUInt32LE(80)
    const index = new Map()
    const pos = []
    const nrm = []
    const idx = []
    for (let t = 0; t < tris; t++) {
      const o = 84 + t * 50
      const v = [0, 1, 2].map((k) => toZ([0, 1, 2].map((a) => b.readFloatLE(o + 12 + k * 12 + a * 4))))
      // flip winding: the axis swap mirrors handedness
      const tri = [v[0], v[2], v[1]]
      const e1 = tri[1].map((x, a) => x - tri[0][a])
      const e2 = tri[2].map((x, a) => x - tri[0][a])
      const fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]
      for (const p of tri) {
        const k = p.map((x) => x.toFixed(6)).join(',')
        let i = index.get(k)
        if (i === undefined) {
          i = pos.length / 3
          index.set(k, i)
          pos.push(...p)
          nrm.push(0, 0, 0)
        }
        for (let a = 0; a < 3; a++) nrm[i * 3 + a] += fn[a]
        idx.push(i)
      }
    }
    for (let i = 0; i < nrm.length; i += 3) {
      const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1
      nrm[i] /= l
      nrm[i + 1] /= l
      nrm[i + 2] /= l
    }
    const prim = doc
      .createPrimitive()
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buffer))
      .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(nrm)).setBuffer(buffer))
      .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(idx)).setBuffer(buffer))
    const mesh = doc.createMesh(label).addPrimitive(prim)
    root.getDefaultScene().addChild(doc.createNode(label).setMesh(mesh))
  }
}

await doc.transform(flatten())

const manifest = []
const records = []
const seen = new Map()
let kept = 0
let dropped = 0
for (const node of root.listNodes()) {
  const mesh = node.getMesh()
  const raw = node.getName().replace(/\.\d{3}$/, '').trim()
  if (!mesh || EXCLUDE.some((r) => r.test(raw))) {
    node.dispose()
    dropped++
    continue
  }
  // bake the node transform into the vertices so every mesh lives in body space
  const m = node.getWorldMatrix()
  const identity = m.every((v, i) => Math.abs(v - (i % 5 === 0 ? 1 : 0)) < 1e-9)
  if (!identity) {
    transformMesh(mesh, m)
    node.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]).setScale([1, 1, 1])
  }
  // centroid and bounds for side + region
  let sx = 0
  let n = 0
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION')
    const v = [0, 0, 0]
    for (let i = 0; i < pos.getCount(); i++) {
      pos.getElement(i, v)
      sx += v[0]
      n++
      for (let k = 0; k < 3; k++) {
        if (v[k] < min[k]) min[k] = v[k]
        if (v[k] > max[k]) max[k] = v[k]
      }
    }
  }
  const cx = sx / n
  const side = cx > 0.012 ? 'L' : cx < -0.012 ? 'R' : 'M'
  const kind = MUSCLE_FIRST.test(raw) ? 'muscle' : BONE.test(raw) ? 'bone' : CONNECTIVE.test(raw) ? 'connective' : 'muscle'
  let name = `${slug(raw)}${side === 'M' ? '' : '_' + side}`
  const dup = seen.get(name) ?? 0
  seen.set(name, dup + 1)
  if (dup) name += `_${dup + 1}`
  node.setName(name)
  mesh.setName(name)
  for (const prim of mesh.listPrimitives()) prim.setMaterial(null)
  records.push({ node, mesh, side, kind, base: slug(raw) })
  manifest.push({
    node: name,
    base: slug(raw),
    label: raw,
    side,
    kind,
    min: min.map((x) => +x.toFixed(4)),
    max: max.map((x) => +x.toFixed(4)),
  })
  kept++
}

// ───────────────────────── skinning ─────────────────────────
const positionsOf = (mesh) => {
  const out = []
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION')
    const v = [0, 0, 0]
    for (let i = 0; i < pos.getCount(); i++) out.push(pos.getElement(i, [...v]))
  }
  return out
}
const bonePts = (base, side) => records.filter((r) => r.kind === 'bone' && r.base === base && r.side === side).flatMap((r) => positionsOf(r.mesh))
const centroid = (pts) => pts.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]).map((x) => x / pts.length)
const ext = (pts, k) => [Math.min(...pts.map((p) => p[k])), Math.max(...pts.map((p) => p[k]))]

/** Least-squares sphere fit: x²+y²+z² = 2ax + 2by + 2cz + d */
function sphereCenter(pts) {
  const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
  const B = [0, 0, 0, 0]
  for (const [x, y, z] of pts) {
    const row = [2 * x, 2 * y, 2 * z, 1]
    const r = x * x + y * y + z * z
    for (let i = 0; i < 4; i++) {
      B[i] += row[i] * r
      for (let j = 0; j < 4; j++) A[i][j] += row[i] * row[j]
    }
  }
  // Gaussian elimination
  for (let i = 0; i < 4; i++) {
    let p = i
    for (let r = i + 1; r < 4; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r
    ;[A[i], A[p]] = [A[p], A[i]]
    ;[B[i], B[p]] = [B[p], B[i]]
    for (let r = i + 1; r < 4; r++) {
      const f = A[r][i] / A[i][i]
      for (let c = i; c < 4; c++) A[r][c] -= f * A[i][c]
      B[r] -= f * B[i]
    }
  }
  const x = [0, 0, 0, 0]
  for (let i = 3; i >= 0; i--) {
    let acc = B[i]
    for (let c = i + 1; c < 4; c++) acc -= A[i][c] * x[c]
    x[i] = acc / A[i][i]
  }
  return x.slice(0, 3)
}

function headCenter(pts, depth) {
  const [, ymax] = ext(pts, 1)
  const top = pts.filter((p) => p[1] > ymax - depth)
  const ax = top.map((p) => Math.abs(p[0])).sort((a, b) => a - b)
  const median = ax[Math.floor(ax.length / 2)]
  return sphereCenter(top.filter((p) => Math.abs(p[0]) < median))
}
function distalCenter(pts, band, lift) {
  const [ymin] = ext(pts, 1)
  const c = centroid(pts.filter((p) => p[1] < ymin + band))
  return [c[0], ymin + lift, c[2]]
}

const joints = {}
for (const side of ['L', 'R']) {
  const femur = bonePts('femur', side)
  const humerus = bonePts('humerus', side)
  const forearm = [...bonePts('radius', side), ...bonePts('ulna', side)]
  joints[`thigh_${side}`] = headCenter(femur, 0.045)
  joints[`leg_${side}`] = distalCenter(femur, 0.03, 0.022)
  joints[`foot_${side}`] = centroid(bonePts('talus', side))
  joints[`arm_${side}`] = headCenter(humerus, 0.04)
  joints[`forearm_${side}`] = distalCenter(humerus, 0.02, 0.012)
  joints[`hand_${side}`] = distalCenter(forearm, 0.015, 0.004)
}
console.log('joints', JSON.stringify(Object.fromEntries(Object.entries(joints).map(([k, v]) => [k, v.map((x) => +x.toFixed(3))]))))

// joint nodes + skin
const jointNames = ['trunk', ...['L', 'R'].flatMap((s) => LIMB_SEGMENTS.map((g) => `${g}_${s}`))]
const jointNode = {}
const worldPos = (n) => (n === 'trunk' ? [0, 0, 0] : joints[n])
const scene = root.getDefaultScene()
for (const n of jointNames) {
  const [seg, side] = n.split('_')
  const parent = n === 'trunk' ? null : PARENT[seg] === 'trunk' ? 'trunk' : `${PARENT[seg]}_${side}`
  const w = worldPos(n)
  const pw = parent ? worldPos(parent) : [0, 0, 0]
  const node = doc.createNode(`joint_${n}`).setTranslation([w[0] - pw[0], w[1] - pw[1], w[2] - pw[2]])
  jointNode[n] = node
  if (parent) jointNode[parent].addChild(node)
  else scene.addChild(node)
}
const ibm = doc
  .createAccessor('ibm')
  .setType('MAT4')
  .setArray(new Float32Array(jointNames.flatMap((n) => {
    const [x, y, z] = worldPos(n)
    return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1]
  })))
const skin = doc.createSkin('body').setSkeleton(jointNode.trunk).setInverseBindMatrices(ibm)
for (const n of jointNames) skin.addJoint(jointNode[n])
const jointIndex = Object.fromEntries(jointNames.map((n, i) => [n, i]))
const segJoint = (seg, side) => (seg === 'trunk' || side === 'M' ? 0 : jointIndex[`${seg}_${side}`])

// spatial hash of bone sample points labelled with their joint index
const CELL = 0.02
const grid = new Map()
const key = (x, y, z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`
for (const r of records) {
  if (r.kind !== 'bone') continue
  const j = segJoint(boneSegment(r.base), r.side)
  r.joint = j
  positionsOf(r.mesh).forEach((p, i) => {
    if (i % 3) return
    const k = key(...p)
    if (!grid.has(k)) grid.set(k, [])
    grid.get(k).push([p[0], p[1], p[2], j])
  })
}
function nearest(p, k, allowed) {
  const cx = Math.floor(p[0] / CELL)
  const cy = Math.floor(p[1] / CELL)
  const cz = Math.floor(p[2] / CELL)
  for (let rad = 1; rad <= 12; rad++) {
    const found = []
    for (let x = cx - rad; x <= cx + rad; x++)
      for (let y = cy - rad; y <= cy + rad; y++)
        for (let z = cz - rad; z <= cz + rad; z++) {
          const cell = grid.get(`${x},${y},${z}`)
          if (cell)
            for (const q of cell)
              if (!allowed || allowed.has(q[3])) found.push([(q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2, q[3]])
        }
    if (found.length >= k) return found.sort((a, b) => a[0] - b[0]).slice(0, k)
  }
  return []
}

// Each soft-tissue mesh may only follow the limb chain it mostly lies on, so that e.g. thigh muscles
// next to the hanging hands are not dragged along when the arm moves.
const ARM = ['arm', 'forearm', 'hand']
const LEG = ['thigh', 'leg', 'foot']
const chainOf = (j) => {
  const n = jointNames[j]
  if (n === 'trunk') return { chain: 'trunk' }
  const [seg, side] = n.split('_')
  return { chain: ARM.includes(seg) ? 'arm' : 'leg', side }
}
function allowedJoints(r) {
  const votes = new Map()
  for (const prim of r.mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION')
    const v = [0, 0, 0]
    const step = Math.max(1, Math.floor(pos.getCount() / 400))
    for (let i = 0; i < pos.getCount(); i += step) {
      pos.getElement(i, v)
      const near = nearest(v, 1)
      if (!near.length) continue
      const { chain, side } = chainOf(near[0][1])
      const k = chain === 'trunk' ? 'trunk' : `${chain}_${side}`
      votes.set(k, (votes.get(k) ?? 0) + 1)
    }
  }
  const best = [...votes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'trunk'
  const set = new Set([0])
  if (best === 'trunk') {
    for (const side of ['L', 'R']) for (const seg of ['arm', 'thigh']) set.add(jointIndex[`${seg}_${side}`])
  } else {
    const [chain, side] = best.split('_')
    for (const seg of chain === 'arm' ? ARM : LEG) set.add(jointIndex[`${seg}_${side}`])
  }
  return set
}

for (const r of records) {
  const allowed = r.kind === 'bone' ? null : allowedJoints(r)
  for (const prim of r.mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION')
    const n = pos.getCount()
    const J = new Uint8Array(n * 4)
    const W = new Float32Array(n * 4)
    const v = [0, 0, 0]
    for (let i = 0; i < n; i++) {
      if (r.kind === 'bone') {
        J[i * 4] = r.joint
        W[i * 4] = 1
        continue
      }
      pos.getElement(i, v)
      const near = nearest(v, 12, allowed)
      const score = new Map()
      for (const [d2, j] of near) score.set(j, (score.get(j) ?? 0) + 1 / (d2 + 1e-5))
      const top = [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2)
      if (!top.length) top.push([0, 1])
      const sum = top.reduce((a, [, w]) => a + w, 0)
      top.forEach(([j, w], k) => {
        J[i * 4 + k] = j
        W[i * 4 + k] = w / sum
      })
      if (W[i * 4] > 0.97) {
        W[i * 4] = 1
        W[i * 4 + 1] = 0
      }
    }
    prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(J))
    prim.setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(W))
    const uv = prim.getAttribute('TEXCOORD_0')
    if (uv) prim.setAttribute('TEXCOORD_0', null)
  }
  r.node.setSkin(skin)
}

for (const mat of root.listMaterials()) mat.dispose()
await doc.transform(prune(), dedup(), quantize({ quantizePosition: 14, quantizeNormal: 10 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
for (const ext of root.listExtensionsUsed()) if (ext.extensionName === 'KHR_draco_mesh_compression') ext.dispose()

await io.write(out, doc)
manifest.sort((a, b) => a.node.localeCompare(b.node))
writeFileSync(manifestOut, JSON.stringify({ joints, meshes: manifest }))
console.log(`kept ${kept} meshes, dropped ${dropped} → ${out}`)
