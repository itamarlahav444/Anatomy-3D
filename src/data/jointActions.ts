/**
 * Which joint each muscle moves, which movement, and in which plane and around which axis (user, 2026-12-18:
 * "for each muscle: which joint, which axes, innervation"). Authored by hand from the cards' primary actions,
 * so a muscle acting on two joints (e.g. rectus femoris) lists both. Muscles that move no joint (face,
 * hyoid, breathing, abdominal compression) have no entry.
 */

export type Plane = 'S' | 'F' | 'T'

export const PLANES: Record<Plane, { la: string; he: string; axisLa: string; axisHe: string }> = {
  S: { la: 'Sagittal', he: 'מישור סגיטלי', axisLa: 'Mediolateral axis', axisHe: 'ציר מדיאלי-לטרלי (רוחבי)' },
  F: { la: 'Frontal', he: 'מישור פרונטלי', axisLa: 'Anteroposterior axis', axisHe: 'ציר קדמי-אחורי (סגיטלי)' },
  T: { la: 'Transverse', he: 'מישור רוחבי', axisLa: 'Longitudinal axis', axisHe: 'ציר אורכי' },
}

export type JointId =
  | 'hip'
  | 'knee'
  | 'ankle'
  | 'subtalar'
  | 'toes'
  | 'shoulder'
  | 'scapula'
  | 'sc'
  | 'elbow'
  | 'radioulnar'
  | 'wrist'
  | 'fingers'
  | 'thumb'
  | 'spine'
  | 'neck'
  | 'ao'
  | 'aa'
  | 'pelvis'
  | 'tmj'

export const JOINTS: Record<JointId, { la: string; en: string; he: string; type: string }> = {
  hip: { la: 'Articulatio coxae', en: 'Hip', he: 'מפרק הירך', type: 'כדור ומכתש, 3 צירים' },
  knee: { la: 'Articulatio genus', en: 'Knee', he: 'הברך', type: 'ציר מותאם' },
  ankle: { la: 'Articulatio talocruralis', en: 'Ankle', he: 'הקרסול', type: 'ציר, ציר אחד' },
  subtalar: { la: 'Articulatio subtalaris', en: 'Subtalar', he: 'המפרק התת-קרסולי', type: 'ציר אלכסוני אחד' },
  toes: {
    la: 'Articulationes digitorum pedis',
    en: 'Toes (MTP, IP)',
    he: 'אצבעות כף הרגל',
    type: 'MTP אליפטי, IP ציר',
  },
  shoulder: { la: 'Articulatio glenohumeralis', en: 'Shoulder', he: 'הכתף', type: 'כדור ומכתש, 3 צירים' },
  scapula: { la: 'Scapulothoracic', en: 'Scapula on rib cage', he: 'השכמה על בית החזה', type: 'מפרק פונקציונלי' },
  sc: { la: 'Articulatio sternoclavicularis', en: 'Sternoclavicular', he: 'הבריח ועצם החזה', type: 'אוכף' },
  elbow: { la: 'Articulatio cubiti', en: 'Elbow', he: 'המרפק', type: 'ציר, ציר אחד' },
  radioulnar: { la: 'Articulationes radioulnares', en: 'Forearm (radioulnar)', he: 'האמה', type: 'סבסב, ציר אחד' },
  wrist: { la: 'Articulatio radiocarpalis', en: 'Wrist', he: 'שורש כף היד', type: 'אליפטי, 2 צירים' },
  fingers: {
    la: 'Articulationes digitorum manus',
    en: 'Fingers (MCP, IP)',
    he: 'אצבעות היד',
    type: 'MCP אליפטי, IP ציר',
  },
  thumb: { la: 'Articulationes pollicis', en: 'Thumb (CMC, MCP, IP)', he: 'האגודל', type: 'CMC אוכף' },
  spine: { la: 'Columna vertebralis', en: 'Trunk (spine)', he: 'הגו ועמוד השדרה', type: 'דיסקים ומפרקי פאסטה' },
  neck: { la: 'Columna cervicalis', en: 'Neck', he: 'עמוד השדרה הצווארי', type: 'דיסקים ומפרקי פאסטה' },
  ao: { la: 'Articulatio atlantooccipitalis', en: 'Head on C1', he: 'הגולגולת על האטלס', type: 'אליפטי, 2 צירים' },
  aa: { la: 'Articulatio atlantoaxialis', en: 'C1 on C2', he: 'האטלס על האקסיס', type: 'סבסב, ציר אחד' },
  pelvis: { la: 'Pelvis', en: 'Pelvis', he: 'האגן', type: 'תנועת האגן כולו מעל הירכיים' },
  tmj: { la: 'Articulatio temporomandibularis', en: 'Jaw', he: 'הלסת', type: 'ציר עם החלקה' },
}

type MoveId =
  | 'flex'
  | 'ext'
  | 'abd'
  | 'add'
  | 'medRot'
  | 'latRot'
  | 'rot'
  | 'plantar'
  | 'dorsi'
  | 'inv'
  | 'ev'
  | 'pron'
  | 'sup'
  | 'radDev'
  | 'ulnDev'
  | 'latFlex'
  | 'elev'
  | 'dep'
  | 'protr'
  | 'retr'
  | 'upRot'
  | 'downRot'
  | 'postTilt'
  | 'hike'
  | 'opp'
  | 'close'
  | 'open'

const MOVES: Record<MoveId, { en: string; he: string; plane: Plane | null }> = {
  flex: { en: 'Flexion', he: 'כפיפה', plane: 'S' },
  ext: { en: 'Extension', he: 'פשיטה', plane: 'S' },
  abd: { en: 'Abduction', he: 'הרחקה', plane: 'F' },
  add: { en: 'Adduction', he: 'קירוב', plane: 'F' },
  medRot: { en: 'Medial rotation', he: 'סיבוב פנימי', plane: 'T' },
  latRot: { en: 'Lateral rotation', he: 'סיבוב חיצוני', plane: 'T' },
  rot: { en: 'Rotation', he: 'סיבוב', plane: 'T' },
  plantar: { en: 'Plantarflexion', he: 'כפיפה פלנטרית', plane: 'S' },
  dorsi: { en: 'Dorsiflexion', he: 'כפיפה גבית', plane: 'S' },
  inv: { en: 'Inversion', he: 'היפוך פנימה', plane: 'F' },
  ev: { en: 'Eversion', he: 'היפוך החוצה', plane: 'F' },
  pron: { en: 'Pronation', he: 'פרונציה', plane: 'T' },
  sup: { en: 'Supination', he: 'סופינציה', plane: 'T' },
  radDev: { en: 'Radial deviation', he: 'סטייה רדיאלית', plane: 'F' },
  ulnDev: { en: 'Ulnar deviation', he: 'סטייה אולנרית', plane: 'F' },
  latFlex: { en: 'Lateral flexion', he: 'כפיפה צידית', plane: 'F' },
  elev: { en: 'Elevation', he: 'הרמה', plane: 'F' },
  dep: { en: 'Depression', he: 'הורדה', plane: 'F' },
  protr: { en: 'Protraction', he: 'משיכה קדימה', plane: 'T' },
  retr: { en: 'Retraction', he: 'משיכה לאחור', plane: 'T' },
  upRot: { en: 'Upward rotation', he: 'סיבוב כלפי מעלה', plane: 'F' },
  downRot: { en: 'Downward rotation', he: 'סיבוב כלפי מטה', plane: 'F' },
  postTilt: { en: 'Posterior pelvic tilt', he: 'הטיה אחורית', plane: 'S' },
  hike: { en: 'Elevation (hip hiking)', he: 'הרמת צד אחד של האגן', plane: 'F' },
  opp: { en: 'Opposition', he: 'אופוזיציה (תנועה משולבת)', plane: null },
  close: { en: 'Elevation (closing)', he: 'הרמת הלסת, סגירת הפה', plane: 'S' },
  open: { en: 'Depression & protrusion', he: 'פתיחת הפה ודחיפת הלסת קדימה', plane: null },
}

/** The thumb is turned about 90° from the fingers, so its planes are swapped (Neumann). */
const THUMB_PLANE: Partial<Record<MoveId, Plane>> = { flex: 'F', ext: 'F', abd: 'S', add: 'S' }

type Spec = [JointId, ...MoveId[]][]

const HIP_LR: Spec = [['hip', 'latRot']]

const DATA: Record<string, Spec> = {
  // lower limb
  rectus_femoris: [
    ['knee', 'ext'],
    ['hip', 'flex'],
  ],
  vastus_lateralis: [['knee', 'ext']],
  vastus_medialis: [['knee', 'ext']],
  vastus_intermedius: [['knee', 'ext']],
  sartorius: [
    ['hip', 'flex', 'abd', 'latRot'],
    ['knee', 'flex'],
  ],
  iliopsoas: [['hip', 'flex']],
  gracilis: [
    ['hip', 'add'],
    ['knee', 'flex'],
  ],
  adductor_longus: [['hip', 'add']],
  adductor_brevis: [['hip', 'add']],
  adductor_magnus: [['hip', 'add', 'ext']],
  pectineus: [['hip', 'add', 'flex']],
  biceps_femoris: [
    ['knee', 'flex'],
    ['hip', 'ext'],
  ],
  semitendinosus: [
    ['knee', 'flex'],
    ['hip', 'ext'],
  ],
  semimembranosus: [
    ['knee', 'flex'],
    ['hip', 'ext'],
  ],
  gluteus_maximus: [['hip', 'ext', 'latRot']],
  gluteus_medius: [['hip', 'abd']],
  gluteus_minimus: [['hip', 'abd', 'medRot']],
  tensor_fasciae_latae: [['hip', 'abd', 'flex', 'medRot']],
  piriformis: HIP_LR,
  obturator_externus: HIP_LR,
  obturator_internus: HIP_LR,
  superior_gemellus: HIP_LR,
  inferior_gemellus: HIP_LR,
  quadratus_femoris: HIP_LR,
  gastrocnemius: [
    ['ankle', 'plantar'],
    ['knee', 'flex'],
  ],
  soleus: [['ankle', 'plantar']],
  plantaris: [
    ['ankle', 'plantar'],
    ['knee', 'flex'],
  ],
  popliteus: [['knee', 'medRot', 'flex']],
  tibialis_anterior: [
    ['ankle', 'dorsi'],
    ['subtalar', 'inv'],
  ],
  tibialis_posterior: [
    ['subtalar', 'inv'],
    ['ankle', 'plantar'],
  ],
  fibularis_longus: [
    ['subtalar', 'ev'],
    ['ankle', 'plantar'],
  ],
  fibularis_brevis: [['subtalar', 'ev']],
  fibularis_tertius: [
    ['ankle', 'dorsi'],
    ['subtalar', 'ev'],
  ],
  extensor_digitorum_longus: [
    ['toes', 'ext'],
    ['ankle', 'dorsi'],
  ],
  extensor_hallucis_longus: [
    ['toes', 'ext'],
    ['ankle', 'dorsi'],
  ],
  flexor_digitorum_longus: [
    ['toes', 'flex'],
    ['ankle', 'plantar'],
  ],
  flexor_hallucis_longus: [
    ['toes', 'flex'],
    ['ankle', 'plantar'],
  ],
  flexor_hallucis_brevis: [['toes', 'flex']],
  adductor_hallucis: [['toes', 'add']],
  // shoulder & upper limb
  deltoid: [['shoulder', 'abd', 'flex', 'ext', 'medRot', 'latRot']],
  supraspinatus: [['shoulder', 'abd']],
  infraspinatus: [['shoulder', 'latRot']],
  teres_minor: [['shoulder', 'latRot']],
  subscapularis: [['shoulder', 'medRot']],
  teres_major: [['shoulder', 'add', 'ext', 'medRot']],
  latissimus_dorsi: [['shoulder', 'ext', 'add', 'medRot']],
  pectoralis_major: [['shoulder', 'add', 'medRot', 'flex']],
  coracobrachialis: [['shoulder', 'flex', 'add']],
  biceps_brachii: [
    ['elbow', 'flex'],
    ['radioulnar', 'sup'],
  ],
  brachialis: [['elbow', 'flex']],
  brachioradialis: [['elbow', 'flex']],
  triceps_brachii: [['elbow', 'ext']],
  anconeus: [['elbow', 'ext']],
  pronator_teres: [['radioulnar', 'pron']],
  pronator_quadratus: [['radioulnar', 'pron']],
  supinator: [['radioulnar', 'sup']],
  pectoralis_minor: [['scapula', 'protr', 'dep']],
  serratus_anterior: [['scapula', 'protr', 'upRot']],
  trapezius: [['scapula', 'elev', 'retr', 'dep', 'upRot']],
  rhomboids: [['scapula', 'retr']],
  levator_scapulae: [['scapula', 'elev', 'downRot']],
  subclavius: [['sc', 'dep']],
  flexor_carpi_radialis: [['wrist', 'flex', 'radDev']],
  palmaris_longus: [['wrist', 'flex']],
  flexor_carpi_ulnaris: [['wrist', 'flex', 'ulnDev']],
  extensor_carpi_radialis_longus: [['wrist', 'ext', 'radDev']],
  extensor_carpi_radialis_brevis: [['wrist', 'ext']],
  extensor_carpi_ulnaris: [['wrist', 'ext', 'ulnDev']],
  flexor_digitorum_superficialis: [['fingers', 'flex']],
  flexor_digitorum_profundus: [['fingers', 'flex']],
  extensor_digitorum: [['fingers', 'ext']],
  extensor_digiti_minimi: [['fingers', 'ext']],
  extensor_indicis: [['fingers', 'ext']],
  lumbrical_muscles_of_hand: [['fingers', 'flex', 'ext']],
  dorsal_interossei_muscles_of_hand: [['fingers', 'abd']],
  palmar_interossei_muscles: [['fingers', 'add']],
  abductor_digiti_minimi_of_hand: [['fingers', 'abd']],
  flexor_digiti_minimi_of_hand: [['fingers', 'flex']],
  opponens_digiti_minimi_of_hand: [['fingers', 'opp']],
  flexor_pollicis_longus: [['thumb', 'flex']],
  flexor_pollicis_brevis: [['thumb', 'flex']],
  extensor_pollicis_longus: [['thumb', 'ext']],
  extensor_pollicis_brevis: [['thumb', 'ext']],
  abductor_pollicis_longus: [['thumb', 'abd']],
  abductor_pollicis_brevis: [['thumb', 'abd']],
  adductor_pollicis: [['thumb', 'add']],
  opponens_pollicis: [['thumb', 'opp']],
  // trunk
  erector_spinae: [['spine', 'ext', 'latFlex']],
  multifidus: [['spine', 'ext']],
  semispinalis: [
    ['spine', 'ext'],
    ['neck', 'ext'],
  ],
  rotatores: [['spine', 'rot', 'ext']],
  interspinales: [['spine', 'ext']],
  intertransversarii: [['spine', 'latFlex']],
  quadratus_lumborum: [
    ['spine', 'latFlex'],
    ['pelvis', 'hike'],
  ],
  rectus_abdominis: [
    ['spine', 'flex'],
    ['pelvis', 'postTilt'],
  ],
  external_oblique: [['spine', 'flex', 'rot', 'latFlex']],
  internal_oblique: [['spine', 'flex', 'rot', 'latFlex']],
  // neck & head
  sternocleidomastoid: [['neck', 'flex', 'latFlex', 'rot']],
  scalenes: [['neck', 'latFlex']],
  splenius: [['neck', 'ext', 'rot', 'latFlex']],
  longus_colli: [['neck', 'flex']],
  longus_capitis: [
    ['ao', 'flex'],
    ['neck', 'flex'],
  ],
  rectus_anterior_capitis: [['ao', 'flex']],
  rectus_lateralis_capitis: [['ao', 'latFlex']],
  rectus_posterior_major_capitis: [
    ['ao', 'ext'],
    ['aa', 'rot'],
  ],
  rectus_posterior_minor_capitis: [['ao', 'ext']],
  obliquus_superior_capitis: [['ao', 'ext', 'latFlex']],
  obliquus_inferior_capitis: [['aa', 'rot']],
  temporalis: [['tmj', 'close']],
  masseter: [['tmj', 'close']],
  medial_pterygoid: [['tmj', 'close']],
  lateral_pterygoid: [['tmj', 'open']],
}

export interface JointMove {
  en: string
  he: string
  plane: Plane | null
}
export interface JointAction {
  joint: JointId
  moves: JointMove[]
}

export function jointActions(muscleId: string): JointAction[] {
  return (DATA[muscleId] ?? []).map(([joint, ...moves]) => ({
    joint,
    moves: moves.map((id) => ({
      ...MOVES[id],
      plane: joint === 'thumb' ? (THUMB_PLANE[id] ?? MOVES[id].plane) : MOVES[id].plane,
    })),
  }))
}

/** "Rectus femoris" crosses two joints: useful for quizzes and for the card. */
export const jointsOf = (muscleId: string): JointId[] => (DATA[muscleId] ?? []).map(([j]) => j)
