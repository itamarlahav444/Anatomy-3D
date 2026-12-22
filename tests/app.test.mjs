// Runs the app's data and store through Vite's own loader, so the tests need no extra dependency.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

process.env.NODE_ENV = 'production'
const saved = new Map()
globalThis.localStorage = {
  getItem: (k) => saved.get(k) ?? null,
  setItem: (k, v) => void saved.set(k, v),
  removeItem: (k) => void saved.delete(k),
}
const vite = await createServer({
  mode: 'production',
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const load = (path) => vite.ssrLoadModule(`/src/${path}`)

const { MUSCLES, MUSCLE_BY_ID } = await load('data/index.ts')
const { attachedMuscles } = await load('data/attachments.ts')
const { LESSONS } = await load('data/lessons.ts')
const { EXERCISES } = await load('data/exercises.ts')
const { MANIFEST, structureIdOf } = await load('data/structures.ts')
const { checkName } = await load('features/nameAnswer.ts')
const { useStore } = await load('store.ts')

const on = (bone) => attachedMuscles(bone).map((m) => m.id)

test('a bone card lists only muscles that attach to that bone', () => {
  const wrong = {
    hand: ['extensor_digitorum_longus', 'flexor_hallucis_longus', 'adductor_hallucis'], // toes, not fingers
    ulna: ['temporalis', 'abductor_digiti_minimi_of_hand'], // coronoid process of the mandible; "ulnaris"
    radius: ['triceps_brachii'], // the radial groove is on the humerus
    lumbar: ['trapezius', 'gluteus_maximus'],
    tibia: ['gluteus_maximus'], // "iliotibial"
  }
  for (const [bone, ids] of Object.entries(wrong))
    for (const id of ids) assert.ok(!on(bone).includes(id), `${id} is listed on ${bone}`)
})

test('a bone card does not miss muscles that attach to it', () => {
  const right = {
    skull: ['masseter', 'temporalis', 'medial_pterygoid', 'zygomaticus_major', 'buccinator', 'digastric'],
    foot: ['flexor_hallucis_longus', 'extensor_digitorum_longus', 'plantaris', 'gastrocnemius'],
    hand: ['opponens_pollicis', 'flexor_digitorum_profundus', 'abductor_pollicis_brevis'],
    cervical: ['obliquus_inferior_capitis', 'levator_scapulae', 'trapezius'],
    hip_bone: ['obturator_internus', 'obturator_externus', 'gluteus_medius'],
    lumbar: ['iliopsoas', 'quadratus_lumborum', 'diaphragm', 'latissimus_dorsi'],
    ulna: ['brachialis', 'triceps_brachii', 'pronator_teres'],
    radius: ['biceps_brachii', 'brachioradialis'],
    tibia: ['tensor_fasciae_latae', 'rectus_femoris', 'soleus'],
  }
  for (const [bone, ids] of Object.entries(right))
    for (const id of ids) assert.ok(on(bone).includes(id), `${id} is missing on ${bone}`)
})

test('every reference in the content points at something that exists', () => {
  const structures = new Set(MANIFEST.meshes.map((m) => structureIdOf(m).id))
  for (const m of MUSCLES) {
    assert.ok(structures.has(m.id), `${m.id} has no mesh`)
    for (const id of [...m.synergists, ...m.antagonists]) assert.ok(MUSCLE_BY_ID.has(id), `${m.id} → ${id}`)
    for (const name of [m.la, m.en, m.he]) assert.ok(checkName(m, name).ok, `"${name}" is rejected for ${m.id}`)
  }
  for (const e of EXERCISES)
    for (const id of [...e.primary, ...e.secondary, ...e.actions.flatMap((a) => a.muscles)])
      assert.ok(MUSCLE_BY_ID.has(id), `${e.id} → ${id}`)
  for (const l of LESSONS)
    for (const s of l.steps) {
      for (const id of s.focus ?? []) assert.ok(structures.has(id), `${l.id} → ${id}`)
      if (s.kind === 'quiz') {
        assert.equal(new Set(s.options).size, s.options.length, `${l.id}: repeated option in "${s.q}"`)
        assert.ok(s.options[s.answer], `${l.id}: no answer to "${s.q}"`)
      }
    }
})

test('asking about the same muscle again is a new question', () => {
  const stat = { right: 0, wrong: 1, run: 0, lastWrong: 1 }
  useStore.setState({ stats: { soleus: stat }, findWeak: true })
  useStore.getState().nextFindTarget()
  const first = useStore.getState().find
  useStore.getState().nextFindTarget()
  const second = useStore.getState().find
  assert.equal(second.targetId, first.targetId)
  assert.notEqual(second.asked, first.asked)
})

test('an exam reports a new best only when it beats an earlier score', () => {
  const { recordExam } = useStore.getState()
  assert.equal(recordExam('t', 0.5), false)
  assert.equal(recordExam('t', 0.8), true)
  assert.equal(recordExam('t', 0.6), false)
  assert.deepEqual(useStore.getState().exams.t, { best: 0.8, last: 0.6, tries: 3 })
})

test('leaving a screen brings the camera back to the whole body', () => {
  const tick = () => useStore.getState().cameraResetTick
  for (const leave of [
    () => useStore.getState().setMode('learn'),
    () => useStore.getState().openLesson(null),
    () => useStore.getState().openExercise(null),
  ]) {
    const before = tick()
    leave()
    assert.ok(tick() > before)
  }
})
