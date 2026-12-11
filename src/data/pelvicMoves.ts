import type { Exercise } from './exercises'

const HAMS = ['biceps_femoris', 'semitendinosus', 'semimembranosus']
const STAND = { point: 'ankle' } as const

/** Pelvis movements in standing: the pelvis tilts on the femoral heads while the rib cage stays upright. */
export const PELVIC_MOVES: Exercise[] = [
  {
    id: 'anterior_pelvic_tilt',
    en: 'Anterior pelvic tilt (APT)',
    he: 'הטיה קדמית של האגן',
    aliases: ['APT', 'anterior tilt', 'pelvic tilt', 'הטיה קדמית', 'אגן קדמי', 'לורדוזיס'],
    category: 'pelvis',
    start: {},
    end: { pelvisTilt: 18 },
    first: 'concentric',
    anchor: STAND,
    view: 'side',
    frame: [0.95, 1.3],
    primary: ['iliopsoas', 'erector_spinae'],
    secondary: ['rectus_femoris', 'sartorius', 'tensor_fasciae_latae', 'multifidus', 'quadratus_lumborum'],
    actions: [
      {
        en: 'Hip flexion (pelvis on femur)',
        he: 'כפיפת ירך: האגן נע על הירך',
        muscles: ['iliopsoas', 'rectus_femoris', 'sartorius', 'tensor_fasciae_latae'],
      },
      {
        en: 'Lumbar extension',
        he: 'פשיטה של עמוד השדרה המותני',
        muscles: ['erector_spinae', 'multifidus', 'quadratus_lumborum'],
      },
    ],
    cues: [
      'החלק הקדמי של האגן (ASIS) יורד קדימה, והעצה עולה אחורה. הקשת המותנית (לורדוזיס) גדלה.',
      'כופפי הירך מושכים את האגן מלמטה מלפנים, ומאריכי הגב מושכים אותו מלמעלה מאחור: זוג כוחות (force couple).',
      'שרירי הבטן, ה-Gluteus maximus וה-Hamstrings מתארכים.',
      'הטיה קדמית מוגברת במנוחה נפוצה אצל מי שכופפי הירך שלו מקוצרים ושרירי הבטן והישבן חלשים.',
    ],
  },
  {
    id: 'posterior_pelvic_tilt',
    en: 'Posterior pelvic tilt (PPT)',
    he: 'הטיה אחורית של האגן',
    aliases: ['PPT', 'posterior tilt', 'pelvic tilt', 'הטיה אחורית', 'אגן אחורי', 'יישור הגב התחתון'],
    category: 'pelvis',
    start: {},
    end: { pelvisTilt: -14 },
    first: 'concentric',
    anchor: STAND,
    view: 'side',
    frame: [0.95, 1.3],
    primary: ['rectus_abdominis', 'gluteus_maximus'],
    secondary: ['external_oblique', 'internal_oblique', ...HAMS],
    actions: [
      {
        en: 'Lumbar flexion',
        he: 'כפיפה של עמוד השדרה המותני',
        muscles: ['rectus_abdominis', 'external_oblique', 'internal_oblique'],
      },
      {
        en: 'Hip extension (pelvis on femur)',
        he: 'פשיטת ירך: האגן נע על הירך',
        muscles: ['gluteus_maximus', ...HAMS],
      },
    ],
    cues: [
      'הערווה עולה קדימה, העצה יורדת, והקשת המותנית מתיישרת.',
      'שרירי הבטן מושכים את האגן מלמעלה מלפנים, וה-Gluteus maximus וה-Hamstrings מושכים אותו מלמטה מאחור: זוג כוחות.',
      'כופפי הירך ומאריכי הגב המותניים מתארכים.',
      'זו התנועה של "הצמדת הגב התחתון לרצפה" בתרגילי ליבה ושל נעילת האגן בסוף Hip thrust.',
    ],
  },
  {
    id: 'hip_hike',
    en: 'Hip hike (pelvic elevation)',
    he: 'הרמת אגן צידית',
    aliases: ['hip hike', 'hip hitch', 'pelvic elevation', 'lateral pelvic tilt', 'הרמת אגן', 'הטיה צידית של האגן'],
    category: 'pelvis',
    start: {},
    end: { pelvisSide: 13 },
    first: 'concentric',
    anchor: STAND,
    view: 'back',
    frame: [0.85, 1.5],
    primary: ['quadratus_lumborum'],
    secondary: ['external_oblique', 'internal_oblique', 'erector_spinae', 'gluteus_medius', 'gluteus_minimus'],
    actions: [
      {
        en: 'Pelvic elevation (right side)',
        he: 'הרמת צד ימין של האגן',
        muscles: ['quadratus_lumborum', 'external_oblique', 'internal_oblique', 'erector_spinae'],
      },
      {
        en: 'Hip abduction of the standing leg (left)',
        he: 'הרחקת ירך ברגל העומדת (שמאל)',
        muscles: ['gluteus_medius', 'gluteus_minimus'],
      },
    ],
    cues: [
      'עומדים על רגל שמאל, והאגן מתרומם בצד ימין כך שכף הרגל הימנית עולה מהרצפה בלי לכופף ברך.',
      'ה-Quadratus lumborum בצד ימין מקרב את האגן לצלע ה-12.',
      'ה-Gluteus medius של הרגל העומדת מחזיק את האגן ומונע את הצניחה ההפוכה (סימן טרנדלנבורג).',
      'מתרגלים את זה על מדרגה: רגל אחת תלויה באוויר, מורידים ומרימים את האגן.',
    ],
  },
]
