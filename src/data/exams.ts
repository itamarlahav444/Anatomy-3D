import { quiz, type LessonStep } from './lessonKit'
import { LESSONS, UNITS, type Lesson } from './lessons'

/** A question of a topic exam, with the lesson it was taught in (for "go back and read it"). */
export type ExamQuestion = Extract<LessonStep, { kind: 'quiz' }> & { lesson: Lesson }

/** Questions asked in an exam, at most. Fewer when the topic has fewer. */
export const EXAM_SIZE = 10
/** Share of right first answers that counts as passing. */
export const PASS = 0.8

/**
 * Exam-only questions for topics whose lessons hold too few questions to make a real exam.
 * Keyed by the unit's Latin name, like exam results.
 */
const EXTRA: Record<string, LessonStep[]> = {
  'Principia musculorum': [
    quiz(
      'איזה קצה של השריר נקרא תחילה (Origin)?',
      ['הקצה הקבוע יותר, בדרך כלל פרוקסימלי', 'הקצה שזז, בדרך כלל דיסטלי', 'האמצע העבה של השריר', 'המקום שבו העצב נכנס לשריר'],
      0,
      'התחילה היא הקצה הקבוע יותר. כשהשריר מתכווץ הוא מקרב את האחיזה אל התחילה.',
    ),
    quiz(
      'מה שריר יכול לעשות לעצם שהוא מחובר אליה?',
      ['רק למשוך', 'רק לדחוף', 'גם למשוך וגם לדחוף', 'רק לייצב בלי תנועה'],
      0,
      'שריר יכול רק למשוך. התנועה ההפוכה נעשית על ידי שריר אחר, האנטגוניסט, או על ידי כוח הכובד.',
    ),
    quiz(
      'החזקת פלאנק בלי לזוז היא כיווץ…',
      ['איזומטרי', 'קונצנטרי', 'אקסצנטרי', 'פסיבי'],
      0,
      'בכיווץ איזומטרי יש מתח בשריר אבל האורך שלו לא משתנה.',
    ),
    quiz(
      'בעליית מתח (Pull-up), הלטיסימוס מתכווץ…',
      ['קונצנטרית', 'אקסצנטרית', 'איזומטרית', 'הוא לא פעיל בתנועה'],
      0,
      'בעלייה הלטיסימוס מתקצר תחת עומס ומקרב את הזרוע לגוף: כיווץ קונצנטרי. בירידה הוא עובד אקסצנטרית.',
    ),
    quiz(
      'שריר שמקבע מקטע אחד כדי ששריר אחר יוכל לעבוד ממנו נקרא…',
      ['מייצב (Stabilizer)', 'אגוניסט (Agonist)', 'אנטגוניסט (Antagonist)', 'סינרגיסט (Synergist)'],
      0,
      'המייצב (Fixator) מחזיק מקטע במקום. למשל שרירי השכמה מייצבים אותה כשהדלטואיד מרים את הזרוע.',
    ),
    quiz(
      'מה זה עצבוב (Innervation) של שריר?',
      [
        'העצב ושורשי חוט השדרה שמפעילים אותו',
        'כלי הדם שמזינים אותו',
        'הגיד שמחבר אותו לעצם',
        'כמות הסיבים בשריר',
      ],
      0,
      'העצבוב הוא העצב ושורשי חוט השדרה של השריר. לפי חולשה בשריר אפשר לנחש איזה עצב או שורש נפגע.',
    ),
  ],
}

/** Every question of a topic (unit): the questions of all its lessons, plus any exam-only ones. */
export function examPool(unit: number): ExamQuestion[] {
  const lessons = LESSONS.filter((l) => l.unit === unit)
  const fromLessons = lessons.flatMap((lesson) =>
    lesson.steps.flatMap((s) => (s.kind === 'quiz' ? [{ ...s, lesson }] : [])),
  )
  const extra = (EXTRA[UNITS[unit].la] ?? []).flatMap((s) =>
    s.kind === 'quiz' && lessons[0] ? [{ ...s, lesson: lessons[0] }] : [],
  )
  return [...fromLessons, ...extra]
}

const shuffle = <T>(a: T[]): T[] => {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** A fresh exam: random questions from the topic, options in a new random order each time. */
export function buildExam(unit: number): ExamQuestion[] {
  return shuffle(examPool(unit))
    .slice(0, EXAM_SIZE)
    .map((q) => {
      const order = shuffle(q.options.map((_, i) => i))
      return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) }
    })
}
