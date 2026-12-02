import type { MotionId } from './types'

/** Joint angles in degrees. Positive = flexion / abduction / lateral rotation / dorsiflexion. */
export interface JointPose {
  hipFlex: number
  hipAbd: number
  hipRot: number
  kneeFlex: number
  ankleDorsi: number
  shoulderFlex: number
  shoulderAbd: number
  shoulderRot: number
  elbowFlex: number
  wristFlex: number
}

export const NEUTRAL_POSE: JointPose = {
  hipFlex: 0,
  hipAbd: 0,
  hipRot: 0,
  kneeFlex: 0,
  ankleDorsi: 0,
  shoulderFlex: 0,
  shoulderAbd: 0,
  shoulderRot: 0,
  elbowFlex: 0,
  wristFlex: 0,
}

export const JOINT_LIMITS: Record<keyof JointPose, { min: number; max: number; he: string }> = {
  hipFlex: { min: -20, max: 110, he: 'ירך: פשיטה ↔ כפיפה' },
  hipAbd: { min: -15, max: 45, he: 'ירך: קירוב ↔ הרחקה' },
  hipRot: { min: -35, max: 45, he: 'ירך: סיבוב פנימי ↔ חיצוני' },
  kneeFlex: { min: 0, max: 135, he: 'ברך: פשיטה ↔ כפיפה' },
  ankleDorsi: { min: -45, max: 20, he: 'קרסול: פלנטרית ↔ גבית' },
  shoulderFlex: { min: -45, max: 170, he: 'כתף: פשיטה ↔ כפיפה' },
  shoulderAbd: { min: -10, max: 170, he: 'כתף: קירוב ↔ הרחקה' },
  shoulderRot: { min: -70, max: 80, he: 'כתף: סיבוב פנימי ↔ חיצוני' },
  elbowFlex: { min: 0, max: 145, he: 'מרפק: פשיטה ↔ כפיפה' },
  wristFlex: { min: -60, max: 70, he: 'שורש כף היד: פשיטה ↔ כפיפה' },
}

export interface Motion {
  he: string
  la: string
  /** Start of the concentric phase (muscle long) */
  from: Partial<JointPose>
  /** End of the concentric phase (muscle short) */
  to: Partial<JointPose>
}

export const MOTIONS: Record<MotionId, Motion> = {
  knee_extension: { he: 'פשיטת ברך', la: 'Knee extension', from: { kneeFlex: 95 }, to: { kneeFlex: 0 } },
  knee_flexion: { he: 'כפיפת ברך', la: 'Knee flexion', from: { kneeFlex: 0 }, to: { kneeFlex: 110 } },
  hip_flexion: { he: 'כפיפת ירך', la: 'Hip flexion', from: { hipFlex: -10 }, to: { hipFlex: 75 } },
  hip_extension: { he: 'פשיטת ירך', la: 'Hip extension', from: { hipFlex: 75 }, to: { hipFlex: -15 } },
  hip_abduction: { he: 'הרחקת ירך', la: 'Hip abduction', from: { hipAbd: -5 }, to: { hipAbd: 40 } },
  hip_adduction: { he: 'קירוב ירך', la: 'Hip adduction', from: { hipAbd: 35 }, to: { hipAbd: -8 } },
  hip_lateral_rotation: { he: 'סיבוב חיצוני של הירך', la: 'Hip lateral rotation', from: { hipRot: -30 }, to: { hipRot: 40 } },
  hip_medial_rotation: { he: 'סיבוב פנימי של הירך', la: 'Hip medial rotation', from: { hipRot: 35 }, to: { hipRot: -30 } },
  ankle_plantarflexion: { he: 'כפיפה פלנטרית', la: 'Plantarflexion', from: { ankleDorsi: 18 }, to: { ankleDorsi: -40 } },
  ankle_dorsiflexion: { he: 'כפיפה גבית', la: 'Dorsiflexion', from: { ankleDorsi: -40 }, to: { ankleDorsi: 18 } },
  shoulder_flexion: { he: 'כפיפת כתף', la: 'Shoulder flexion', from: { shoulderFlex: -20 }, to: { shoulderFlex: 150 } },
  shoulder_extension: { he: 'פשיטת כתף', la: 'Shoulder extension', from: { shoulderFlex: 120 }, to: { shoulderFlex: -35 } },
  shoulder_abduction: { he: 'הרחקת כתף', la: 'Shoulder abduction', from: { shoulderAbd: 0 }, to: { shoulderAbd: 150 } },
  shoulder_adduction: { he: 'קירוב כתף', la: 'Shoulder adduction', from: { shoulderAbd: 130 }, to: { shoulderAbd: 0 } },
  shoulder_lateral_rotation: {
    he: 'סיבוב חיצוני של הכתף',
    la: 'Shoulder lateral rotation',
    from: { elbowFlex: 90, shoulderRot: -50 },
    to: { elbowFlex: 90, shoulderRot: 60 },
  },
  shoulder_medial_rotation: {
    he: 'סיבוב פנימי של הכתף',
    la: 'Shoulder medial rotation',
    from: { elbowFlex: 90, shoulderRot: 60 },
    to: { elbowFlex: 90, shoulderRot: -50 },
  },
  elbow_flexion: { he: 'כפיפת מרפק', la: 'Elbow flexion', from: { elbowFlex: 5 }, to: { elbowFlex: 135 } },
  elbow_extension: { he: 'פשיטת מרפק', la: 'Elbow extension', from: { elbowFlex: 135 }, to: { elbowFlex: 5 } },
}

/** Demo cycle timing in seconds: concentric → hold → eccentric → rest */
export const DEMO_TIMING = { concentric: 1.4, hold: 0.5, eccentric: 1.8, rest: 0.5 }
