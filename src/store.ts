import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MUSCLES } from './data'
import { NEUTRAL_POSE, type JointPose } from './data/motions'
import type { Level, MotionId, Muscle } from './data/types'

export type Selection = { kind: 'muscle' | 'bone' | 'other'; id: string } | null
export type Mode = 'explore' | 'find'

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
  /** Incremented to ask the 3D view to return to its starting camera. */
  cameraResetTick: number
  /** Pixels of the canvas covered by the mobile bottom sheet (used to centre the model above it). */
  sheetInset: number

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
  resetCamera: () => void
  setSheetInset: (px: number) => void
}

/** Muscles that are currently rendered, given the layer toggles. */
export function visibleMuscles(s: Pick<AppState, 'layers' | 'showMuscles'>): Muscle[] {
  if (!s.showMuscles) return []
  return MUSCLES.filter((m) => s.layers[m.depth - 1])
}

const emptyFind: FindState = { targetId: null, feedback: null, revealed: false, score: 0, attempts: 0, streak: 0, best: 0 }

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
      cameraResetTick: 0,
      sheetInset: 0,

      select: (selected) => set({ selected, demo: selected?.id === get().selected?.id ? get().demo : null }),
      hover: (hovered) => set({ hovered }),
      set: (patch) => set(patch),
      setPose: (p) => set({ pose: { ...get().pose, ...p }, demo: null }),
      resetPose: () => set({ pose: { ...NEUTRAL_POSE }, demo: null }),
      playDemo: (motion) => set({ demo: { motion, startedAt: performance.now() / 1000 } }),
      stopDemo: () => set({ demo: null }),

      setMode: (mode) => {
        set({ mode, selected: null, demo: null, ghost: false })
        if (mode === 'find') get().nextFindTarget()
      },
      nextFindTarget: () => {
        const pool = visibleMuscles(get())
        const prev = get().find.targetId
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
      revealFind: () => set({ find: { ...get().find, revealed: true, streak: 0 } }),
    }),
    {
      name: 'anatomy3d-ui',
      version: 1,
      partialize: (s) => ({
        showSkeleton: s.showSkeleton,
        ghost: s.ghost,
        level: s.level,
        find: { ...emptyFind, score: s.find.score, attempts: s.find.attempts, best: s.find.best },
      }),
    },
  ),
)
