import { BONES } from './bones'
import { EXTRA_MUSCLES } from './extraMuscles'
import { LOWER_LIMB_MUSCLES } from './lowerLimb'
import { MORE_MUSCLES } from './moreMuscles'
import type { Region, Term } from './types'

export { GROUPS } from './groups'
export { MOTIONS } from './motions'

export const MUSCLES = [...LOWER_LIMB_MUSCLES, ...MORE_MUSCLES, ...EXTRA_MUSCLES]
export const MUSCLE_BY_ID = new Map(MUSCLES.map((m) => [m.id, m]))
export const BONE_BY_ID = new Map(BONES.map((b) => [b.id, b]))

export const REGIONS: { id: Region; name: Term; ready: boolean }[] = [
  { id: 'lower_limb', name: { he: 'גפה תחתונה', la: 'Lower limb' }, ready: true },
  { id: 'upper_limb', name: { he: 'גפה עליונה', la: 'Upper limb' }, ready: true },
  { id: 'core', name: { he: 'ליבה ובטן', la: 'Core / Trunk' }, ready: true },
  { id: 'back', name: { he: 'גב ועמוד שדרה', la: 'Back / Spine' }, ready: true },
  { id: 'head_neck', name: { he: 'ראש וצוואר', la: 'Head & Neck' }, ready: true },
]

export const LEVELS: { id: 1 | 2 | 3; he: string; desc: string }[] = [
  { id: 1, he: 'רמה 1 · יסודות', desc: 'שרירים שטחיים עיקריים ותנועות בסיס – מדריכי חדר כושר' },
  { id: 2, he: 'רמה 2 · שרשראות תנועה', desc: 'סינרגיסטים, מייצבים ותנועות רב-מפרקיות' },
  { id: 3, he: 'רמה 3 · אנטומיה עמוקה', desc: 'שרירים עמוקים, עצבוב ותחילה/אחיזה מדויקות – הכנה לפיזיותרפיה' },
]

export const DEPTH_LABEL: Record<1 | 2 | 3, string> = { 1: 'שטחי', 2: 'ביניים', 3: 'עמוק' }
