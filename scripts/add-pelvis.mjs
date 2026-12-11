#!/usr/bin/env node
/**
 * Adds a pelvis joint to public/models/body.glb so the pelvis can tilt on its own (anterior/posterior
 * pelvic tilt, hip hike) while the rib cage stays put: the lumbar spine bends gradually between them.
 *
 *   node scripts/add-pelvis.mjs [in.glb] [out.glb]
 *
 * Trunk-weighted vertices are split between the trunk and the new pelvis joint by height: pelvic bones
 * and everything below L5 follow the pelvis fully, the share fades to 0 at L1. Vertices that follow an
 * arm are left alone (the hands hang next to the hips). Run it once on a model without a pelvis joint.
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt, prune } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'

const [src = 'public/models/body.glb', out = src] = process.argv.slice(2)
await MeshoptDecoder.ready
await MeshoptEncoder.ready
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
const doc = await io.read(src)
const root = doc.getRoot()
const skin = root.listSkins()[0]
const joints = skin.listJoints()
if (joints.some((j) => j.getName() === 'joint_pelvis')) throw new Error('model already has a pelvis joint')
const trunk = joints.find((j) => j.getName() === 'joint_trunk')
const thighL = joints.find((j) => j.getName() === 'joint_thigh_L').getTranslation()
const thighR = joints.find((j) => j.getName() === 'joint_thigh_R').getTranslation()
// pivot: midway between the hip joints (trunk joint sits at the origin)
const pivot = [0, (thighL[1] + thighR[1]) / 2, (thighL[2] + thighR[2]) / 2]
const pelvis = doc.createNode('joint_pelvis').setTranslation(pivot)
trunk.addChild(pelvis)
const P = joints.length
// every mesh has its own copy of the skin: add the joint to all of them
const extended = new Set()
for (const s of root.listSkins()) {
  s.addJoint(pelvis)
  const ibm = s.getInverseBindMatrices()
  if (extended.has(ibm)) continue
  extended.add(ibm)
  // quantization is baked into each skin's inverse bind matrices; the trunk joint sits at the origin, so
  // its matrix is exactly the dequantization: pelvis = translate(-pivot) · trunk
  const m = Array.from(ibm.getArray())
  const t = m.slice(0, 16)
  t[12] -= pivot[0]
  t[13] -= pivot[1]
  t[14] -= pivot[2]
  m.push(...t)
  ibm.setArray(new Float32Array(m))
}

const ARM = new Set(
  joints.map((j, i) => (/joint_(arm|forearm|hand)_/.test(j.getName()) ? i : -1)).filter((i) => i >= 0),
)
const TOP = 1.12 // around L1: no pelvis share
const LOW = 0.94 // below L5: all pelvis
const share = (y) => {
  const t = Math.min(1, Math.max(0, (TOP - y) / (TOP - LOW)))
  return t * t * (3 - 2 * t)
}
const PELVIC_BONES = /^(hip_bone|sacrum|coccyx)/

let moved = 0
const done = new Set()
for (const node of root.listNodes()) {
  const mesh = node.getMesh()
  if (!mesh || !node.getSkin()) continue
  const name = node.getName()
  const q = node.getSkin().getInverseBindMatrices().getArray()
  const worldY = (v) => q[1] * v[0] + q[5] * v[1] + q[9] * v[2] + q[13]
  for (const prim of mesh.listPrimitives()) {
    if (done.has(prim)) continue
    done.add(prim)
    const pos = prim.getAttribute('POSITION')
    const ja = prim.getAttribute('JOINTS_0')
    const wa = prim.getAttribute('WEIGHTS_0')
    const n = pos.getCount()
    const J = new Uint8Array(n * 4)
    const W = new Float32Array(n * 4)
    const v = [0, 0, 0]
    const jj = [0, 0, 0, 0]
    const ww = [0, 0, 0, 0]
    // bones are rigid: one share for the whole bone, from its centre height
    let rigid = null
    const isBone = /bone|vertebra|sacrum|coccyx|rib|femur/.test(name)
    if (isBone) {
      let lo = Infinity
      let hi = -Infinity
      for (let i = 0; i < n; i++) {
        pos.getElement(i, v)
        lo = Math.min(lo, worldY(v))
        hi = Math.max(hi, worldY(v))
      }
      rigid = PELVIC_BONES.test(name) ? 1 : /^vertebra_l/.test(name) ? share((lo + hi) / 2) : 0
    }
    for (let i = 0; i < n; i++) {
      ja.getElement(i, jj)
      wa.getElement(i, ww)
      for (let k = 0; k < 4; k++) {
        J[i * 4 + k] = jj[k]
        W[i * 4 + k] = ww[k]
      }
      if (jj.some((j, k) => ww[k] > 0 && ARM.has(j))) continue
      const k0 = jj.findIndex((j, k) => j === 0 && ww[k] > 0)
      if (k0 < 0) continue
      pos.getElement(i, v)
      const p = rigid ?? share(worldY(v))
      if (p <= 0.001) continue
      const free = [0, 1, 2, 3].find((k) => ww[k] === 0)
      if (p >= 0.999 || free === undefined) {
        J[i * 4 + k0] = P
        continue
      }
      W[i * 4 + k0] = ww[k0] * (1 - p)
      J[i * 4 + free] = P
      W[i * 4 + free] = ww[k0] * p
      moved++
    }
    prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(J))
    prim.setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(W))
  }
}
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
await io.write(out, doc)
console.log(`pelvis joint at ${pivot.map((x) => x.toFixed(3))}, ${moved} blended vertices → ${out}`)
