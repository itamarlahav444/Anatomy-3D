import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MUSCLE_BY_ID, MUSCLES } from './data'
import { NEUTRAL_POSE, type JointPose } from './data/motions'
import type { MotionId, Muscle } from './data/types'
import { currentStudyLevel, studyLevel, type StudyLevel } from './data/studyLevels'

export type Selection = { kind: 'muscle' | 'bone' | 'other'; id: string } | null
/** Mobile bottom sheet sizes, smallest first. */
export type Snap = 'peek' | 'half' | 'full'
export type Mode = 'explore' | 'learn' | 'exercise' | 'find'

interface FindState {
  targetId: string | null
  feedback: { ok: boolean; clickedId: string } | null
  revealed: boolean
  /** Goes up with every question, so the same muscle asked twice in a row still counts as a new one. */
  asked: number
  score: number
  attempts: number
  streak: number
  best: number
}

/** Per-muscle quiz record, kept on the phone. Only the first answer to each question counts. */
export interface MuscleStat {
  right: number
  wrong: number
  /** Correct first answers in a row since the last mistake. */
  run: number
  /** When the last mistake happened (ms since epoch). */
  lastWrong: number
}

/** Correct answers in a row that take a muscle off the weak list. */
export const MASTERED_RUN = 2

/** Muscles answered wrong that haven't since been answered right twice in a row: most mistakes first. */
export function weakMuscles(stats: Record<string, MuscleStat> | undefined): { muscle: Muscle; stat: MuscleStat }[] {
  return Object.entries(stats ?? {})
    .filter(([, st]) => st.wrong > 0 && st.run < MASTERED_RUN)
    .map(([id, stat]) => ({ muscle: MUSCLE_BY_ID.get(id)!, stat }))
    .filter((x) => x.muscle)
    .sort((a, b) => b.stat.wrong - a.stat.wrong || b.stat.lastWrong - a.stat.lastWrong)
}

/** A topic exam's results. Scores are the share of questions answered right on the first try (0–1). */
export interface ExamResult {
  best: number
  last: number
  tries: number
}

interface AppState {
  selected: Selection
  hovered: string | null
  showSkeleton: boolean
  showMuscles: boolean
  ghost: boolean
  /** Which muscle layers are shown: [superficial, intermediate, deep]. */
  layers: [boolean, boolean, boolean]
  /** Show muscles up to this study level in the muscle list. */
  level: StudyLevel
  pose: JointPose
  demo: { motion: MotionId; startedAt: number } | null
  mode: Mode
  find: FindState
  /** Which learning levels the find quiz draws muscles from. */
  findLevels: [boolean, boolean, boolean, boolean, boolean]
  /** Which layers the find quiz draws from: [superficial, intermediate, deep]. */
  findDepths: [boolean, boolean, boolean]
  /** 'find': tap the named muscle; 'name': the muscle is highlighted and you type its name. */
  findType: 'find' | 'name'
  /** Quiz history per muscle id. */
  stats: Record<string, MuscleStat>
  /** Practise only the weak muscles (ignores the level and layer pickers). */
  findWeak: boolean
  /** Incremented to ask the 3D view to return to its starting camera. */
  cameraResetTick: number
  /** Pixels of the canvas covered by the mobile bottom sheet (used to centre the model above it). */
  sheetInset: number
  /** Size of the mobile bottom sheet. */
  sheetSnap: Snap
  /** Structures a lesson step highlights (muscle, bone or "z:" ids); everything else turns see-through. */
  focus: string[] | null
  /** Lesson progress. */
  learn: { lessonId: string | null; step: number; done: string[] }
  /** Topic exam being taken (unit index), shown instead of the lesson list. */
  exam: number | null
  /** Exam results per topic, keyed by the unit's Latin name: best and last score as a share of right answers. */
  exams: Record<string, ExamResult>
  /** Exercise being animated; `pausedAt` freezes the cycle. */
  exercise: { id: string; startedAt: number; pausedAt: number | null } | null

  select: (s: Selection) => void
  hover: (id: string | null) => void
  set: (patch: Partial<Pick<AppState, 'showSkeleton' | 'showMuscles' | 'ghost' | 'layers' | 'level'>>) => void
  setPose: (p: Partial<JointPose>) => void
  resetPose: () => void
  playDemo: (motion: MotionId) => void
  stopDemo: () => void
  setMode: (m: Mode) => void
  nextFindTarget: () => void
  answerFind: (clickedId: string) => void
  revealFind: () => void
  setFindLevels: (l: [boolean, boolean, boolean, boolean, boolean]) => void
  setFindDepths: (d: [boolean, boolean, boolean]) => void
  setFindType: (t: 'find' | 'name') => void
  setFindWeak: (on: boolean) => void
  resetCamera: () => void
  setSheetInset: (px: number) => void
  setSheetSnap: (snap: Snap) => void
  setFocus: (ids: string[] | null) => void
  openLesson: (id: string | null) => void
  setLessonStep: (step: number) => void
  completeLesson: (id: string) => void
  openExam: (unit: number | null) => void
  /** Returns true when the score beats an earlier one. */
  recordExam: (key: string, score: number) => boolean
  openExercise: (id: string | null) => void
  toggleExercisePause: () => void
}

/** Muscles that are currently rendered, given the layer toggles. */
export function visibleMuscles(s: Pick<AppState, 'layers' | 'showMuscles'>): Muscle[] {
  if (!s.showMuscles) return []
  return MUSCLES.filter((m) => s.layers[m.depth - 1])
}

/** Muscles for the find quiz from the chosen study levels and layers. */
export function findPool(levels: boolean[], depths: boolean[] = [true, true, true]): Muscle[] {
  return MUSCLES.filter((m) => levels[studyLevel(m) - 1] && depths[m.depth - 1] !== false)
}
/** Shuffle bag for the find quiz (left = ids still to ask in this round). */
export const bag = { key: '', ids: [] as string[], total: 0 }

const emptyFind: FindState = {
  targetId: null,
  feedback: null,
  revealed: false,
  asked: 0,
  score: 0,
  attempts: 0,
  streak: 0,
  best: 0,
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => {
      const record = (id: string, ok: boolean) => {
        const stats = get().stats ?? {}
        const st = stats[id] ?? { right: 0, wrong: 0, run: 0, lastWrong: 0 }
        set({
          stats: {
            ...stats,
            [id]: ok
              ? { ...st, right: st.right + 1, run: st.run + 1 }
              : { ...st, wrong: st.wrong + 1, run: 0, lastWrong: Date.now() },
          },
        })
      }
      return {
      selected: null,
      hovered: null,
      showSkeleton: true,
      showMuscles: true,
      ghost: false,
      layers: [true, true, true],
      level: 5,
      pose: { ...NEUTRAL_POSE },
      demo: null,
      mode: 'explore',
      find: emptyFind,
      findLevels: [true, false, false, false, false],
      findDepths: [true, true, true],
      findType: 'find',
      stats: {},
      findWeak: false,
      cameraResetTick: 0,
      sheetInset: 0,
      sheetSnap: 'peek',
      focus: null,
      learn: { lessonId: null, step: 0, done: [] },
      exam: null,
      exams: {},
      exercise: null,

      select: (selected) => set({ selected, demo: selected?.id === get().selected?.id ? get().demo : null }),
      hover: (hovered) => set({ hovered }),
      set: (patch) => set(patch),
      setPose: (p) => set({ pose: { ...get().pose, ...p }, demo: null }),
      resetPose: () => set({ pose: { ...NEUTRAL_POSE }, demo: null }),
      playDemo: (motion) => set({ demo: { motion, startedAt: performance.now() / 1000 } }),
      stopDemo: () => set({ demo: null }),

      setMode: (mode) => {
        set({ mode, selected: null, demo: null, ghost: false, focus: null, exercise: null, exam: null, pose: { ...NEUTRAL_POSE } })
        get().resetCamera()
        if (mode === 'find') get().nextFindTarget()
      },
      nextFindTarget: () => {
        const pool = get().findWeak
          ? weakMuscles(get().stats).map((w) => w.muscle)
          : findPool(get().findLevels, get().findDepths)
        const prev = get().find.targetId
        // after "show me", the camera zoomed in on the answer: go back to the whole body
        if (get().find.revealed) get().resetCamera()
        // every muscle of the chosen levels comes up once, in random order, before any repeats
        const poolKey = pool.map((m) => m.id).join(',')
        if (bag.key !== poolKey || bag.ids.length === 0) {
          const ids = pool.map((m) => m.id)
          for (let i = ids.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[ids[i], ids[j]] = [ids[j], ids[i]]
          }
          if (ids.length > 1 && ids[ids.length - 1] === prev) ids.unshift(ids.pop()!)
          bag.key = poolKey
          bag.ids = ids
          bag.total = ids.length
        }
        const targetId = bag.ids.pop() ?? null
        set({ find: { ...get().find, targetId, feedback: null, revealed: false, asked: get().find.asked + 1 } })
      },
      answerFind: (clickedId) => {
        const f = get().find
        if (!f.targetId || f.feedback?.ok || f.revealed) return
        const ok = clickedId === f.targetId
        const firstTry = !f.feedback
        const streak = ok ? (firstTry ? f.streak + 1 : f.streak) : 0
        if (firstTry) record(f.targetId, ok)
        set({
          find: {
            ...f,
            feedback: { ok, clickedId },
            attempts: firstTry ? f.attempts + 1 : f.attempts,
            score: ok && firstTry ? f.score + 1 : f.score,
            streak,
            best: Math.max(f.best, streak),
          },
        })
      },
      resetCamera: () => set({ cameraResetTick: get().cameraResetTick + 1 }),
      setSheetInset: (sheetInset) => set({ sheetInset }),
      setSheetSnap: (sheetSnap) => set({ sheetSnap }),
      setFocus: (focus) => set({ focus }),
      openLesson: (lessonId) => {
        set({
          learn: { ...get().learn, lessonId, step: 0 },
          exam: null,
          focus: null,
          demo: null,
          pose: { ...NEUTRAL_POSE },
        })
        if (!lessonId) get().resetCamera()
      },
      openExam: (exam) =>
        set({ exam, learn: { ...get().learn, lessonId: null, step: 0 }, focus: null, demo: null, pose: { ...NEUTRAL_POSE } }),
      recordExam: (key, score) => {
        const prev = get().exams[key]
        set({
          exams: {
            ...get().exams,
            [key]: { best: Math.max(prev?.best ?? 0, score), last: score, tries: (prev?.tries ?? 0) + 1 },
          },
        })
        return !!prev && score > prev.best
      },
      setLessonStep: (step) => set({ learn: { ...get().learn, step } }),
      completeLesson: (id) => {
        const done = get().learn.done
        if (!done.includes(id)) set({ learn: { ...get().learn, done: [...done, id] } })
      },
      openExercise: (id) => {
        set({
          exercise: id ? { id, startedAt: performance.now() / 1000, pausedAt: null } : null,
          demo: null,
          pose: { ...NEUTRAL_POSE },
        })
        if (!id) get().resetCamera()
      },
      toggleExercisePause: () => {
        const ex = get().exercise
        if (!ex) return
        const now = performance.now() / 1000
        set({
          exercise:
            ex.pausedAt === null
              ? { ...ex, pausedAt: now }
              : { ...ex, startedAt: ex.startedAt + now - ex.pausedAt, pausedAt: null },
        })
      },
      revealFind: () => {
        const f = get().find
        // asking for the answer before trying counts as not knowing it
        if (f.targetId && !f.feedback && !f.revealed) record(f.targetId, false)
        set({ find: { ...f, revealed: true, streak: 0 } })
      },
      setFindWeak: (findWeak) => {
        set({ findWeak })
        get().nextFindTarget()
      },
      setFindLevels: (findLevels) => {
        set({ findLevels })
        get().nextFindTarget()
      },
      setFindType: (findType) => {
        set({ findType })
        get().nextFindTarget()
      },
      setFindDepths: (findDepths) => {
        set({ findDepths })
        get().nextFindTarget()
      },
    }},
    {
      name: 'anatomy3d-ui',
      version: 2,
      // v1 had 3 card levels (4 in the quiz); v2 follows the lessons. Lessons done, quiz scores and layers are kept.
      migrate: (old, from) => {
        const o = (old ?? {}) as Record<string, unknown>
        if (from < 2) {
          const done = ((o.learn as { done?: string[] } | undefined)?.done ?? []) as string[]
          const now = currentStudyLevel(done)
          o.findLevels = [1, 2, 3, 4, 5].map((l) => l === now)
          o.level = ({ 1: 1, 2: 3 } as Record<number, StudyLevel>)[o.level as number] ?? 5
        }
        return o as never
      },
      partialize: (s) => ({
        showSkeleton: s.showSkeleton,
        ghost: s.ghost,
        level: s.level,
        findLevels: s.findLevels,
        findDepths: s.findDepths,
        findType: s.findType,
        stats: s.stats,
        findWeak: s.findWeak,
        learn: { lessonId: null as string | null, step: 0, done: s.learn.done },
        exams: s.exams,
        find: { ...emptyFind, score: s.find.score, attempts: s.find.attempts, best: s.find.best },
      }),
    },
  ),
)

// handy for poking at the app from the browser console during development
if (import.meta.env.DEV) (window as unknown as { __store: typeof useStore }).__store = useStore
