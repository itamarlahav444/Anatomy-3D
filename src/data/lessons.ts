import { DEPTH_LABEL, GROUPS, MUSCLE_BY_ID } from '.'
import { muscle, quiz, read, U, type Lesson, type LessonStep, type Para } from './lessonKit'
import { TRIGGER_LESSONS } from './triggerLessons'
import { VISCERA_LESSONS } from './visceraLessons'
import { ASSESSMENT_LESSONS, BIOMECH_LESSONS } from './clinicalLessons'
import { ARM_BONES, BONE_TYPES, FOOT_BONES, JOINT_LESSONS, PLANES_PRACTICE } from './pathLessons'
import { JOINTS, jointActions, jointsOf, PLANES } from './jointActions'
import type { Muscle } from './types'

export type { Lesson, LessonStep, Para } from './lessonKit'

/**
 * Ordered curriculum, in the order the user asked to learn (2026-12-18): bones, planes of motion and axes, joints,
 * joint types, ligaments, then muscles (how they work, then each region: identity first, then joint, axes,
 * origin, insertion and innervation). Muscle facts in "muscle"
 * steps and in the generated questions come straight from the muscle cards, so there is one source of truth.
 * Text supports **bold**.
 */
/** Stages of the learning path, in the order the user asked to learn them (2026-12-18). */
export const STAGES: { la: string; en: string; he: string }[] = [
  { la: 'Ossa', en: 'Bones', he: 'עצמות' },
  { la: 'Plana et axes', en: 'Planes of motion & axes', he: 'מישורי תנועה וצירים' },
  { la: 'Articulationes', en: 'Joints', he: 'מפרקים' },
  { la: 'Genera articulationum', en: 'Joint types', he: 'סוגי מפרקים' },
  { la: 'Ligamenta', en: 'Ligaments', he: 'רצועות' },
  { la: 'Musculi', en: 'Muscles', he: 'שרירים: מפרק, צירים ועצבוב' },
  { la: 'Viscera', en: 'Internal organs', he: 'איברים פנימיים' },
  { la: 'Puncta trigger', en: 'Trigger points', he: 'נקודות לחץ' },
  // stages 9–10 follow the physiotherapy degree order (research 2026-12-18): biomechanics, then assessment
  { la: 'Kinesiologia et biomechanica', en: 'Kinesiology & biomechanics', he: 'קינסיולוגיה וביומכניקה' },
  { la: 'Examinatio et ratiocinatio', en: 'Assessment & clinical reasoning', he: 'הערכה וחשיבה קלינית' },
]

/**
 * Units in path order. Stages 1–5 have one unit each. The muscle stage has: how muscles work, then part A
 * (getting to know the muscles of each region: where, what they do), then part B (in depth: which joint,
 * which axes, origin, insertion and innervation).
 */
export const UNITS: { la: string; he: string; stage: number }[] = [
  { la: 'Ossa', he: 'עצמות', stage: 0 },
  { la: 'Plana et axes', he: 'מישורי תנועה וצירים', stage: 1 },
  { la: 'Articulationes', he: 'מפרקים', stage: 2 },
  { la: 'Genera articulationum', he: 'סוגי מפרקים', stage: 3 },
  { la: 'Ligamenta', he: 'רצועות', stage: 4 },
  { la: 'Principia musculorum', he: 'איך שריר עובד', stage: 5 },
  { la: 'Musculi membri inferioris', he: 'הכרת השרירים: גפה תחתונה', stage: 5 },
  { la: 'Musculi trunci', he: 'הכרת השרירים: בטן וגב', stage: 5 },
  { la: 'Musculi membri superioris', he: 'הכרת השרירים: כתף וגפה עליונה', stage: 5 },
  { la: 'Musculi colli', he: 'הכרת השרירים: צוואר', stage: 5 },
  { la: 'Membrum inferius', he: 'לעומק: מפרק, צירים, תחילה, אחיזה ועצבוב בגפה התחתונה', stage: 5 },
  { la: 'Truncus', he: 'לעומק: הבטן והגב', stage: 5 },
  { la: 'Membrum superius', he: 'לעומק: חגורת הכתף והגפה העליונה', stage: 5 },
  { la: 'Collum', he: 'לעומק: הצוואר', stage: 5 },
  { la: 'Viscera', he: 'איברים פנימיים', stage: 6 },
  { la: 'Puncta trigger', he: 'נקודות לחץ וכאב מוקרן', stage: 7 },
  { la: 'Kinesiologia et biomechanica', he: 'כוחות, מנופים, כיווץ, שרשראות, הליכה', stage: 8 },
  { la: 'Examinatio et ratiocinatio', he: 'בדיקה, מדידה וחשיבה קלינית', stage: 9 },
]

/** Region lesson r (1–4) becomes intro unit INTRO + r and in-depth unit DEEP + r. */
export const INTRO = 5
const DEEP = 9

/** Stage 1–5 lessons in the learner's order (user, 2026-12-18): bones, planes, joints, joint types, ligaments, muscle basics. */
const PATH: Lesson[] = [
  // ───────────── Stage 1: bones
  {
    id: 'skeleton',
    unit: U.bones,
    la: 'Systema skeletale',
    he: 'השלד: מבנה כללי',
    goal: 'להכיר את חלוקת השלד ואת העצמות שעליהן נבנה את שאר השיעורים.',
    steps: [
      read(
        'שלד צירי ושלד גפיים · Axial & appendicular',
        [
          'בשלד של אדם בוגר יש בערך **206 עצמות**.',
          ['Axial skeleton', 'השלד הצירי: גולגולת, עמוד שדרה, צלעות ועצם החזה. מגן על איברים ונושא את הגוף'],
          ['Appendicular skeleton', 'שלד הגפיים: חגורת הכתף, חגורת האגן ועצמות הגפיים'],
        ],
        {
          focus: ['skull', 'cervical', 'thoracic', 'lumbar', 'sacrum', 'ribs', 'sternum'],
        },
      ),
      read(
        'חגורות · Girdles',
        [
          '**חגורת הכתף**: בריח ושכמה. היא קלה ונעה מאוד, וזה מה שנותן לכתף טווח תנועה גדול.',
          '**חגורת האגן**: שתי עצמות האגן והעצה. היא יציבה ומעבירה את משקל הגוף לרגליים.',
        ],
        { focus: ['clavicle', 'scapula', 'hip_bone', 'sacrum'] },
      ),
      read(
        'נקודות ציון · Landmarks',
        [
          'לשרירים יש **תחילה (Origin)** ו**אחיזה (Insertion)** על בליטות, גומות וחריצים בעצם.',
          'כשלוחצים על עצם במצב חקירה רואים את נקודות הציון שלה ואת השרירים שמתחברים אליה.',
        ],
        { focus: ['femur'] },
      ),
      quiz(
        'איזו עצם שייכת לשלד הצירי?',
        ['עצם החזה (Sternum)', 'עצם השכמה (Scapula)', 'עצם הירך (Femur)', 'עצם הבריח (Clavicle)'],
        0,
        'השלד הצירי כולל גולגולת, עמוד שדרה, צלעות ועצם החזה. השכמה והבריח שייכים לחגורת הכתף.',
      ),
    ],
  },
  BONE_TYPES,
  {
    id: 'spine',
    unit: U.bones,
    la: 'Columna vertebralis',
    he: 'עמוד השדרה',
    goal: 'מבנה עמוד השדרה, העקמומיות שלו, וחלוקת החוליות.',
    steps: [
      read(
        'חלוקה',
        [
          '**7 חוליות צוואר (Cervical)**, **12 חוליות חזה (Thoracic)** שאליהן מתחברות הצלעות, **5 חוליות מותניות (Lumbar)**, ואחריהן **העצה (Sacrum)** והזנב (Coccyx).',
          'סימן זיכרון: ארוחת בוקר ב-7, צהריים ב-12, ערב ב-5.',
        ],
        { focus: ['cervical', 'thoracic', 'lumbar', 'sacrum'] },
      ),
      read(
        'עקמומיות',
        [
          '**לורדוזיס** בצוואר ובמותן (קעור מאחור), **קיפוזיס** בחזה ובעצה (קמור מאחור).',
          'העקמומיות פועלות כקפיץ שבולע עומסים. חוליות המותן הן הגדולות ביותר כי הן נושאות הכי הרבה משקל.',
        ],
        { focus: ['lumbar'] },
      ),
      quiz('כמה חוליות מותניות יש?', ['5', '7', '12', '4'], 0, '7 צוואריות, 12 חזיות ו-5 מותניות.', ['lumbar']),
    ],
  },
  {
    id: 'shoulder-bones',
    unit: U.bones,
    la: 'Cingulum pectorale',
    he: 'עצמות הכתף והזרוע',
    goal: 'השכמה, הבריח ועצם הזרוע, ואיך הן יוצרות את קומפלקס הכתף.',
    steps: [
      read(
        'קומפלקס הכתף',
        [
          [
            'Glenohumeral joint',
            'מפרק הכתף: ראש עצם הזרוע מול גומה רדודה בשכמה. המפרק הנייד ביותר בגוף, ולכן גם פחות יציב',
          ],
          'המפרק **Sternoclavicular** הוא החיבור הגרמי היחיד בין הגפה העליונה לשלד הצירי.',
          'בהרמת יד מלאה השכמה מסתובבת על בית החזה. היחס בין תנועת הזרוע לתנועת השכמה הוא בערך **2:1** (Scapulohumeral rhythm).',
        ],
        { focus: ['scapula', 'clavicle', 'humerus'] },
      ),
      read(
        'נקודות ציון בשכמה',
        [
          ['Acromion', 'הבליטה שמעל מפרק הכתף, המשך של שדרת השכמה'],
          ['Coracoid process', 'זיז המקור: בולט קדימה, מלפני המפרק'],
          ['Supraspinous fossa', 'מעל שדרת השכמה, בצד האחורי'],
          ['Infraspinous fossa', 'מתחת לשדרת השכמה, בצד האחורי'],
          ['Subscapular fossa', 'הצד הקדמי של השכמה, הפונה לצלעות'],
        ],
        { focus: ['scapula'] },
      ),
      quiz(
        'מהו החיבור הגרמי היחיד של הגפה העליונה לשלד הצירי?',
        ['Sternoclavicular joint', 'Glenohumeral joint', 'Acromioclavicular joint', 'Scapulothoracic'],
        0,
        'הבריח מתחבר לעצם החזה במפרק הסטרנו-קלביקולרי. השכמה "צפה" על בית החזה ומוחזקת בשרירים.',
        ['clavicle', 'sternum'],
      ),
    ],
  },
  ARM_BONES,
  {
    id: 'lower-bones',
    unit: U.bones,
    la: 'Ossa membri inferioris',
    he: 'עצמות האגן והרגל',
    goal: 'להכיר את העצמות ונקודות הציון שאליהן מתחברים שרירי הרגל.',
    steps: [
      read(
        'עצם האגן · Os coxae',
        [
          'כל עצם אגן בנויה משלוש עצמות שהתאחו: **Ilium** (כסל), **Ischium** (שת) ו-**Pubis** (חיק). שלושתן נפגשות במכתשית (**Acetabulum**), ששם יושב ראש הירך.',
          'נקודות ציון חשובות: **ASIS** (תחילת הסרטוריוס וה-TFL), **AIIS** (תחילת הרקטוס פמוריס), ו**גבשושית השת** (תחילת ההמסטרינג).',
        ],
        { focus: ['hip_bone'] },
      ),
      read(
        'עצם הירך · Femur',
        [
          'העצם הארוכה והחזקה בגוף. **Greater trochanter**: אחיזה לשרירי העכוז הקטנים. **Lesser trochanter**: אחיזת האיליופסואס.',
          ['Linea aspera', 'רכס לאורך הצד האחורי של עצם הירך, ששם נאחזים המקרבים'],
        ],
        { focus: ['femur'] },
      ),
      read(
        'הברך והשוק · Patella, tibia, fibula',
        [
          'הפיקה (**Patella**) יושבת בתוך גיד הארבע-ראשי ומגדילה את זרוע המנוף שלו.',
          'ה**שוקה (Tibia)** נושאת את המשקל. ה**שוקית (Fibula)** הדקה משמשת בעיקר לחיבור שרירים ולמפרק הקרסול.',
        ],
        { focus: ['patella', 'tibia', 'fibula'] },
      ),
      quiz(
        'מאיפה מתחילים שרירי ההמסטרינג?',
        ['Ischial tuberosity (גבשושית השת)', 'ASIS', 'Greater trochanter', 'Linea aspera'],
        0,
        'שלושת שרירי ההמסטרינג (חוץ מהראש הקצר של הביספס פמוריס) מתחילים בגבשושית השת.',
        ['hip_bone'],
      ),
    ],
  },
  FOOT_BONES,

  // ───────────── Stage 2: planes of motion and axes
  {
    id: 'position-planes',
    unit: U.planes,
    la: 'Positio anatomica et plana',
    he: 'המנח האנטומי, מישורים וכיווני גוף',
    goal: 'להבין מאיזו נקודת מוצא מתארים כל מבנה ותנועה בגוף.',
    steps: [
      read('המנח האנטומי · Anatomical position', [
        'כל תיאור אנטומי יוצא מאותו מנח: עמידה זקופה, פנים קדימה, ידיים לצד הגוף **עם כפות ידיים פונות קדימה**, וכפות רגליים מקבילות.',
        'גם כשהמטופל שוכב או מתאמן, "ימין" ו"שמאל" הם תמיד של המטופל, לא שלכם.',
      ]),
      read('כיווני גוף · Directional terms', [
        ['Anterior', 'קדמי (מלפנים)'],
        ['Posterior', 'אחורי (מאחור)'],
        ['Superior', 'עליון (למעלה, לכיוון הראש)'],
        ['Inferior', 'תחתון (למטה, לכיוון הרגליים)'],
        ['Medial', 'קרוב לקו האמצע של הגוף'],
        ['Lateral', 'רחוק מקו האמצע, כלפי הצד'],
        ['Proximal', 'בגפיים: קרוב יותר לגו'],
        ['Distal', 'בגפיים: רחוק יותר מהגו'],
        ['Superficial', 'שטחי, קרוב לעור'],
        ['Deep', 'עמוק, רחוק מהעור'],
        'כך בנויות גם שכבות השרירים במודל.',
      ]),
      read('שלושה מישורים וצירים · Planes & axes', [
        ['Sagittal plane', 'מישור סגיטלי: מחלק לימין ושמאל. בו קורות כפיפה ופשיטה, סביב ציר מדיאלי-לטרלי'],
        ['Frontal (coronal) plane', 'מישור פרונטלי: מחלק לקדמי ואחורי. בו קורות הרחקה וקירוב, סביב ציר קדמי-אחורי'],
        ['Transverse plane', 'מישור רוחבי: מחלק לעליון ותחתון. בו קורים סיבובים, סביב ציר אורכי (אנכי)'],
      ]),
      quiz(
        'סקוואט הוא בעיקר תנועה במישור…',
        ['סגיטלי', 'פרונטלי', 'רוחבי', 'בכל המישורים באותה מידה'],
        0,
        'בסקוואט הירך, הברך והקרסול מתכופפים ונפשטים: כפיפה ופשיטה קורות במישור הסגיטלי.',
      ),
      quiz(
        'הברך נמצאת ביחס לקרסול…',
        ['Proximal (פרוקסימלית)', 'Distal (דיסטלית)', 'Medial (מדיאלית)', 'Deep (עמוקה)'],
        0,
        'בגפה, מה שקרוב יותר לגו הוא פרוקסימלי. הברך קרובה יותר לגו מהקרסול.',
      ),
      quiz(
        'הרמת יד הצידה (Lateral raise) היא…',
        ['הרחקה במישור הפרונטלי', 'כפיפה במישור הסגיטלי', 'סיבוב במישור הרוחבי', 'פשיטה במישור הסגיטלי'],
        0,
        'הרחקה (Abduction) מרחיקה את הגפה מקו האמצע, במישור הפרונטלי.',
      ),
    ],
  },
  {
    id: 'movements',
    unit: U.planes,
    la: 'Motus articulorum',
    he: 'מונחי תנועה במפרקים',
    goal: 'לקרוא ולתאר כל תנועה במונחים הנכונים, ולזהות אותה במודל.',
    steps: [
      read(
        'כפיפה ופשיטה · Flexion & extension',
        [
          ['Flexion', 'כפיפה: הקטנת הזווית בין שני מקטעים (למשל הבאת העקב לישבן)'],
          ['Extension', 'פשיטה: חזרה ליישור או מעבר לו'],
          'כאן המודל מדגים כפיפה ופשיטה של הברך.',
        ],
        { motion: 'knee_flexion' },
      ),
      read(
        'הרחקה וקירוב · Abduction & adduction',
        [['Abduction', 'הרחקה מקו האמצע'], ['Adduction', 'קירוב אל קו האמצע'], 'בהדגמה: הרחקה של הירך.'],
        { motion: 'hip_abduction' },
      ),
      read(
        'סיבובים · Rotation',
        [
          ['Lateral (external) rotation', 'סיבוב חיצוני: הצד הקדמי של הגפה מסתובב החוצה'],
          ['Medial (internal) rotation', 'סיבוב פנימי: הצד הקדמי של הגפה מסתובב פנימה'],
          'בהדגמה: סיבוב חיצוני של הכתף כשהמרפק כפוף ל-90°.',
        ],
        { motion: 'shoulder_lateral_rotation' },
      ),
      read(
        'הקרסול וכף הרגל · Ankle & foot',
        [
          ['Dorsiflexion', 'כפיפה גבית: הרמת גב כף הרגל לכיוון השוק'],
          ['Plantarflexion', 'כפיפה פלנטרית: הורדת כף הרגל, כמו עמידה על קצות האצבעות'],
          ['Inversion', 'היפוך כף הרגל פנימה (במפרקים שמתחת לקרסול)'],
          ['Eversion', 'היפוך כף הרגל החוצה'],
          ['Supination', 'באמה: כף היד פונה קדימה או למעלה'],
          ['Pronation', 'באמה: כף היד פונה אחורה או למטה'],
        ],
        { motion: 'ankle_plantarflexion' },
      ),
      quiz(
        'עלייה על קצות האצבעות (Calf raise) היא…',
        ['Plantarflexion', 'Dorsiflexion', 'Inversion', 'Eversion'],
        0,
        'הרמת העקב והפניית כף הרגל כלפי מטה היא כפיפה פלנטרית.',
      ),
      quiz(
        'בתרגיל Pull-up הכתף מבצעת בעיקר…',
        ['קירוב ופשיטה', 'הרחקה וכפיפה', 'סיבוב חיצוני', 'הרחקה בלבד'],
        0,
        'במתח הזרועות יורדות מלמעלה אל הגוף: קירוב (אחיזה רחבה) ופשיטה (אחיזה צרה).',
      ),
    ],
  },
  PLANES_PRACTICE,

  // ───────────── Stages 3–5: joints, joint types, ligaments
  ...JOINT_LESSONS,

  // ───────────── Stage 6: muscles
  {
    id: 'muscle-basics',
    unit: U.muscleBasics,
    la: 'Principia musculorum',
    he: 'איך שריר עובד',
    goal: 'להבין תחילה, אחיזה, עצבוב, תפקידי שרירים וסוגי כיווץ, לפני שלומדים שרירים ספציפיים.',
    steps: [
      read('תחילה ואחיזה · Origin & insertion', [
        ['Origin', 'תחילה: הקצה הקבוע יותר, בדרך כלל פרוקסימלי'],
        ['Insertion', 'אחיזה: הקצה שזז, בדרך כלל דיסטלי'],
        'שריר יכול למשוך רק. כשהוא מתכווץ הוא מקרב את האחיזה לתחילה, ומהכיוון הזה נגזרת הפעולה שלו.',
        ['Innervation', 'עצבוב: העצב ושורשי חוט השדרה שמפעילים את השריר. חשוב מאוד בפיזיותרפיה לאבחון פגיעות עצב'],
      ]),
      read('תפקידים · Roles', [
        ['Agonist (prime mover)', 'אגוניסט: מבצע התנועה העיקרי'],
        ['Synergist', 'סינרגיסט: עוזר לאגוניסט'],
        ['Antagonist', 'אנטגוניסט: מבצע את התנועה ההפוכה ונרפה כדי לאפשר אותה'],
        ['Stabilizer (fixator)', 'מייצב: מקבע מקטע אחד כדי שהשריר המניע יעבוד ממנו'],
        'למשל בכפיפת מרפק: Brachialis ו-Biceps מניעים, Brachioradialis עוזר, ו-Triceps הוא האנטגוניסט.',
      ]),
      read(
        'סוגי כיווץ · Contraction types',
        [
          ['Concentric', 'קונצנטרי: השריר מתקצר תחת עומס (העלייה בכפיפת מרפק)'],
          ['Eccentric', 'אקסצנטרי: השריר מתארך תחת עומס (ירידה מבוקרת)'],
          ['Isometric', 'איזומטרי: מתח בלי שינוי באורך (החזקה, פלאנק)'],
          'בהדגמה: הביספס בכפיפת מרפק. שימו לב לפס האורך: ירוק = מתקצר, כחול = מתארך.',
        ],
        { focus: ['biceps_brachii'], motion: 'elbow_flexion' },
      ),
      quiz(
        'בירידה האיטית של סקוואט, הארבע-ראשי עובד בכיווץ…',
        ['אקסצנטרי', 'קונצנטרי', 'איזומטרי', 'הוא לא עובד בירידה'],
        0,
        'הברך מתכופפת והארבע-ראשי מתארך תוך כדי שהוא בולם את הירידה: כיווץ אקסצנטרי.',
      ),
      quiz(
        'בכפיפת מרפק, ה-Triceps הוא…',
        ['אנטגוניסט', 'אגוניסט', 'סינרגיסט', 'מייצב של המרפק'],
        0,
        'ה-Triceps פושט את המרפק, כלומר מבצע את התנועה ההפוכה לכפיפה.',
      ),
    ],
  },
]

/** Muscle lessons by region (unit 1–4 = region index). Part A (intro) and part B (in depth) are built from them. */
const REGIONS: Lesson[] = [
  {
    id: 'quadriceps',
    unit: 1,
    la: 'Musculus quadriceps femoris',
    he: 'הארבע-ראשי',
    goal: 'ארבעת ראשי הארבע-ראשי: היכן הם, מה משותף להם ובמה הרקטוס פמוריס שונה.',
    steps: [
      read(
        'קבוצה אחת, ארבעה ראשים',
        [
          'ארבעת הראשים נאחזים יחד בגיד הארבע-ראשי, עוטפים את הפיקה וממשיכים כ**רצועת הפיקה** אל **Tibial tuberosity**.',
          'כולם מעוצבבים מ**עצב הירך (Femoral nerve, L2–L4)** וכולם **פושטים את הברך**.',
        ],
        {
          focus: ['rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'vastus_intermedius'],
          motion: 'knee_extension',
        },
      ),
      muscle('rectus_femoris', 'היחיד מהארבעה שחוצה גם את הירך, ולכן גם כופף אותה.'),
      muscle('vastus_lateralis'),
      muscle('vastus_medialis', 'החלק התחתון שלו (VMO) חשוב ליציבות הפיקה.'),
      muscle('vastus_intermedius', 'שכבה עמוקה, מתחת לרקטוס פמוריס.'),
      quiz(
        'איזה ראש של הארבע-ראשי חוצה שני מפרקים?',
        ['Rectus femoris', 'Vastus lateralis', 'Vastus medialis', 'Vastus intermedius'],
        0,
        'הרקטוס פמוריס מתחיל ב-AIIS שעל האגן, ולכן חוצה גם את הירך וגם את הברך.',
        ['rectus_femoris'],
      ),
    ],
  },
  {
    id: 'hamstrings',
    unit: 1,
    la: 'Musculi ischiocrurales',
    he: 'ההמסטרינג',
    goal: 'שלושת שרירי ההמסטרינג, העצבוב שלהם, ולמה הם פועלים על שני מפרקים.',
    steps: [
      read(
        'הצד האחורי של הירך',
        [
          ['Biceps femoris', 'בצד הלטרלי (החיצוני) של הירך'],
          ['Semitendinosus', 'בצד המדיאלי (הפנימי), שטחי'],
          ['Semimembranosus', 'בצד המדיאלי, מתחת ל-Semitendinosus'],
          'הם חוצים את הירך ואת הברך: **פושטים את הירך** ו**כופפים את הברך**. לכן מתיחה שלהם דורשת ירך כפופה וברך ישרה.',
          'עצבוב: **Sciatic nerve**. החלק הטיביאלי לכולם, חוץ מהראש הקצר של הביספס פמוריס שמקבל את החלק הפיבולרי.',
        ],
        {
          focus: ['biceps_femoris', 'semitendinosus', 'semimembranosus'],
          motion: 'knee_flexion',
        },
      ),
      muscle('biceps_femoris'),
      muscle('semitendinosus', 'אחד משלושת השרירים של ה-Pes anserinus.'),
      muscle('semimembranosus'),
      quiz(
        'למה ב-Romanian deadlift ההמסטרינג נמתח חזק?',
        ['הירך מתכופפת כשהברך כמעט ישרה', 'הברך מתכופפת חזק', 'הקרסול בכפיפה פלנטרית', 'הירך בהרחקה'],
        0,
        'ההמסטרינג פושט ירך וכופף ברך. כפיפת ירך עם ברך ישרה מאריכה אותו בשני הקצוות.',
      ),
    ],
  },
  {
    id: 'gluteals',
    unit: 1,
    la: 'Musculi glutei',
    he: 'שרירי העכוז',
    goal: 'מי פושט את הירך, מי מייצב את האגן, ומה קורה כשהם חלשים.',
    steps: [
      read(
        'שלוש שכבות',
        [
          ['Gluteus maximus', 'השטחי והגדול: פושט את הירך ומסובב אותה חיצונית. עצבוב: Inferior gluteal nerve'],
          [
            'Gluteus medius',
            'מתחת לגלוטאוס מקסימוס: מרחיק את הירך ובעיקר מייצב את האגן בעמידה על רגל אחת. עצבוב: Superior gluteal nerve',
          ],
          ['Gluteus minimus', 'העמוק ביותר, עובד יחד עם הגלוטאוס מדיוס. אותו עצבוב'],
          'חולשה שלהם גורמת לאגן לצנוח לצד הנגדי בהליכה: **Trendelenburg sign**.',
        ],
        {
          focus: ['gluteus_maximus', 'gluteus_medius', 'gluteus_minimus'],
          motion: 'hip_extension',
        },
      ),
      muscle('gluteus_maximus'),
      muscle('gluteus_medius'),
      muscle('gluteus_minimus'),
      muscle('tensor_fasciae_latae', 'עובד עם הגלוטאוס מדיוס, ומושך את ה-Iliotibial tract.'),
      muscle('piriformis', 'עצב הסיאטי עובר מתחתיו, ולכן הוא קשור לכאבים שמקרינים לרגל.'),
      quiz(
        'מטופל צונח באגן לצד ימין כשהוא עומד על רגל שמאל. איזה שריר חלש?',
        ['Gluteus medius שמאלי', 'Gluteus medius ימני', 'Gluteus maximus ימני', 'Iliopsoas שמאלי'],
        0,
        'הגלוטאוס מדיוס של רגל העמידה מחזיק את האגן ישר. אם הוא חלש, הצד הנגדי צונח.',
        ['gluteus_medius'],
      ),
    ],
  },
  {
    id: 'hip-flexors-adductors',
    unit: 1,
    la: 'Flexores et adductores coxae',
    he: 'כופפי הירך והמקרבים',
    goal: 'הכופף החזק ביותר של הירך, הסרטוריוס, וקבוצת המקרבים בצד הפנימי של הירך.',
    steps: [
      read(
        'כופפי הירך',
        [
          ['Iliopsoas', 'Psoas major + Iliacus. הכופף החזק ביותר של הירך, נאחז ב-Lesser trochanter'],
          'ה-Psoas מתחיל בחוליות המותניות, ולכן הוא קשור גם ליציבה של הגב התחתון.',
        ],
        { focus: ['iliopsoas'], motion: 'hip_flexion' },
      ),
      muscle('iliopsoas'),
      muscle('sartorius', 'השריר הארוך בגוף: מה-ASIS ועד הצד המדיאלי של השוקה.'),
      read(
        'המקרבים · Adductors',
        [
          'קבוצת השרירים בצד המדיאלי של הירך. רובם מעוצבבים מ**עצב החסם (Obturator nerve)**.',
          ['Pes anserinus', '"כף רגל אווז": אחיזה משותפת של Sartorius, Gracilis ו-Semitendinosus בצד המדיאלי של השוקה'],
        ],
        {
          focus: ['adductor_longus', 'adductor_magnus', 'gracilis'],
          motion: 'hip_adduction',
        },
      ),
      muscle('adductor_longus'),
      muscle('adductor_magnus', 'יש לו גם חלק "המסטרינגי" שפושט את הירך ומעוצבב מהעצב הסיאטי.'),
      muscle('gracilis'),
      quiz(
        'אילו שלושה שרירים יוצרים את ה-Pes anserinus?',
        [
          'Sartorius, Gracilis, Semitendinosus',
          'Sartorius, Rectus femoris, Semimembranosus',
          'Gracilis, Adductor longus, Biceps femoris',
          'TFL, Gracilis, Semitendinosus',
        ],
        0,
        'שלושתם נאחזים יחד בצד המדיאלי העליון של השוקה. סימן זיכרון באנגלית: "Say Grace before Tea".',
        ['sartorius', 'gracilis', 'semitendinosus'],
      ),
    ],
  },
  {
    id: 'lower-leg',
    unit: 1,
    la: 'Musculi cruris',
    he: 'שרירי השוק',
    goal: 'שרירי התאומים והסוליה, השרירים הקדמיים והצידיים של השוק, והקשר שלהם לקרסול.',
    steps: [
      read(
        'Triceps surae',
        [
          ['Gastrocnemius', 'התאומים: השטחי, חוצה גם את הברך'],
          ['Soleus', 'הסוליה: מתחת לתאומים, חוצה רק את הקרסול'],
          'שניהם נאחזים יחד ב**גיד אכילס** בעקב ומבצעים **כפיפה פלנטרית**. עצבוב: Tibial nerve.',
          'הגסטרוקנמיוס חוצה גם את הברך. כשהברך כפופה הוא מתקצר ופחות יעיל, ולכן הרמת עקבים בישיבה מדגישה את הסוליה.',
        ],
        { focus: ['gastrocnemius', 'soleus'], motion: 'ankle_plantarflexion' },
      ),
      muscle('gastrocnemius'),
      muscle('soleus'),
      muscle('tibialis_anterior', 'פגיעה בעצב הפיבולרי העמוק גורמת ל"כף רגל נופלת" (Foot drop).'),
      muscle('tibialis_posterior', 'תומך בקשת המדיאלית של כף הרגל.'),
      muscle('fibularis_longus'),
      muscle('popliteus', 'השריר ש"פותח את נעילת" הברך בתחילת הכפיפה.'),
      quiz(
        'הרמת עקבים בישיבה (Seated calf raise) מדגישה את…',
        ['Soleus', 'Gastrocnemius', 'Tibialis anterior', 'Popliteus'],
        0,
        'עם ברך כפופה הגסטרוקנמיוס מקוצר ולא יעיל, והסוליה (שחוצה רק את הקרסול) עושה את רוב העבודה.',
        ['soleus'],
      ),
    ],
  },

  {
    id: 'abdomen',
    unit: 2,
    la: 'Musculi abdominis',
    he: 'דופן הבטן והסרעפת',
    goal: 'ארבעת שרירי הבטן, כיווני הסיבים שלהם, ותפקיד הסרעפת.',
    steps: [
      read(
        'ארבע שכבות',
        [
          ['Rectus abdominis', 'בקדמת הבטן, משני צידי ה-Linea alba'],
          'בצדדים שלוש שכבות: **External oblique** (סיבים מלמעלה-החוצה למטה-פנימה, כמו ידיים בכיסים), **Internal oblique** (ניצב לחיצוני), ו-**Transversus abdominis** העמוק עם סיבים אופקיים.',
          'כולם מעוצבבים מעצבים בין-צלעיים תחתונים (**T7–T12**).',
        ],
        {
          focus: ['rectus_abdominis', 'external_oblique', 'internal_oblique', 'transversus_abdominis'],
        },
      ),
      muscle('rectus_abdominis'),
      muscle('external_oblique'),
      muscle('internal_oblique'),
      muscle('transversus_abdominis', 'פועל כמו חגורה: מעלה לחץ תוך-בטני ומייצב לפני תנועה.'),
      muscle('diaphragm', 'בשאיפה הסרעפת מתכווצת ויורדת. עצבוב: עצב הסרעפת (C3–C5).'),
      quiz(
        'בסיבוב הגו ימינה, אילו אלכסוניים עובדים יחד?',
        [
          'External oblique שמאלי + Internal oblique ימני',
          'שני ה-External obliques',
          'External oblique ימני + Internal oblique שמאלי',
          'רק ה-Rectus abdominis',
        ],
        0,
        'החיצוני מסובב לצד הנגדי והפנימי לאותו צד. לכן לסיבוב ימינה: חיצוני שמאלי ופנימי ימני.',
        ['external_oblique', 'internal_oblique'],
      ),
    ],
  },
  {
    id: 'back',
    unit: 2,
    la: 'Musculi dorsi proprii',
    he: 'שרירי הגב העמוקים',
    goal: 'שרירי הגב שמייצבים ופושטים את עמוד השדרה, כולל QL ומולטיפידוס.',
    steps: [
      read(
        'שלוש עמודות',
        [
          ['Erector spinae', 'שלוש עמודות, מהחיצונית לפנימית:'],
          ['Iliocostalis', 'העמודה הלטרלית'],
          ['Longissimus', 'העמודה האמצעית'],
          ['Spinalis', 'העמודה המדיאלית, צמודה לזיזים השדרתיים'],
          'סימן זיכרון באנגלית: "I Love Spaghetti".',
          'מתחתיו, צמוד לחוליות, נמצא ה-**Multifidus**, המייצב הסגמנטלי החשוב ביותר.',
          'בצד, בין הצלע ה-12 לרכס הכסל, נמצא ה-**Quadratus lumborum**.',
        ],
        { focus: ['erector_spinae', 'multifidus', 'quadratus_lumborum'] },
      ),
      muscle('erector_spinae'),
      muscle('multifidus', 'אחרי כאבי גב תחתון הוא נוטה להתנוון, ולכן מאמנים אותו בשיקום.'),
      muscle('quadratus_lumborum'),
      quiz(
        'איזה שריר "מרים את האגן" בצד אחד בהליכה (Hip hiking)?',
        ['Quadratus lumborum', 'Rectus abdominis', 'Multifidus', 'Gluteus maximus'],
        0,
        'ה-QL מחבר את הצלע ה-12 והחוליות המותניות לרכס הכסל. כשהוא מתכווץ בצד אחד הוא מרים את האגן באותו צד.',
        ['quadratus_lumborum'],
      ),
    ],
  },

  {
    id: 'scapular-muscles',
    unit: 3,
    la: 'Musculi scapulae',
    he: 'השרירים שמזיזים את השכמה',
    goal: 'מי מרים, מקרב, מרחיק ומסובב את השכמה, והקשר ליציבה ולכאבי כתף.',
    steps: [
      read(
        'השכמה צריכה שרירים',
        [
          'לשכמה אין מפרק "אמיתי" עם בית החזה, ולכן השרירים מחזיקים אותה. **Trapezius** ו-**Serratus anterior** מסובבים אותה כלפי מעלה בהרמת יד.',
          ['Rhomboids', 'מקרבים את השכמה לעמוד השדרה'],
          ['Levator scapulae', 'מרים את השכמה'],
        ],
        {
          focus: ['trapezius', 'serratus_anterior', 'rhomboids', 'levator_scapulae', 'pectoralis_minor'],
        },
      ),
      muscle('trapezius'),
      muscle('serratus_anterior', 'פגיעה בעצב החזי הארוך גורמת לשכמה מכונפת (Winged scapula).'),
      muscle('rhomboids'),
      muscle('levator_scapulae'),
      muscle('pectoralis_minor', 'כשהוא מקוצר הוא מושך את הכתף קדימה ומטה.'),
      quiz(
        'מטופל עם שכמה "מכונפת" בדחיפה בקיר. איזה שריר כנראה חלש?',
        ['Serratus anterior', 'Rhomboids', 'Trapezius עליון', 'Levator scapulae'],
        0,
        'ה-Serratus anterior מצמיד את השכמה לבית החזה. עצבוב: Long thoracic nerve.',
        ['serratus_anterior'],
      ),
    ],
  },
  {
    id: 'rotator-cuff',
    unit: 3,
    la: 'Cuff musculorum rotatorum',
    he: 'השרוול המסובב והדלתאי',
    goal: 'ארבעת שרירי ה-SITS, איפה כל אחד נאחז, ואיך הם עובדים עם הדלתאי.',
    steps: [
      read(
        'SITS',
        [
          ['Supraspinatus', 'מעל שדרת השכמה. מתחיל את ההרחקה'],
          ['Infraspinatus', 'מתחת לשדרת השכמה. סיבוב חיצוני'],
          ['Teres minor', 'לאורך הגבול הלטרלי של השכמה. סיבוב חיצוני'],
          ['Subscapularis', 'בצד הקדמי של השכמה. סיבוב פנימי'],
          'ארבעתם (SITS) עוטפים את ראש עצם הזרוע ומחזיקים אותו בגומה.',
          'שלושת הראשונים נאחזים ב-**Greater tubercle** (פנים עליון, אמצעי ותחתון). ה-Subscapularis נאחז ב-**Lesser tubercle**.',
        ],
        {
          focus: ['supraspinatus', 'infraspinatus', 'teres_minor', 'subscapularis'],
        },
      ),
      muscle('supraspinatus', 'השריר שנפגע הכי הרבה בשרוול המסובב.'),
      muscle('infraspinatus'),
      muscle('teres_minor'),
      muscle('subscapularis'),
      muscle('deltoid', 'ה-Supraspinatus מתחיל את ההרחקה והדלתאי ממשיך אותה.'),
      muscle('teres_major', 'לא שייך לשרוול המסובב, למרות השם הדומה.'),
      quiz(
        'איזה שריר של השרוול המסובב מסובב את הכתף פנימה?',
        ['Subscapularis', 'Infraspinatus', 'Teres minor', 'Supraspinatus'],
        0,
        'ה-Subscapularis הוא היחיד מה-SITS שנאחז ב-Lesser tubercle, בצד הקדמי, ולכן מסובב פנימה.',
        ['subscapularis'],
      ),
    ],
  },
  {
    id: 'chest-lats',
    unit: 3,
    la: 'Pectoralis et latissimus',
    he: 'שרירי החזה והרחב הגבי',
    goal: 'שני השרירים הגדולים שמזיזים את הזרוע: החזה הגדול והרחב הגבי.',
    steps: [
      read(
        'שני "מנועים" גדולים',
        [
          ['Pectoralis major', 'החזה הגדול, מלפנים'],
          ['Latissimus dorsi', 'הרחב הגבי, מאחור'],
          'שניהם **מקרבים** ו**מסובבים פנימה** את הכתף.',
          'בחריץ הבין-פקעתי של עצם הזרוע: החזה הגדול על השפה הלטרלית, הרחב הגבי ברצפה, וה-Teres major על השפה המדיאלית.',
        ],
        {
          focus: ['pectoralis_major', 'latissimus_dorsi'],
          motion: 'shoulder_adduction',
        },
      ),
      muscle('pectoralis_major'),
      muscle('latissimus_dorsi'),
      quiz(
        'מה משותף לחזה הגדול ולרחב הגבי?',
        [
          'שניהם מקרבים ומסובבים פנימה את הכתף',
          'שניהם מרחיקים את הכתף',
          'שניהם מעוצבבים מהעצב האקסילרי',
          'שניהם מסובבים חיצונית',
        ],
        0,
        'שניהם נאחזים בצד הקדמי של עצם הזרוע ליד החריץ הבין-פקעתי, ולכן מקרבים ומסובבים פנימה.',
        ['pectoralis_major', 'latissimus_dorsi'],
      ),
    ],
  },
  {
    id: 'arm',
    unit: 3,
    la: 'Musculi brachii et antebrachii',
    he: 'שרירי הזרוע והאמה',
    goal: 'כופפי ופושטי המרפק, ומי מסובב את האמה.',
    steps: [
      read(
        'שני תאים בזרוע',
        [
          '**התא הקדמי** (Biceps, Brachialis, Coracobrachialis) מעוצבב מ-**Musculocutaneous nerve** וכופף.',
          '**התא האחורי** (Triceps) מעוצבב מ-**Radial nerve** ופושט את המרפק.',
        ],
        {
          focus: ['biceps_brachii', 'brachialis', 'coracobrachialis', 'triceps_brachii'],
          motion: 'elbow_flexion',
        },
      ),
      muscle('biceps_brachii'),
      muscle('brachialis', 'כופף המרפק "הטהור": נאחז באולנה ולכן לא מושפע מסיבוב האמה.'),
      muscle('coracobrachialis'),
      muscle('triceps_brachii', 'הראש הארוך חוצה גם את הכתף.'),
      muscle('brachioradialis', 'עובד הכי חזק בכפיפה עם אחיזה ניטרלית (Hammer curl).'),
      muscle('pronator_teres'),
      quiz(
        'איזה כופף מרפק עובד באותה עוצמה בכל מנח של האמה?',
        ['Brachialis', 'Biceps brachii', 'Brachioradialis', 'Pronator teres'],
        0,
        'ה-Brachialis נאחז באולנה, שלא מסתובבת, ולכן הפרונציה והסופינציה לא משפיעות עליו.',
        ['brachialis'],
      ),
    ],
  },

  // ───────────── Unit 5: neck
  {
    id: 'neck',
    unit: 4,
    la: 'Musculi colli',
    he: 'שרירי הצוואר',
    goal: 'השרירים שמזיזים את הראש והצוואר, והקשר שלהם לנשימה ולעצבי היד.',
    steps: [
      read(
        'צוואר',
        [
          ['Sternocleidomastoid', 'מלפנים ובצד הצוואר'],
          ['Scalenes', 'עמוק בצד הצוואר'],
          ['Splenius', 'מאחור'],
          'בין ה-Scalenus anterior ל-Scalenus medius עוברים **מקלעת הזרוע** והעורק התת-בריחי. קיצור שלהם יכול לגרום להירדמות ביד.',
        ],
        { focus: ['sternocleidomastoid', 'scalenes', 'splenius'] },
      ),
      muscle('sternocleidomastoid'),
      muscle('scalenes'),
      muscle('splenius'),
      quiz(
        'ה-SCM הימני מסובב את הראש…',
        ['שמאלה', 'ימינה', 'לא מסובב, רק מכופף', 'לאחור'],
        0,
        'ה-SCM מסובב את הראש לצד הנגדי ומטה אותו לאותו צד.',
        ['sternocleidomastoid'],
      ),
    ],
  },
]

// ───────────── generated end-of-lesson questions (from the muscle cards)

const keyOf = (s: string) => (s.match(/\(([^)]+)\)/)?.[1] ?? s).toLowerCase()
const nerveOf = (m: Muscle) => m.innervation.map((n) => n.nerve.la).join(' + ')

function rng(seed: string) {
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  return () => (h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32
}

function shuffle<T>(arr: T[], r: () => number) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function generated(lesson: Lesson): LessonStep[] {
  const ids = lesson.steps.flatMap((s) => (s.kind === 'muscle' ? [s.id] : []))
  if (ids.length < 2) return []
  const r = rng(lesson.id)
  const here = ids.map((id) => MUSCLE_BY_ID.get(id)).filter((m): m is Muscle => !!m)
  const region = [...MUSCLE_BY_ID.values()].filter((m) => m.region === here[0].region && !ids.includes(m.id))
  const pool = [...here, ...region]
  const out: LessonStep[] = []
  const kinds = ['nerve', 'insertion', 'action'] as const
  shuffle(here, r)
    .slice(0, 3)
    .forEach((m, i) => {
      const kind = kinds[i % 3]
      let correct: string
      let q: string
      let others: string[]
      if (kind === 'nerve') {
        correct = nerveOf(m)
        q = `מה העצבוב של ${m.la}?`
        others = pool.filter((o) => o.id !== m.id && nerveOf(o) !== correct).map(nerveOf)
      } else if (kind === 'insertion') {
        correct = m.insertion[0].la
        q = `איפה נאחז (Insertion) ה-${m.la}?`
        others = pool.filter((o) => o.id !== m.id).map((o) => o.insertion[0].la)
      } else {
        correct = m.actions.primary[0]
        const mine = new Set([...m.actions.primary, ...m.actions.secondary].map(keyOf))
        q = `מה הפעולה העיקרית של ${m.la}?`
        others = pool
          .filter((o) => o.id !== m.id && !mine.has(keyOf(o.actions.primary[0])))
          .map((o) => o.actions.primary[0])
      }
      const distractors = shuffle([...new Set(others.filter((o) => o !== correct))], r).slice(0, 3)
      if (distractors.length < 2) return
      const options = shuffle([correct, ...distractors], r)
      out.push({
        kind: 'quiz',
        q,
        options,
        answer: options.indexOf(correct),
        why: `${m.la}: ${kind === 'nerve' ? correct : kind === 'insertion' ? m.insertion.map((x) => x.la).join(', ') : m.actions.primary.join(' · ')}`,
        focus: [m.id],
      })
    })
  // which joint(s), and which plane and axis
  const jointLabel = (id: string) =>
    [...jointsOf(id)]
      .sort()
      .map((j) => `${JOINTS[j].la} (${JOINTS[j].he})`)
      .join(' + ')
  const movers = shuffle(
    here.filter((m) => jointsOf(m.id).length),
    r,
  )
  const jm = movers[0]
  if (jm) {
    const correct = jointLabel(jm.id)
    const others = shuffle([...new Set(pool.map((o) => jointLabel(o.id)).filter((o) => o && o !== correct))], r).slice(
      0,
      3,
    )
    if (others.length >= 2) {
      const options = shuffle([correct, ...others], r)
      out.push({
        kind: 'quiz',
        q: `על איזה מפרק פועל ${jm.la}?`,
        options,
        answer: options.indexOf(correct),
        why: `${jm.la}: ${correct}`,
        focus: [jm.id],
      })
    }
  }
  const am = movers[1] ?? movers[0]
  const act =
    am &&
    jointActions(am.id).flatMap((a) => a.moves.filter((mv) => mv.plane).map((mv) => ({ ...mv, joint: a.joint })))[0]
  if (am && act?.plane) {
    const opt = (p: keyof typeof PLANES) => `${PLANES[p].he}, ${PLANES[p].axisHe}`
    const correct = opt(act.plane)
    const options = shuffle((['S', 'F', 'T'] as const).map(opt), r)
    out.push({
      kind: 'quiz',
      q: `${am.la}: ${act.he} (${act.en}) של ${JOINTS[act.joint].he}. באיזה מישור וסביב איזה ציר?`,
      options,
      answer: options.indexOf(correct),
      why: `${act.en} = ${correct}.`,
      focus: [am.id],
    })
  }
  return out
}

const label = (m: Muscle) => `${m.la} · ${m.he}`

/** Part A lesson for one authored region lesson: the same muscles, identity, location and action only. */
function intro(lesson: Lesson): Lesson | null {
  const here = lesson.steps
    .flatMap((s) => (s.kind === 'muscle' ? [MUSCLE_BY_ID.get(s.id)] : []))
    .filter((m): m is Muscle => !!m)
  if (here.length < 2) return null
  const r = rng(`${lesson.id}-intro`)
  const ids = here.map((m) => m.id)
  const region = [...MUSCLE_BY_ID.values()].filter((m) => m.region === here[0].region && !ids.includes(m.id))
  const quizzes: LessonStep[] = []
  // "which muscle is highlighted?": learn to recognise it on the body
  for (const m of shuffle(here, r).slice(0, 4)) {
    const others = shuffle(
      here.filter((o) => o.id !== m.id),
      r,
    )
    const extra = shuffle(region, r)
    const options = shuffle([m, ...[...others, ...extra].slice(0, 3)], r).map(label)
    quizzes.push({
      kind: 'quiz',
      q: 'איזה שריר מודגש עכשיו על המודל?',
      options,
      answer: options.indexOf(label(m)),
      why: `${label(m)}. ${GROUPS[m.group].he}, שריר ${DEPTH_LABEL[m.depth]}.`,
      focus: [m.id],
    })
  }
  // "what does it do?"
  for (const m of shuffle(here, r).slice(0, 2)) {
    const correct = m.actions.primary[0]
    const mine = new Set([...m.actions.primary, ...m.actions.secondary].map(keyOf))
    const distractors = shuffle(
      [
        ...new Set(
          [...here, ...region]
            .filter((o) => o.id !== m.id && !mine.has(keyOf(o.actions.primary[0])))
            .map((o) => o.actions.primary[0]),
        ),
      ],
      r,
    ).slice(0, 3)
    if (distractors.length < 2) continue
    const options = shuffle([correct, ...distractors], r)
    quizzes.push({
      kind: 'quiz',
      q: `מה הפעולה העיקרית של ${m.la}?`,
      options,
      answer: options.indexOf(correct),
      why: `${m.la}: ${m.actions.primary.join(' · ')}`,
      focus: [m.id],
    })
  }
  return {
    id: `${lesson.id}-intro`,
    unit: lesson.unit + INTRO,
    la: lesson.la,
    he: `${lesson.he}: היכרות`,
    goal: 'לזהות כל שריר על המודל, לדעת איפה הוא נמצא ומה הוא עושה. תחילה, אחיזה ועצבוב יגיעו בחלק השני.',
    steps: [
      read(
        'השרירים שנכיר בשיעור',
        [
          ...here.map((m): Para => [m.la, `${m.he}. ${GROUPS[m.group].he}`]),
          'בכל שריר נסתכל איפה הוא נמצא על המודל ומה הוא עושה, ונפעיל את התנועה שלו.',
        ],
        { focus: ids, motion: here.find((m) => m.motions.length)?.motions[0] },
      ),
      ...here.map((m): LessonStep => ({ kind: 'muscle', id: m.id, basic: true })),
      ...quizzes,
    ],
  }
}

const DEEP_LESSONS: Lesson[] = REGIONS.map((l) => ({
  ...l,
  unit: l.unit + DEEP,
  steps: [...l.steps, ...generated(l)],
}))
const INTROS = REGIONS.map(intro).filter((l): l is Lesson => !!l)

/**
 * The path: bones, planes, joints, joint types, ligaments, muscles (basics, part A, part B), internal organs,
 * trigger points, then biomechanics and assessment.
 */
export const LESSONS: Lesson[] = [
  ...PATH,
  ...DEEP_LESSONS,
  ...INTROS,
  ...VISCERA_LESSONS,
  ...TRIGGER_LESSONS,
  ...BIOMECH_LESSONS,
  ...ASSESSMENT_LESSONS,
].sort((a, b) => a.unit - b.unit)
export const LESSON_BY_ID = new Map(LESSONS.map((l) => [l.id, l]))

/** A lesson is open once every earlier lesson is done. */
export function isUnlocked(id: string, done: string[]) {
  const i = LESSONS.findIndex((l) => l.id === id)
  return LESSONS.slice(0, i).every((l) => done.includes(l.id))
}
