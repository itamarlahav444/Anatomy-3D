/**
 * The physiotherapy (B.P.T.) degree as a prerequisite chain, from the research of 2026-12-18
 * (reports in the project files: research/תוכנית לימודי פיזיותרפיה.md). Based on the Ben-Gurion study plan,
 * the CHE 2021 reviews of the five Israeli programs, the Ministry of Health licensing syllabus, and the
 * World Physiotherapy / CAPTE / HCPC / Indian NCAHP frameworks. No program publishes course-level
 * prerequisites, so `after` is the order every program follows, with the reason in `why`.
 *
 * Each phase points at the app's path stages (indexes into STAGES) and app modes that already teach it,
 * so the map and the lesson list share one progress record.
 */

export interface DegreeTopic {
  la: string
  he: string
  /** Taught in the app already. */
  inApp?: boolean
}

export interface DegreePhase {
  id: string
  la: string
  en: string
  he: string
  /** Where it sits in an Israeli 4-year program. */
  years: string
  /** Phase ids this one builds on. */
  after: string[]
  why: string
  topics: DegreeTopic[]
  /** How to learn it visually, and the checkpoint type that fits this stage. */
  visual: string[]
  /** Path stages (index into STAGES) that teach this phase. */
  stages: number[]
  /** App modes that train it beyond the lessons. */
  modes?: ('explore' | 'exercise' | 'find')[]
}

export const DEGREE_PHASES: DegreePhase[] = [
  {
    id: 'structure',
    la: 'Fundamenta structurae',
    en: 'Foundations: structure',
    he: 'יסודות: מבנה הגוף',
    years: "שנה א'",
    after: [],
    why: 'כל קורס אחר מניח שאתם יודעים מה יש בגוף ואיפה. בלי תחילה, אחיזה ומישור אי אפשר לחשב מנוף או למדוד טווח.',
    topics: [
      { la: 'Osteologia', he: 'עצמות ונקודות ציון', inApp: true },
      { la: 'Plana et axes', he: 'מישורים וצירים', inApp: true },
      { la: 'Arthrologia', he: 'מפרקים ורצועות', inApp: true },
      { la: 'Myologia', he: 'שרירים: תחילה, אחיזה, פעולה, עצבוב', inApp: true },
      { la: 'Viscera', he: 'מערכות הגוף ואיברים פנימיים', inApp: true },
      { la: 'Neuroanatomia', he: 'נוירואנטומיה ומקלעות העצבים', inApp: true },
      { la: 'Physiologia', he: 'פיזיולוגיה, פיזיקה, ביולוגיה של התא' },
    ],
    visual: [
      'מודל תלת-ממד שמסובבים ומקלפים שכבה אחרי שכבה',
      'בדיקה: "מצא את המבנה" בשני הכיוונים (שם → מקום, מקום → שם)',
      'חזרה מרווחת על שרירים שטעיתם בהם',
    ],
    stages: [0, 1, 2, 3, 4, 5, 6],
    modes: ['explore', 'find'],
  },
  {
    id: 'motion',
    la: 'Kinesiologia et biomechanica',
    en: 'Foundations: movement',
    he: 'יסודות: תנועה וביומכניקה',
    years: "סוף שנה א' ושנה ב'",
    after: ['structure'],
    why: 'קו המשיכה וזרוע המומנט של שריר נגזרים מהתחילה והאחיזה שלו, וגלגול והחלקה נגזרים מצורת המשטח המפרקי. לכן ביומכניקה באה מיד אחרי אנטומיה.',
    topics: [
      { la: 'Vis et momentum', he: 'וקטור כוח, זרוע מומנט ומומנט', inApp: true },
      { la: 'Vectes', he: 'מנופים ויתרון מכני', inApp: true },
      { la: 'Contractio', he: 'סוגי כיווץ, אורך-מתח, אי-ספיקה', inApp: true },
      { la: 'Catenae', he: 'שרשרת פתוחה וסגורה', inApp: true },
      { la: 'Arthrokinematica', he: 'גלגול, החלקה וכלל הקמור-קעור', inApp: true },
      { la: 'Statura', he: 'קו הכובד ויציבה', inApp: true },
      { la: 'Ambulatio', he: 'מחזור ההליכה', inApp: true },
      { la: 'Physiologia exercitationis', he: 'פיזיולוגיה של המאמץ ונוירופיזיולוגיה' },
    ],
    visual: [
      'שרטוטים של חיצי כוח, זרוע מומנט ומנופים',
      'הדגמת התנועה במודל תוך כדי קריאה',
      'בדיקה: לנבא (באיזו זווית הכי קשה? איזה שריר עובד אקסצנטרית?), לא רק לזכור',
    ],
    stages: [8],
  },
  {
    id: 'assessment',
    la: 'Examinatio',
    en: 'Assessment',
    he: 'הערכה ובדיקה',
    years: "שנה ב'",
    after: ['structure', 'motion'],
    why: 'גוניומטריה דורשת מישורים, צירים וטווח תקין. בדיקת כוח ידנית דורשת פעולת שריר ומנח ביחס לכובד. בדיקה נוירולוגית דורשת עצבוב. אז היא באה אחרי שני היסודות.',
    topics: [
      { la: 'Goniometria', he: 'מדידת טווח ותחושת סוף', inApp: true },
      { la: 'MMT', he: 'בדיקת כוח ידנית 0–5', inApp: true },
      { la: 'Dermatomata', he: 'דרמטומים, מיוטומים ורפלקסים', inApp: true },
      { la: 'Palpatio', he: 'מישוש ונקודות לחץ', inApp: true },
      { la: 'Analysis ambulationis', he: 'ניתוח הליכה', inApp: true },
      { la: 'Pathologia', he: 'פתולוגיה, אורתופדיה, כאב' },
      { la: 'Probationes speciales', he: 'מבחנים מיוחדים לכל מפרק' },
    ],
    visual: ['שרטוט גוניומטר על המפרק, ואז התנועה במודל', 'בדיקה: מקרה קצר עם ממצא, ומה הציון או השורש'],
    stages: [7, 9],
  },
  {
    id: 'intervention',
    la: 'Interventio',
    en: 'Basic intervention',
    he: 'התערבות בסיסית',
    years: "שנה ב'",
    after: ['motion', 'assessment'],
    why: 'תרגיל נבחר לפי ליקוי שנמדד, ומדידה חוזרת בודקת אם הוא עבד. לכן הוא בא אחרי ההערכה, ונשען על סוגי כיווץ ושרשראות.',
    topics: [
      { la: 'Exercitatio therapeutica', he: 'תרגול טיפולי וחדר כושר', inApp: true },
      { la: 'Extensio', he: 'מתיחות', inApp: true },
      { la: 'Textus mollis', he: 'טיפול ברקמות רכות ונקודות לחץ', inApp: true },
      { la: 'Electrotherapia', he: 'אלקטרותרפיה' },
      { la: 'Therapia respiratoria', he: 'טיפולים נשימתיים' },
    ],
    visual: ['מצב תרגילים: השריר המוביל בכתום והעוזרים בצהוב, בתנועה', 'לזהות סוג כיווץ בכל שלב של התרגיל'],
    stages: [],
    modes: ['exercise'],
  },
  {
    id: 'reasoning',
    la: 'Ratiocinatio clinica',
    en: 'Clinical reasoning by region',
    he: 'חשיבה קלינית לפי אזור ומערכת',
    years: "שנה ג'",
    after: ['assessment', 'intervention'],
    why: 'השערה קלינית מחברת ממצאי בדיקה להסבר אנטומי ולתוכנית טיפול. אי אפשר לבנות אותה לפני שיודעים לבדוק ולטפל.',
    topics: [
      { la: 'ICF · SOAP', he: 'מודל ICF ותיעוד', inApp: true },
      { la: 'Casus clinicus', he: 'מקרה מלא: מבדיקה להשערה ולתוכנית', inApp: true },
      { la: 'Quadrans superior / inferior', he: 'הערכה וטיפול ברביע העליון והתחתון' },
      { la: 'Neurologia', he: 'נוירולוגיה, בקרה ולמידה מוטורית, PNF' },
      { la: 'Paediatria', he: 'התפתחות הילד ושיקום ילדים' },
      { la: 'Cardiorespiratoria', he: 'לב-ריאה' },
    ],
    visual: ['מקרה עם תמונה ומודל: מתחייבים להשערה לפני שרואים את התשובה', 'מפת גוף לכאב מול דרמטומים וכאב מוקרן'],
    stages: [9],
  },
  {
    id: 'practice',
    la: 'Praxis clinica',
    en: 'Clinical placements',
    he: 'התנסות קלינית',
    years: "סוף שנה ב' עד שנה ד'",
    after: ['reasoning'],
    why: 'ההתנסות מותנית במעבר קורסי הקדם (בתל אביב: מי שנכשל בקורס קדם לא יוצא להתנסות). כאן הכול מתחבר על מטופלים אמיתיים.',
    topics: [
      { la: 'Orthopaedia', he: 'אורתופדיה ומכון' },
      { la: 'Neurorehabilitatio', he: 'שיקום נוירולוגי' },
      { la: 'Geriatria', he: 'גריאטריה' },
      { la: 'Paediatria', he: 'ילדים' },
      { la: 'Examen licentiae', he: 'בחינת הרישוי של משרד הבריאות' },
    ],
    visual: ['חזרה משולבת על כל השלבים: מבחן "מצא את השריר" ותרגול השרירים החלשים'],
    stages: [],
    modes: ['find'],
  },
]

export const DEGREE_PHASE_BY_ID = new Map(DEGREE_PHASES.map((p) => [p.id, p]))
