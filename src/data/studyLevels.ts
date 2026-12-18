import { MUSCLES } from '.'
import { INTRO, LESSONS } from './lessons'
import type { Muscle } from './types'

/**
 * Study levels follow the order of the lessons (user's request, 2026-12-05): a level is the muscles taught
 * in one unit of part A. Muscles that no lesson teaches yet come after everything that was taught,
 * and the small muscles of the face, jaw, hand and foot come last. When a lesson about a muscle is
 * added, the muscle moves into that unit's level by itself.
 */
export type StudyLevel = 1 | 2 | 3 | 4 | 5

export const STUDY_LEVELS: { id: StudyLevel; he: string; desc: string }[] = [
  { id: 1, he: 'רמה 1 · גפה תחתונה', desc: 'השרירים משיעורי ההיכרות של הגפה התחתונה: ירך, עכוז ושוק' },
  { id: 2, he: 'רמה 2 · בטן וגב', desc: 'השרירים משיעורי ההיכרות של הבטן והגב: דופן הבטן, הסרעפת והגב' },
  { id: 3, he: 'רמה 3 · כתף, זרוע וצוואר', desc: 'השרירים משיעורי ההיכרות של הכתף, הזרוע והצוואר' },
  { id: 4, he: 'רמה 4 · מתקדם', desc: 'שרירים שעוד אין להם שיעור: אמה, שוק, מסובבי ירך עמוקים, גב עמוק וצוואר' },
  { id: 5, he: 'רמה 5 · מאתגר', desc: 'השרירים הקטנים של הפנים, הלסת, כף היד וכף הרגל' },
]

/** Part A units (one per region: lower limb, trunk, upper limb, neck) to study levels. */
const UNIT_TO_LEVEL: Record<number, StudyLevel> = { [INTRO + 1]: 1, [INTRO + 2]: 2, [INTRO + 3]: 3, [INTRO + 4]: 3 }
const SMALL_GROUPS = new Set(['head', 'hand', 'foot'])

const LEVEL_BY_ID = new Map<string, StudyLevel>()
for (const l of LESSONS) {
  const lv = UNIT_TO_LEVEL[l.unit]
  if (!lv) continue
  for (const s of l.steps) if (s.kind === 'muscle' && !LEVEL_BY_ID.has(s.id)) LEVEL_BY_ID.set(s.id, lv)
}
for (const m of MUSCLES) if (!LEVEL_BY_ID.has(m.id)) LEVEL_BY_ID.set(m.id, SMALL_GROUPS.has(m.group) ? 5 : 4)

export const studyLevel = (m: Pick<Muscle, 'id'>): StudyLevel => LEVEL_BY_ID.get(m.id) ?? 4

/** The level the learner is at now: the first unit of part A with an unfinished lesson. */
export function currentStudyLevel(done: string[]): StudyLevel {
  for (const unit of [INTRO + 1, INTRO + 2, INTRO + 3, INTRO + 4]) {
    const open = LESSONS.some((l) => l.unit === unit && !done.includes(l.id))
    if (open) return UNIT_TO_LEVEL[unit]
  }
  return 4
}
