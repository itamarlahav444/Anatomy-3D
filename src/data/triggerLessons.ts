import { MUSCLE_BY_ID } from '.'
import { quiz, read, U, type Lesson, type LessonStep } from './lessonKit'
import { TP_REGIONS, TRIGGER_POINTS } from './triggerPoints'

/** Stage 8 (user, 2026-12-18): trigger points ("נקודות לחץ") and the pain they refer. */

const INTRO: Lesson = {
  id: 'tp-intro',
  unit: U.triggerPoints,
  la: 'Puncta trigger: principia',
  he: 'מה זו נקודת לחץ',
  goal: 'להבין מה זו נקודת טריגר, מה זה כאב מוקרן, ואיך מוצאים ומטפלים בנקודה.',
  steps: [
    read('נקודת טריגר · Myofascial trigger point', [
      'נקודה רגישה מאוד בתוך **פס מתוח (Taut band)** בשריר. לחיצה עליה כואבת, ולעיתים קרובות הכאב מורגש במקום אחר.',
      ['Referred pain', 'כאב מוקרן: הכאב מורגש רחוק מהנקודה. לכן מחפשים את המקור, ולא רק את המקום שכואב'],
      ['Active', 'נקודה פעילה: גורמת לכאב גם בלי לגעת בה, והמטופל מזהה את הכאב כ"הכאב שלו"'],
      ['Latent', 'נקודה סמויה: כואבת רק בלחיצה, אבל יכולה להגביל טווח תנועה ולהחליש את השריר'],
      ['Local twitch response', 'קפיצה קטנה של הפס המתוח כשפורטים עליו לרוחב'],
    ]),
    read(
      'איך ממששים · Palpation',
      [
        ['Flat palpation', 'מישוש שטוח: לוחצים את השריר אל העצם שמתחתיו. למשל ה-Infraspinatus על השכמה'],
        ['Pincer palpation', 'מישוש צבת: תופסים את השריר בין האגודל לאצבעות. למשל הטרפז העליון וה-SCM'],
      ],
      { focus: ['trapezius', 'infraspinatus'] },
    ),
    read('טיפול · Treatment', [
      ['Ischemic compression', 'לחץ קבוע על הנקודה, בערך 30–90 שניות, עד שהרגישות יורדת'],
      ['Stretch', 'אחרי הלחץ, מתיחה עדינה של השריר לאורכו'],
      'גם רולר וכדור עיסוי עובדים כך.',
      '**מתי לא:** על נפיחות, חום או חבלה טרייה. כאב עם חולשה, נימול, חום או כאב בחזה צריך בדיקה של רופא קודם.',
    ]),
    quiz(
      'איך נקרא כאב שמורגש רחוק מנקודת הלחץ?',
      ['Referred pain (כאב מוקרן)', 'Local twitch response', 'Taut band', 'Latent trigger point'],
      0,
      'כאב מוקרן: למשל נקודה בטרפז העליון גורמת לכאב ברקה.',
    ),
    quiz(
      'איך נקראת נקודה שכואבת רק כשלוחצים עליה?',
      ['Latent (סמויה)', 'Active (פעילה)', 'Referred', 'Taut band'],
      0,
      'סמויה: לא כואבת במנוחה, אבל עדיין יכולה להגביל את השריר.',
    ),
    quiz(
      'איך ממששים את הטרפז העליון?',
      ['Pincer: תופסים בין האגודל לאצבעות', 'Flat: לוחצים אותו אל עצם', 'אי אפשר למשש אותו', 'רק עם רולר'],
      0,
      'הטרפז העליון הוא קפל שריר שאפשר לתפוס, ולכן מישוש צבת.',
      ['trapezius'],
    ),
  ],
}

function regionLesson(r: (typeof TP_REGIONS)[number]): Lesson {
  const ms = r.muscles.map((id) => ({ m: MUSCLE_BY_ID.get(id)!, tp: TRIGGER_POINTS[id] }))
  const steps: LessonStep[] = ms.map(({ m, tp }) =>
    read(
      `${m.he} · ${m.la}`,
      [['Trigger point', tp.where], ['Referred pain', tp.refers], ...(tp.note ? [tp.note] : [])],
      { focus: [m.id] },
    ),
  )
  // "where does it refer?": the right pattern plus three from other regions, so near-identical patterns
  // of neighbouring muscles (e.g. several low-back muscles refer to the sacrum) are never both offered
  const elsewhere = TP_REGIONS.filter((o) => o.id !== r.id).flatMap((o) =>
    o.muscles.map((id) => TRIGGER_POINTS[id].refers),
  )
  ms.slice(0, 5).forEach(({ m, tp }, i) => {
    const others = [0, 1, 2].map((k) => elsewhere[(i * 7 + k * 11) % elsewhere.length])
    steps.push(quiz(`לאן מקרינה נקודת לחץ ב-${m.la}?`, [tp.refers, ...others], 0, `${m.la}: ${tp.refers}.`, [m.id]))
  })
  return {
    id: r.id,
    unit: U.triggerPoints,
    la: r.la,
    he: r.he,
    goal: 'לכל שריר: איפה נמצאת נקודת הלחץ הנפוצה, ולאן היא מקרינה כאב.',
    steps,
  }
}

export const TRIGGER_LESSONS: Lesson[] = [INTRO, ...TP_REGIONS.map(regionLesson)]
