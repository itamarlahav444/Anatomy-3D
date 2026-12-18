import type { MotionId } from './types'

/** Drawings that read steps can show, rendered by features/Diagrams.tsx. */
export type DiagramId =
  | 'momentArm'
  | 'lever1'
  | 'lever2'
  | 'lever3'
  | 'lengthTension'
  | 'chains'
  | 'rollGlide'
  | 'plumbLine'
  | 'gaitCycle'
  | 'goniometer'
  | 'icf'

/** Lesson types and the small builders that authored lessons use. Text supports **bold**. */
/** A paragraph of Hebrew text, or a term row: [Latin/English term, Hebrew explanation]. */
export type Para = string | [string, string]

export type LessonStep =
  | {
      kind: 'read'
      title: string
      body: Para[]
      focus?: string[]
      motion?: MotionId
      /** A small labelled drawing shown under the text (force vectors, levers, gait cycle…). */
      diagram?: DiagramId
    }
  | { kind: 'muscle'; id: string; note?: string; /** identity only: where it is and what it does */ basic?: boolean }
  | {
      kind: 'quiz'
      q: string
      options: string[]
      answer: number
      why: string
      focus?: string[]
    }

export interface Lesson {
  id: string
  unit: number
  la: string
  he: string
  goal: string
  steps: LessonStep[]
}

/** Path unit numbers for authored lessons. */
export const U = {
  bones: 0,
  planes: 1,
  joints: 2,
  jointTypes: 3,
  ligaments: 4,
  muscleBasics: 5,
  viscera: 14,
  triggerPoints: 15,
  biomechanics: 16,
  assessment: 17,
} as const

export const read = (
  title: string,
  body: Para[],
  extra: Partial<Extract<LessonStep, { kind: 'read' }>> = {},
): LessonStep => ({
  kind: 'read',
  title,
  body,
  ...extra,
})
export const muscle = (id: string, note?: string): LessonStep => ({
  kind: 'muscle',
  id,
  note,
})
/**
 * Authored questions list the right answer first; the options are shuffled here (seeded by the question, so the
 * order stays the same between visits) so the answer isn't always the top button.
 */
export const quiz = (q: string, options: string[], answer: number, why: string, focus?: string[]): LessonStep => {
  let h = [...q].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const r = () => (h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32
  const order = options.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return { kind: 'quiz', q, options: order.map((i) => options[i]), answer: order.indexOf(answer), why, focus }
}
