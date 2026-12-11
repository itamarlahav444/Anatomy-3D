import type { JointPose } from './motions'

/** Joint angles of an exercise position. `trunk` = forward lean of the trunk from vertical (deg, negative = backwards). */
export type ExPose = Partial<JointPose> & { trunk?: number }

/**
 * What stays fixed in space while the body moves:
 * ankle = feet planted, toe = balls of the feet (calf raise), hand = hands on a bar / floor, hip = seated / lying.
 * `at` = offset [dy, dz] in metres from that point's position in the standing model.
 */
export interface Anchor {
  point: 'ankle' | 'toe' | 'hand' | 'hip'
  at?: [number, number]
}

export type ExCategory = 'legs' | 'push' | 'pull' | 'shoulders' | 'arms' | 'pelvis' | 'stretch'

export interface JointAction {
  /** English name of the joint action (shown first). */
  en: string
  he: string
  muscles: string[]
}

export interface Exercise {
  id: string
  en: string
  he: string
  aliases: string[]
  category: ExCategory
  /** Position at the start of a repetition. */
  start: ExPose
  /** Position at the turning point. */
  end: ExPose
  /** Right-side joints that differ from `start` / `end` (one-legged or one-armed positions). */
  startR?: ExPose
  endR?: ExPose
  /** A stretch: move into the position, hold it, release. `primary` = muscles being lengthened. */
  stretch?: boolean
  /** Muscle work in the first half of the rep (start → end). */
  first: 'concentric' | 'eccentric'
  anchor: Anchor
  view: 'side' | 'front' | 'back'
  /** Simple equipment drawn in the scene. */
  props?: ('bench' | 'seat' | 'bar' | 'dipbars')[]
  /** Closer camera: [height of the point to look at, distance]. */
  frame?: [number, number]
  /** Prime movers (highlighted orange). */
  primary: string[]
  /** Synergists and stabilisers (highlighted yellow). */
  secondary: string[]
  /** Joint actions of the concentric (lifting) phase and the muscles that produce them. */
  actions: JointAction[]
  cues: string[]
}

export const EX_CATEGORIES: { id: ExCategory; he: string }[] = [
  { id: 'legs', he: 'רגליים' },
  { id: 'push', he: 'דחיקה' },
  { id: 'pull', he: 'משיכה' },
  { id: 'shoulders', he: 'כתפיים' },
  { id: 'arms', he: 'ידיים' },
  { id: 'pelvis', he: 'אגן' },
  { id: 'stretch', he: 'מתיחות' },
]

const QUADS = ['rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'vastus_intermedius']
const VASTI = ['vastus_lateralis', 'vastus_medialis', 'vastus_intermedius']
const HAMS = ['biceps_femoris', 'semitendinosus', 'semimembranosus']
const CORE = ['rectus_abdominis', 'transversus_abdominis', 'external_oblique', 'internal_oblique']

/** Feet stay flat on the floor: ankle dorsiflexion follows from the trunk, hip and knee angles. */
const flat = (p: ExPose): ExPose => ({ ...p, ankleDorsi: (p.kneeFlex ?? 0) - (p.hipFlex ?? 0) + (p.trunk ?? 0) })

const SEATED: ExPose = { hipFlex: 90, kneeFlex: 90 }
const SEAT: Anchor = { point: 'hip', at: [-0.41, 0] }

const RAW: Exercise[] = [
  // ───────── legs ─────────
  {
    id: 'squat',
    en: 'Squat',
    he: 'סקוואט',
    aliases: [
      'back squat',
      'front squat',
      'goblet squat',
      'air squat',
      'bodyweight squat',
      'סקווט',
      'כריעה',
      'כפיפות ברכיים',
      'סקוואט גובלט',
    ],
    category: 'legs',
    start: flat({ shoulderFlex: 90 }),
    end: flat({ trunk: 40, hipFlex: 125, kneeFlex: 115, shoulderFlex: 130 }),
    first: 'eccentric',
    anchor: { point: 'ankle' },
    view: 'side',
    primary: [...QUADS, 'gluteus_maximus', 'adductor_magnus'],
    secondary: [...HAMS, 'gluteus_medius', 'soleus', 'erector_spinae', 'multifidus', 'transversus_abdominis'],
    actions: [
      { en: 'Knee extension', he: 'פשיטת ברך', muscles: QUADS },
      { en: 'Hip extension', he: 'פשיטת ירך', muscles: ['gluteus_maximus', 'adductor_magnus', ...HAMS] },
      { en: 'Ankle plantarflexion', he: 'כפיפה פלנטרית בקרסול', muscles: ['soleus'] },
    ],
    cues: [
      'הירידה היא השלב האקסצנטרי והעלייה היא הקונצנטרי.',
      'ה-Gluteus medius מונע קריסת ברכיים פנימה (Valgus).',
      'ה-Hamstrings דו-מפרקיים: מאריכים ירך אבל גם מכופפים ברך, ולכן עבודתם בסקוואט מתונה.',
      'גב ניטרלי: Erector spinae ושרירי הבטן עובדים איזומטרית.',
    ],
  },
  {
    id: 'deadlift',
    en: 'Deadlift',
    he: 'דדליפט',
    aliases: ['conventional deadlift', 'DL', 'דד ליפט', 'הרמת מתים', 'מתה'],
    category: 'legs',
    start: flat({ trunk: 55, hipFlex: 95, kneeFlex: 60, shoulderFlex: 55 }),
    end: flat({}),
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'side',
    primary: ['gluteus_maximus', 'adductor_magnus', ...HAMS, ...VASTI, 'erector_spinae'],
    secondary: [
      'rectus_femoris',
      'multifidus',
      'quadratus_lumborum',
      'trapezius',
      'rhomboids',
      'latissimus_dorsi',
      ...CORE.slice(0, 2),
      'soleus',
    ],
    actions: [
      { en: 'Hip extension', he: 'פשיטת ירך', muscles: ['gluteus_maximus', 'adductor_magnus', ...HAMS] },
      { en: 'Knee extension', he: 'פשיטת ברך', muscles: VASTI },
      {
        en: 'Spine: isometric extension',
        he: 'עמוד שדרה: החזקה איזומטרית',
        muscles: ['erector_spinae', 'multifidus', 'quadratus_lumborum'],
      },
    ],
    cues: [
      'העלייה מהרצפה היא השלב הקונצנטרי.',
      'ה-Latissimus dorsi מצמיד את המוט לגוף, וה-Trapezius וה-Rhomboids מחזיקים את השכמות.',
      'הגב לא אמור להתכופף: זוקפי הגו עובדים כמעט רק איזומטרית.',
    ],
  },
  {
    id: 'rdl',
    en: 'Romanian deadlift',
    he: 'דדליפט רומני',
    aliases: [
      'RDL',
      'stiff leg deadlift',
      'SLDL',
      'רומני',
      'דדליפט רגליים ישרות',
      'good morning',
      'גוד מורנינג',
      'hip hinge',
    ],
    category: 'legs',
    start: flat({}),
    end: flat({ trunk: 70, hipFlex: 85, kneeFlex: 20, shoulderFlex: 70 }),
    first: 'eccentric',
    anchor: { point: 'ankle' },
    view: 'side',
    primary: [...HAMS, 'gluteus_maximus'],
    secondary: [
      'adductor_magnus',
      'erector_spinae',
      'multifidus',
      'latissimus_dorsi',
      'trapezius',
      'transversus_abdominis',
    ],
    actions: [
      { en: 'Hip extension', he: 'פשיטת ירך', muscles: [...HAMS, 'gluteus_maximus', 'adductor_magnus'] },
      { en: 'Spine: isometric extension', he: 'עמוד שדרה: החזקה איזומטרית', muscles: ['erector_spinae', 'multifidus'] },
    ],
    cues: [
      'תנועת Hip hinge: הירך זזה הרבה והברך כמעט לא, ולכן ה-Hamstrings נמתחים בירידה.',
      'הירידה היא האקסצנטרי. עוצרים כשהאגן מפסיק לנטות קדימה, לפני שהגב מתעגל.',
    ],
  },
  {
    id: 'calf_raise',
    en: 'Standing calf raise',
    he: 'הרמת עקבים בעמידה',
    aliases: ['calf raise', 'calves', 'הרמות עקבים', 'עקבים', 'תאומים', 'שוקיים', 'כף רגל'],
    category: 'legs',
    start: {},
    end: { ankleDorsi: -35 },
    first: 'concentric',
    anchor: { point: 'toe' },
    view: 'side',
    frame: [0.35, 1.7],
    primary: ['gastrocnemius', 'soleus'],
    secondary: ['tibialis_posterior', 'fibularis_longus'],
    actions: [
      {
        en: 'Ankle plantarflexion',
        he: 'כפיפה פלנטרית בקרסול',
        muscles: ['gastrocnemius', 'soleus', 'tibialis_posterior', 'fibularis_longus'],
      },
    ],
    cues: ['בברך ישרה ה-Gastrocnemius במתיחה טובה ולכן הוא עובד חזק. השווה להרמת עקבים בישיבה.'],
  },
  {
    id: 'seated_calf_raise',
    en: 'Seated calf raise',
    he: 'הרמת עקבים בישיבה',
    aliases: ['seated calves', 'soleus raise', 'עקבים בישיבה', 'סוליאוס'],
    category: 'legs',
    start: { ...SEATED, ankleDorsi: 15 },
    end: { ...SEATED, ankleDorsi: -30 },
    first: 'concentric',
    anchor: SEAT,
    view: 'side',
    frame: [0.35, 1.9],
    props: ['seat'],
    primary: ['soleus'],
    secondary: ['gastrocnemius', 'tibialis_posterior', 'fibularis_longus'],
    actions: [{ en: 'Ankle plantarflexion', he: 'כפיפה פלנטרית בקרסול', muscles: ['soleus', 'gastrocnemius'] }],
    cues: ['בברך כפופה ה-Gastrocnemius מקוצר מראש (Active insufficiency), ולכן ה-Soleus עושה את רוב העבודה.'],
  },
  {
    id: 'leg_extension',
    en: 'Leg extension',
    he: 'פשיטת ברכיים במכונה',
    aliases: ['knee extension', 'quad extension', 'פשיטת ברך', 'פשיטות ברכיים', 'מכונת ארבע ראשי', 'יישור רגליים'],
    category: 'legs',
    start: SEATED,
    end: { hipFlex: 90, kneeFlex: 0 },
    first: 'concentric',
    anchor: SEAT,
    view: 'side',
    props: ['seat'],
    primary: QUADS,
    secondary: [],
    actions: [{ en: 'Knee extension', he: 'פשיטת ברך', muscles: QUADS }],
    cues: [
      'תרגיל מבודד (שרשרת פתוחה) לארבע-ראשי.',
      'בישיבה הירך כפופה, ולכן ה-Rectus femoris מקוצר בקצהו העליון ותורם פחות מה-Vasti.',
    ],
  },
  {
    id: 'leg_curl',
    en: 'Seated leg curl',
    he: 'כפיפת ברכיים במכונה',
    aliases: ['leg curl', 'hamstring curl', 'lying leg curl', 'כפיפת ברך', 'כפיפות ברכיים במכונה', 'המסטרינג'],
    category: 'legs',
    start: { hipFlex: 90, kneeFlex: 10 },
    end: { hipFlex: 90, kneeFlex: 100 },
    first: 'concentric',
    anchor: SEAT,
    view: 'side',
    props: ['seat'],
    primary: HAMS,
    secondary: ['gastrocnemius', 'sartorius', 'gracilis', 'popliteus'],
    actions: [{ en: 'Knee flexion', he: 'כפיפת ברך', muscles: [...HAMS, 'gastrocnemius', 'sartorius', 'gracilis'] }],
    cues: ['בישיבה הירך כפופה וה-Hamstrings מתוחים מלמעלה, ולכן הם עובדים כאן באורך ארוך יותר מאשר בשכיבה.'],
  },

  // ───────── push ─────────
  {
    id: 'bench_press',
    en: 'Bench press',
    he: 'לחיצת חזה',
    aliases: ['barbell bench', 'dumbbell press', 'chest press', 'bench', 'לחיצת חזה בשכיבה', 'חזה', 'לחיצה'],
    category: 'push',
    start: { trunk: -90, kneeFlex: 90, ankleDorsi: 0, shoulderFlex: 90 },
    end: { trunk: -90, kneeFlex: 90, ankleDorsi: 0, shoulderAbd: 65, elbowFlex: 95 },
    first: 'eccentric',
    anchor: { point: 'hip', at: [-0.41, 0.35] },
    view: 'side',
    props: ['bench'],
    primary: ['pectoralis_major', 'triceps_brachii', 'deltoid'],
    secondary: ['serratus_anterior', 'coracobrachialis', 'subscapularis', 'infraspinatus', 'biceps_brachii'],
    actions: [
      {
        en: 'Shoulder horizontal adduction',
        he: 'קירוב אופקי של הכתף',
        muscles: ['pectoralis_major', 'deltoid', 'coracobrachialis'],
      },
      { en: 'Elbow extension', he: 'פשיטת מרפק', muscles: ['triceps_brachii'] },
      { en: 'Scapular protraction', he: 'הרחקת השכמה (פרוטרקציה)', muscles: ['serratus_anterior'] },
    ],
    cues: [
      'הראש הקדמי של ה-Deltoid עובד, ושרירי ה-Rotator cuff מייצבים את ראש עצם הזרוע.',
      'ככל שהמרפקים יוצאים יותר הצידה, ה-Pectoralis major עובד יותר והכתף בעומס גדול יותר.',
    ],
  },
  {
    id: 'push_up',
    en: 'Push-up',
    he: 'שכיבת סמיכה',
    aliases: ['push up', 'pushup', 'press up', 'שכיבות סמיכה', 'שכיבות שמיכה', 'סמיכה'],
    category: 'push',
    start: { trunk: 66, shoulderFlex: 66 },
    end: { trunk: 85, shoulderFlex: -29, elbowFlex: 114 },
    first: 'eccentric',
    anchor: { point: 'hand', at: [-0.82, 0.62] },
    view: 'side',
    primary: ['pectoralis_major', 'triceps_brachii', 'deltoid'],
    secondary: ['serratus_anterior', 'coracobrachialis', ...CORE, 'gluteus_maximus', 'rectus_femoris'],
    actions: [
      {
        en: 'Shoulder flexion / horizontal adduction',
        he: 'כפיפה וקירוב אופקי של הכתף',
        muscles: ['pectoralis_major', 'deltoid', 'coracobrachialis'],
      },
      { en: 'Elbow extension', he: 'פשיטת מרפק', muscles: ['triceps_brachii'] },
      { en: 'Scapular protraction', he: 'הרחקת השכמה (פרוטרקציה)', muscles: ['serratus_anterior'] },
      { en: 'Trunk: isometric (plank)', he: 'גו: החזקה איזומטרית (פלאנק)', muscles: CORE },
    ],
    cues: [
      'כמו לחיצת חזה, אבל בשרשרת סגורה: הידיים קבועות והגוף זז.',
      'שרירי הבטן והישבן מחזיקים את הגוף ישר כמו קרש. חולשה של ה-Serratus anterior תיראה כשכמה מכונפת.',
    ],
  },
  {
    id: 'dumbbell_fly',
    en: 'Dumbbell fly',
    he: 'פרפר עם משקולות',
    aliases: ['chest fly', 'fly', 'flyes', 'pec deck', 'cable crossover', 'פרפר', 'פלאי', 'קרוס אובר'],
    category: 'push',
    start: { trunk: -90, kneeFlex: 90, ankleDorsi: 0, shoulderFlex: 90, elbowFlex: 15 },
    end: { trunk: -90, kneeFlex: 90, ankleDorsi: 0, shoulderAbd: 85, elbowFlex: 15 },
    first: 'eccentric',
    anchor: { point: 'hip', at: [-0.41, 0.35] },
    view: 'side',
    props: ['bench'],
    primary: ['pectoralis_major', 'deltoid'],
    secondary: ['coracobrachialis', 'biceps_brachii', 'serratus_anterior', 'subscapularis'],
    actions: [
      {
        en: 'Shoulder horizontal adduction',
        he: 'קירוב אופקי של הכתף',
        muscles: ['pectoralis_major', 'deltoid', 'coracobrachialis'],
      },
    ],
    cues: ['המרפק נשאר קבוע ומעט כפוף, כך שהעבודה מבודדת לכתף. ה-Biceps brachii מחזיק את המרפק.'],
  },
  {
    id: 'dips',
    en: 'Dips',
    he: 'מקבילים',
    aliases: ['dip', 'parallel bar dips', 'bench dips', 'triceps dips', 'דיפס', 'מקבילים'],
    category: 'push',
    start: { trunk: 5, shoulderFlex: 5, kneeFlex: 70 },
    end: { trunk: 20, shoulderFlex: -40, elbowFlex: 85, kneeFlex: 70 },
    first: 'eccentric',
    anchor: { point: 'hand', at: [0.25, 0] },
    view: 'side',
    props: ['dipbars'],
    primary: ['triceps_brachii', 'pectoralis_major', 'deltoid'],
    secondary: ['pectoralis_minor', 'latissimus_dorsi', 'trapezius', 'rhomboids', 'serratus_anterior'],
    actions: [
      { en: 'Elbow extension', he: 'פשיטת מרפק', muscles: ['triceps_brachii'] },
      {
        en: 'Shoulder flexion (from extension)',
        he: 'כפיפת כתף (מתוך פשיטה)',
        muscles: ['pectoralis_major', 'deltoid'],
      },
      {
        en: 'Scapular depression',
        he: 'הורדת השכמה (דפרסיה)',
        muscles: ['pectoralis_minor', 'trapezius', 'latissimus_dorsi'],
      },
    ],
    cues: [
      'הטיית הגו קדימה מעבירה עבודה לחזה; גו זקוף מדגיש את ה-Triceps.',
      'בתחתית הכתף בפשיטה גדולה, לכן לא לרדת עמוק מדי עם כתף רגישה.',
    ],
  },

  // ───────── pull ─────────
  {
    id: 'pull_up',
    en: 'Pull-up',
    he: 'מתח',
    aliases: ['pull up', 'pullup', 'chin up', 'chinup', 'chin-up', 'עליות מתח', 'מתח'],
    category: 'pull',
    start: { shoulderAbd: 150, shoulderRot: 90 },
    end: { shoulderAbd: 40, shoulderRot: 90, elbowFlex: 120 },
    first: 'concentric',
    anchor: { point: 'hand', at: [1.12, 0] },
    view: 'back',
    props: ['bar'],
    primary: ['latissimus_dorsi', 'teres_major', 'biceps_brachii', 'brachialis'],
    secondary: [
      'brachioradialis',
      'trapezius',
      'rhomboids',
      'pectoralis_major',
      'deltoid',
      'infraspinatus',
      'teres_minor',
      'rectus_abdominis',
    ],
    actions: [
      { en: 'Shoulder adduction', he: 'קירוב כתף', muscles: ['latissimus_dorsi', 'teres_major', 'pectoralis_major'] },
      { en: 'Elbow flexion', he: 'כפיפת מרפק', muscles: ['biceps_brachii', 'brachialis', 'brachioradialis'] },
      {
        en: 'Scapular downward rotation & retraction',
        he: 'סיבוב השכמה מטה וקירובה',
        muscles: ['rhomboids', 'trapezius'],
      },
    ],
    cues: [
      'באחיזה הפוכה (Chin-up) ה-Biceps brachii עובד יותר.',
      'מתחילים מתלייה מלאה ומושכים את השכמות מטה לפני כפיפת המרפקים.',
    ],
  },
  {
    id: 'lat_pulldown',
    en: 'Lat pulldown',
    he: 'פולי עליון',
    aliases: ['pulldown', 'pull down', 'lat pull', 'פולי', 'משיכת פולי', 'משיכה לחזה', 'פולי עליון רחב'],
    category: 'pull',
    start: { ...SEATED, shoulderAbd: 150, shoulderRot: 90 },
    end: { ...SEATED, shoulderAbd: 40, shoulderRot: 90, elbowFlex: 120 },
    first: 'concentric',
    anchor: SEAT,
    view: 'back',
    props: ['seat'],
    primary: ['latissimus_dorsi', 'teres_major', 'biceps_brachii', 'brachialis'],
    secondary: ['brachioradialis', 'trapezius', 'rhomboids', 'deltoid', 'infraspinatus', 'teres_minor'],
    actions: [
      { en: 'Shoulder adduction', he: 'קירוב כתף', muscles: ['latissimus_dorsi', 'teres_major'] },
      { en: 'Elbow flexion', he: 'כפיפת מרפק', muscles: ['biceps_brachii', 'brachialis', 'brachioradialis'] },
      {
        en: 'Scapular downward rotation & retraction',
        he: 'סיבוב השכמה מטה וקירובה',
        muscles: ['rhomboids', 'trapezius'],
      },
    ],
    cues: ['אותה תנועה כמו מתח, אבל בשרשרת פתוחה ועם משקל מתכוונן.', 'מושכים לחזה העליון, לא מאחורי הראש.'],
  },
  {
    id: 'bent_over_row',
    en: 'Bent-over row',
    he: 'חתירה בהטיה',
    aliases: ['barbell row', 'dumbbell row', 'row', 'rows', 'one arm row', 'חתירה', 'חתירה עם מוט', 'חתירה עם משקולת'],
    category: 'pull',
    start: flat({ trunk: 45, hipFlex: 60, kneeFlex: 20, shoulderFlex: 45, elbowFlex: 5 }),
    end: flat({ trunk: 45, hipFlex: 60, kneeFlex: 20, shoulderFlex: -40, elbowFlex: 100 }),
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'side',
    primary: ['latissimus_dorsi', 'teres_major', 'rhomboids', 'trapezius', 'deltoid'],
    secondary: [
      'biceps_brachii',
      'brachialis',
      'brachioradialis',
      'infraspinatus',
      'teres_minor',
      'erector_spinae',
      'multifidus',
      ...HAMS,
      'gluteus_maximus',
    ],
    actions: [
      { en: 'Shoulder extension', he: 'פשיטת כתף', muscles: ['latissimus_dorsi', 'teres_major', 'deltoid'] },
      { en: 'Scapular retraction', he: 'קירוב השכמות', muscles: ['rhomboids', 'trapezius'] },
      { en: 'Elbow flexion', he: 'כפיפת מרפק', muscles: ['biceps_brachii', 'brachialis', 'brachioradialis'] },
      {
        en: 'Trunk & hip: isometric hold',
        he: 'גו וירך: החזקה איזומטרית',
        muscles: ['erector_spinae', ...HAMS, 'gluteus_maximus'],
      },
    ],
    cues: [
      'הראש האחורי של ה-Deltoid מושך את הזרוע לאחור.',
      'הגב נשאר ישר לאורך כל הסט: זוקפי הגו וה-Hamstrings עובדים איזומטרית.',
    ],
  },
  {
    id: 'seated_row',
    en: 'Seated cable row',
    he: 'חתירה בישיבה',
    aliases: ['cable row', 'seated row', 'low row', 'machine row', 'פולי תחתון', 'חתירה בכבל', 'חתירה במכונה'],
    category: 'pull',
    start: { hipFlex: 90, kneeFlex: 20, ankleDorsi: 10, shoulderFlex: 85 },
    end: { hipFlex: 90, kneeFlex: 20, ankleDorsi: 10, shoulderFlex: -30, elbowFlex: 110 },
    first: 'concentric',
    anchor: { point: 'hip', at: [-0.7, 0] },
    view: 'side',
    primary: ['latissimus_dorsi', 'teres_major', 'rhomboids', 'trapezius', 'deltoid'],
    secondary: ['biceps_brachii', 'brachialis', 'brachioradialis', 'infraspinatus', 'teres_minor', 'erector_spinae'],
    actions: [
      { en: 'Shoulder extension', he: 'פשיטת כתף', muscles: ['latissimus_dorsi', 'teres_major', 'deltoid'] },
      { en: 'Scapular retraction', he: 'קירוב השכמות', muscles: ['rhomboids', 'trapezius'] },
      { en: 'Elbow flexion', he: 'כפיפת מרפק', muscles: ['biceps_brachii', 'brachialis', 'brachioradialis'] },
    ],
    cues: ['מסיימים בקירוב השכמות ולא בהטיית הגו לאחור.'],
  },

  // ───────── shoulders ─────────
  {
    id: 'overhead_press',
    en: 'Overhead press',
    he: 'לחיצת כתפיים',
    aliases: [
      'shoulder press',
      'military press',
      'OHP',
      'dumbbell shoulder press',
      'arnold press',
      'לחיצת כתפיים בעמידה',
      'לחיצה מעל הראש',
      'כתפיים',
    ],
    category: 'shoulders',
    start: { shoulderAbd: 75, shoulderRot: 90, elbowFlex: 105 },
    end: { shoulderAbd: 168, shoulderRot: 90, elbowFlex: 5 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'front',
    primary: ['deltoid', 'triceps_brachii'],
    secondary: [
      'trapezius',
      'serratus_anterior',
      'supraspinatus',
      'pectoralis_major',
      'erector_spinae',
      'rectus_abdominis',
      'transversus_abdominis',
    ],
    actions: [
      {
        en: 'Shoulder abduction / flexion',
        he: 'הרחקה וכפיפה של הכתף',
        muscles: ['deltoid', 'supraspinatus', 'pectoralis_major'],
      },
      { en: 'Elbow extension', he: 'פשיטת מרפק', muscles: ['triceps_brachii'] },
      { en: 'Scapular upward rotation', he: 'סיבוב השכמה מעלה', muscles: ['trapezius', 'serratus_anterior'] },
    ],
    cues: [
      'כדי להרים יד מעל הראש השכמה חייבת להסתובב מעלה (Scapulohumeral rhythm): ה-Trapezius וה-Serratus anterior עובדים יחד.',
      'בטן אסופה כדי לא לקשת את הגב.',
    ],
  },
  {
    id: 'lateral_raise',
    en: 'Lateral raise',
    he: 'הרחקת כתפיים לצדדים',
    aliases: ['side raise', 'lateral raises', 'side lateral', 'הרחקה לצדדים', 'פרפר לצדדים', 'הרמה לצדדים', 'צדדי'],
    category: 'shoulders',
    start: { shoulderAbd: 5, elbowFlex: 10 },
    end: { shoulderAbd: 85, elbowFlex: 10 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'front',
    primary: ['deltoid', 'supraspinatus'],
    secondary: ['trapezius', 'serratus_anterior'],
    actions: [
      { en: 'Shoulder abduction', he: 'הרחקת כתף', muscles: ['deltoid', 'supraspinatus'] },
      { en: 'Scapular upward rotation', he: 'סיבוב השכמה מעלה', muscles: ['trapezius', 'serratus_anterior'] },
    ],
    cues: [
      'ה-Supraspinatus מתחיל את ההרחקה וה-Deltoid (הראש האמצעי) ממשיך.',
      'עד גובה הכתף בערך, בלי להרים את הכתפיים לאוזניים.',
    ],
  },
  {
    id: 'front_raise',
    en: 'Front raise',
    he: 'הרמה קדמית',
    aliases: ['front raises', 'front delt raise', 'הרמת ידיים קדימה', 'כפיפת כתף'],
    category: 'shoulders',
    start: { shoulderFlex: 0, elbowFlex: 5 },
    end: { shoulderFlex: 90, elbowFlex: 5 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'side',
    primary: ['deltoid', 'pectoralis_major'],
    secondary: ['coracobrachialis', 'biceps_brachii', 'serratus_anterior', 'trapezius'],
    actions: [
      {
        en: 'Shoulder flexion',
        he: 'כפיפת כתף',
        muscles: ['deltoid', 'pectoralis_major', 'coracobrachialis', 'biceps_brachii'],
      },
    ],
    cues: ['עובדים הראש הקדמי של ה-Deltoid והחלק הקלביקולרי של ה-Pectoralis major.'],
  },
  {
    id: 'external_rotation',
    en: 'Shoulder external rotation',
    he: 'סיבוב חיצוני של הכתף',
    aliases: [
      'external rotation',
      'band external rotation',
      'cable external rotation',
      'ER',
      'rotator cuff',
      'סיבוב חיצוני',
      'רוטטור קאף',
      'גומייה',
    ],
    category: 'shoulders',
    start: { elbowFlex: 90, shoulderRot: -10 },
    end: { elbowFlex: 90, shoulderRot: 65 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'front',
    frame: [1.15, 2.1],
    primary: ['infraspinatus', 'teres_minor'],
    secondary: ['deltoid', 'supraspinatus', 'rhomboids', 'trapezius'],
    actions: [
      {
        en: 'Shoulder external rotation',
        he: 'סיבוב חיצוני של הכתף',
        muscles: ['infraspinatus', 'teres_minor', 'deltoid'],
      },
    ],
    cues: [
      'תרגיל שיקומי בסיסי ל-Rotator cuff: המרפק צמוד לגוף ומכופף ל-90°.',
      'ה-Rhomboids וה-Trapezius מחזיקים את השכמה יציבה.',
    ],
  },

  // ───────── arms ─────────
  {
    id: 'biceps_curl',
    en: 'Biceps curl',
    he: 'כפיפת מרפקים',
    aliases: ['curl', 'curls', 'barbell curl', 'dumbbell curl', 'bicep curl', 'ביספס', 'כפיפות מרפק', 'יד קדמית'],
    category: 'arms',
    start: { elbowFlex: 5 },
    end: { elbowFlex: 140 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'side',
    frame: [1.15, 2.1],
    primary: ['biceps_brachii', 'brachialis'],
    secondary: ['brachioradialis', 'pronator_teres', 'deltoid'],
    actions: [
      { en: 'Elbow flexion', he: 'כפיפת מרפק', muscles: ['biceps_brachii', 'brachialis', 'brachioradialis'] },
      { en: 'Forearm supination', he: 'סופינציה של האמה', muscles: ['biceps_brachii'] },
    ],
    cues: [
      'ה-Brachialis הוא כופף המרפק העיקרי בכל מצב של האמה; ה-Biceps חזק במיוחד כשכף היד פונה קדימה (סופינציה).',
      'המרפקים צמודים לגוף, בלי להניע את הכתף.',
    ],
  },
  {
    id: 'hammer_curl',
    en: 'Hammer curl',
    he: 'כפיפת פטישים',
    aliases: ['hammer curls', 'neutral grip curl', 'פטישים', 'האמר'],
    category: 'arms',
    start: { elbowFlex: 5 },
    end: { elbowFlex: 140 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'side',
    frame: [1.15, 2.1],
    primary: ['brachioradialis', 'brachialis'],
    secondary: ['biceps_brachii', 'deltoid'],
    actions: [
      {
        en: 'Elbow flexion (neutral grip)',
        he: 'כפיפת מרפק באחיזה ניטרלית',
        muscles: ['brachioradialis', 'brachialis', 'biceps_brachii'],
      },
    ],
    cues: ['באחיזה ניטרלית (אגודל למעלה) ה-Brachioradialis במצב המכני הטוב ביותר שלו.'],
  },
  {
    id: 'triceps_pushdown',
    en: 'Triceps pushdown',
    he: 'פשיטת מרפקים בפולי',
    aliases: [
      'pushdown',
      'push down',
      'cable pushdown',
      'rope pushdown',
      'tricep pushdown',
      'טרייספס',
      'יד אחורית',
      'פשיטת מרפק',
      'פולי טרייספס',
    ],
    category: 'arms',
    start: { elbowFlex: 100 },
    end: { elbowFlex: 0 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'side',
    frame: [1.15, 2.1],
    primary: ['triceps_brachii'],
    secondary: ['latissimus_dorsi', 'teres_major', 'rectus_abdominis'],
    actions: [{ en: 'Elbow extension', he: 'פשיטת מרפק', muscles: ['triceps_brachii'] }],
    cues: ['הזרוע ליד הגוף, לכן הראש הארוך של ה-Triceps (שעובר גם בכתף) פחות מתוח מאשר בפשיטה מעל הראש.'],
  },
  {
    id: 'overhead_triceps',
    en: 'Overhead triceps extension',
    he: 'פשיטת מרפקים מעל הראש',
    aliases: [
      'overhead extension',
      'french press',
      'skull crusher',
      'skullcrusher',
      'פרנץ׳ פרס',
      'פרנץ פרס',
      'מעל הראש',
    ],
    category: 'arms',
    start: { shoulderFlex: 165, elbowFlex: 140 },
    end: { shoulderFlex: 165, elbowFlex: 10 },
    first: 'concentric',
    anchor: { point: 'ankle' },
    view: 'side',
    frame: [1.4, 2.3],
    primary: ['triceps_brachii'],
    secondary: ['deltoid', 'trapezius', 'serratus_anterior', 'rectus_abdominis'],
    actions: [{ en: 'Elbow extension', he: 'פשיטת מרפק', muscles: ['triceps_brachii'] }],
    cues: ['כשהכתף בכפיפה מלאה הראש הארוך של ה-Triceps נמתח מלמעלה, ולכן הוא עובד כאן באורך ארוך.'],
  },
]

import { PELVIC_MOVES } from './pelvicMoves'
import { STRETCHES } from './stretches'

export const EXERCISES = [...RAW, ...PELVIC_MOVES, ...STRETCHES]
export const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]))
