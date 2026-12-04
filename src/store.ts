import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MUSCLES } from './data'
import { NEUTRAL_POSE, type JointPose } from './data/motions'
import type { Level, MotionId, Muscle } from './data/types'

export type Selection = { kind: 'muscle' | 'bone' | 'other'; id: string } | null
export type Mode = 'explore' | 'learn' | 'exercise' | 'find'

interface FindState {
  targetId: string | null
  feedback: { ok: boolean; clickedId: string } | null
  revealed: boolean
  score: number
  attempts: number
  streak: number
  best: number
}

interface AppState {
  selected: Selection
  hovered: string | null
  showSkeleton: boolean
  showMuscles: boolean
  ghost: boolean
  /** Which muscle layers are shown: [superficial, intermediate, deep]. */
  layers: [boolean, boolean, boolean]
  level: Level
  pose: JointPose
  demo: { motion: MotionId; startedAt: number } | null
  mode: Mode
  find: FindState
  /** Which learning levels the find quiz draws muscles from. */
  findLevels: [boolean, boolean, boolean]
  /** Incremented to ask the 3D view to return to its starting camera. */
  cameraResetTick: number
  /** Pixels of the canvas covered by the mobile bottom sheet (used to centre the model above it). */
  sheetInset: number
  /** Structures a lesson step highlights (muscle, bone or "z:" ids); everything else turns see-through. */
  focus: string[] | null
  /** Lesson progress. */
  learn: { lessonId: string | null; step: number; done: string[] }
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
  setFindLevels: (l: [boolean, boolean, boolean]) => void
  resetCamera: () => void
  setSheetInset: (px: number) => void
  setFocus: (ids: string[] | null) => void
  openLesson: (id: string | null) => void
  setLessonStep: (step: number) => void
  completeLesson: (id: string) => void
  openExercise: (id: string | null) => void
  toggleExercisePause: () => void
}

/** Muscles that are currently rendered, given the layer toggles. */
export function visibleMuscles(s: Pick<AppState, 'layers' | 'showMuscles'>): Muscle[] {
  if (!s.showMuscles) return []
  return MUSCLES.filter((m) => s.layers[m.depth - 1])
}

const emptyFind: FindState = {
  targetId: null,
  feedback: null,
  revealed: false,
  score: 0,
  attempts: 0,
  streak: 0,
  best: 0,
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      selected: null,
      hovered: null,
      showSkeleton: true,
      showMuscles: true,
      ghost: false,
      layers: [true, true, true],
      level: 3,
      pose: { ...NEUTRAL_POSE },
      demo: null,
      mode: 'explore',
      find: emptyFind,
      findLevels: [true, false, false],
      cameraResetTick: 0,
      sheetInset: 0,
      focus: null,
      learn: { lessonId: null, step: 0, done: [] },
      exercise: null,

      select: (selected) => set({ selected, demo: selected?.id === get().selected?.id ? get().demo : null }),
      hover: (hovered) => set({ hovered }),
      set: (patch) => set(patch),
      setPose: (p) => set({ pose: { ...get().pose, ...p }, demo: null }),
      resetPose: () => set({ pose: { ...NEUTRAL_POSE }, demo: null }),
      playDemo: (motion) => set({ demo: { motion, startedAt: performance.now() / 1000 } }),
      stopDemo: () => set({ demo: null }),

      setMode: (mode) => {
        set({ mode, selected: null, demo: null, ghost: false, focus: null, exercise: null, pose: { ...NEUTRAL_POSE } })
        if (mode === 'find') get().nextFindTarget()
      },
      nextFindTarget: () => {
        // facial / jaw muscles are tiny and hidden inside the head: leave them out of the find game
        const lv = get().findLevels
        const pool = MUSCLES.filter((m) => m.group !== 'head' && lv[m.level - 1])
        const prev = get().find.targetId
        // after "show me", the camera zoomed in on the answer: go back to the whole body
        if (get().find.revealed) get().resetCamera()
        const candidates = pool.length > 1 ? pool.filter((m) => m.id !== prev) : pool
        const target = candidates[Math.floor(Math.random() * candidates.length)]
        set({ find: { ...get().find, targetId: target?.id ?? null, feedback: null, revealed: false } })
      },
      answerFind: (clickedId) => {
        const f = get().find
        if (!f.targetId || f.feedback?.ok || f.revealed) return
        const ok = clickedId === f.targetId
        const firstTry = !f.feedback
        const streak = ok ? (firstTry ? f.streak + 1 : f.streak) : 0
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
      setFocus: (focus) => set({ focus }),
      openLesson: (lessonId) =>
        set({ learn: { ...get().learn, lessonId, step: 0 }, focus: null, demo: null, pose: { ...NEUTRAL_POSE } }),
      setLessonStep: (step) => set({ learn: { ...get().learn, step } }),
      completeLesson: (id) => {
        const done = get().learn.done
        if (!done.includes(id)) set({ learn: { ...get().learn, done: [...done, id] } })
      },
      openExercise: (id) =>
        set({
          exercise: id ? { id, startedAt: performance.now() / 1000, pausedAt: null } : null,
          demo: null,
          pose: { ...NEUTRAL_POSE },
        }),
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
      revealFind: () => set({ find: { ...get().find, revealed: true, streak: 0 } }),
      setFindLevels: (findLevels) => {
        set({ findLevels })
        get().nextFindTarget()
      },
    }),
    {
      name: 'anatomy3d-ui',
      version: 1,
      partialize: (s) => ({
        showSkeleton: s.showSkeleton,
        ghost: s.ghost,
        level: s.level,
        findLevels: s.findLevels,
        learn: { lessonId: null, step: 0, done: s.learn.done },
        find: { ...emptyFind, score: s.find.score, attempts: s.find.attempts, best: s.find.best },
      }),
    },
  ),
)

// handy for poking at the app from the browser console during development
if (import.meta.env.DEV) (window as unknown as { __store: typeof useStore }).__store = useStore
