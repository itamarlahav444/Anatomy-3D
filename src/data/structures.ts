import manifestJson from './bodyManifest.json'
import { EXTRA_PARTS } from './extraMuscles'
import type { Depth } from './types'

export interface MeshInfo {
  node: string
  base: string
  label: string
  side: 'L' | 'R' | 'M'
  kind: 'bone' | 'muscle' | 'connective'
  min: [number, number, number]
  max: [number, number, number]
}

export const MANIFEST = manifestJson as unknown as { joints: Record<string, [number, number, number]>; meshes: MeshInfo[] }

/**
 * Which app record (muscle card / bone card) each model structure belongs to.
 * Keys are the model's base slugs (Z-Anatomy English names, see scripts/build-model.mjs).
 */
const MUSCLE_PARTS: Record<string, string[]> = {
  // lower limb
  rectus_femoris: ['rectus_femoris'],
  vastus_lateralis: ['vastus_lateralis'],
  vastus_medialis: ['vastus_medialis'],
  vastus_intermedius: ['vastus_intermedius'],
  sartorius: ['sartorius'],
  iliopsoas: ['psoas_major', 'iliacus'],
  gracilis: ['gracilis'],
  adductor_longus: ['adductor_longus'],
  adductor_magnus: ['adductor_magnus'],
  biceps_femoris: ['long_head_of_biceps_femoris', 'short_head_of_biceps_femoris'],
  semitendinosus: ['semitendinosus'],
  semimembranosus: ['semimembranosus'],
  gluteus_maximus: ['gluteus_maximus'],
  gluteus_medius: ['gluteus_medius'],
  gluteus_minimus: ['gluteus_minimus'],
  tensor_fasciae_latae: ['tensor_fasciae_latae'],
  piriformis: ['piriformis'],
  gastrocnemius: ['lateral_head_of_gastrocnemius', 'medial_head_of_gastrocnemius'],
  soleus: ['soleus'],
  tibialis_anterior: ['tibialis_anterior'],
  tibialis_posterior: ['tibialis_posterior'],
  fibularis_longus: ['fibularis_longus'],
  popliteus: ['popliteus'],
  // shoulder & upper limb
  deltoid: ['clavicular_part_of_deltoid', 'acromial_part_of_deltoid', 'scapular_spinal_part_of_deltoid'],
  supraspinatus: ['supraspinatus'],
  infraspinatus: ['infraspinatus'],
  teres_minor: ['teres_minor'],
  subscapularis: ['subscapularis'],
  teres_major: ['teres_major'],
  biceps_brachii: ['long_head_of_biceps_brachii', 'short_head_of_biceps_brachii'],
  brachialis: ['brachialis'],
  coracobrachialis: ['coracobrachialis'],
  triceps_brachii: ['long_head_of_triceps_brachii', 'lateral_head_of_triceps_brachii', 'medial_head_of_triceps_brachii'],
  brachioradialis: ['brachioradialis'],
  pronator_teres: ['superficial_head_of_pronator_teres', 'deep_head_of_pronator_teres'],
  // chest
  pectoralis_major: ['clavicular_head_of_pectoralis_major', 'sternocostal_head_of_pectoralis_major', 'abdominal_part_of_pectoralis_major'],
  pectoralis_minor: ['pectoralis_minor'],
  serratus_anterior: ['serratus_anterior'],
  // back
  trapezius: ['descending_part_of_trapezius', 'transverse_part_of_trapezius', 'ascending_part_of_trapezius'],
  latissimus_dorsi: ['latissimus_dorsi'],
  rhomboids: ['rhomboid_major', 'rhomboid_minor'],
  levator_scapulae: ['levator_scapulae'],
  erector_spinae: [
    'iliocostalis_lumborum', 'iliocostalis_thoracis', 'iliocostalis_colli',
    'longissimus_thoracis', 'longissimus_colli', 'longissimus_capitis',
    'spinalis_thoracis', 'spinalis_colli', 'spinalis_capitis',
  ],
  multifidus: ['multifidus_lumborum', 'multifidus_thoracis', 'multifidus_colli'],
  quadratus_lumborum: ['quadratus_lumborum'],
  // abdomen
  rectus_abdominis: ['rectus_abdominis'],
  external_oblique: ['external_abdominal_oblique'],
  internal_oblique: ['internal_abdominal_oblique'],
  transversus_abdominis: ['transversus_abdominis'],
  diaphragm: ['diaphragm'],
  // neck
  sternocleidomastoid: ['sternocleidomastoid'],
  scalenes: ['scalenus_anterior', 'scalenus_medius', 'scalenus_posterior'],
  splenius: ['splenius_capitis', 'splenius_colli'],
}

const BONE_PARTS: Record<string, RegExp> = {
  hip_bone: /^hip_bone$/,
  sacrum: /^(sacrum|coccyx)$/,
  lumbar: /^vertebra_l\d$/,
  thoracic: /^vertebra_t\d+$/,
  cervical: /^(vertebra_c\d|atlas_c1|axis_c2)$/,
  ribs: /rib$|^costal_cartilage/,
  sternum: /sternum|xiphoid/,
  skull: /frontal|parietal|occipital|temporal_bone|sphenoid|ethmoid|maxilla|mandible|zygomatic|nasal_bone|lacrimal|palatine|vomer|concha/,
  hyoid: /^hyoid_bone$/,
  clavicle: /^clavicle$/,
  scapula: /^scapula$/,
  humerus: /^humerus$/,
  radius: /^radius$/,
  ulna: /^ulna$/,
  hand: /scaphoid|lunate|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal|of_hand/,
  femur: /^femur$/,
  patella: /^patella$/,
  tibia: /^tibia$/,
  fibula: /^fibula$/,
  foot: /talus|calcaneus|navicular|cuboid|cuneiform|metatarsal|of_foot|sesamoid_bones_of_foot/,
}

const BASE_TO_MUSCLE = new Map(Object.entries({ ...MUSCLE_PARTS, ...EXTRA_PARTS }).flatMap(([id, bases]) => bases.map((b) => [b, id])))

/** Selection id for a model mesh: a muscle card, a bone card, or a generic "z:" structure. */
export function structureIdOf(info: MeshInfo): { kind: 'muscle' | 'bone' | 'other'; id: string } {
  const m = BASE_TO_MUSCLE.get(info.base)
  if (m) return { kind: 'muscle', id: m }
  if (info.kind === 'bone') {
    for (const [id, re] of Object.entries(BONE_PARTS)) if (re.test(info.base)) return { kind: 'bone', id }
  }
  return { kind: 'other', id: `z:${info.base}` }
}

/** Display label for structures without a card (Z-Anatomy English name, tidied). */
export function otherLabel(base: string): string {
  const m = MANIFEST.meshes.find((x) => x.base === base)
  const s = (m?.label ?? base).replace(/[()]/g, '')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Layer depth for structures without a card (used by the layer peeling control). */
const DEPTH_RULES: [RegExp, Depth][] = [
  [/transversus|multifidus|rotatores|levatores|intertransvers|interspinales|quadratus|psoas|iliacus|piriformis|obturator|gemellus|gluteus_minimus|adductor_magnus|tibialis_posterior|flexor_digitorum_longus|flexor_hallucis_longus|popliteus|subscapularis|supinator|pronator_quadratus|profundus|flexor_pollicis_longus|diaphragm|intercostal|subclavius|semispinalis|longus_c|rectus_.*capitis|obliquus_.*capitis|pterygoid/, 3],
  [/internal_abdominal|vastus_intermedius|soleus|supraspinatus|infraspinatus|teres|rhomboid|levator_scapulae|serratus_posterior|splenius|longissimus|iliocostalis|spinalis|pectoralis_minor|coracobrachialis|brachialis|medial_head_of_triceps|deep_head|superficialis|scalenus|gluteus_medius|adductor_brevis|pectineus|short_head_of_biceps_femoris|semimembranosus|extensor_indicis|extensor_pollicis|abductor_pollicis_longus|interossei|lumbrical|of_hand|hallucis_brevis|adductor_hallucis|plantaris|fibularis_brevis|deep_part/, 2],
]
export function defaultDepth(base: string): Depth {
  for (const [re, d] of DEPTH_RULES) if (re.test(base)) return d
  return 1
}
