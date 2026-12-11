export type Region = 'lower_limb' | 'upper_limb' | 'core' | 'back' | 'head_neck'

/** 1 = Foundations / gym instructor, 2 = Functional chains, 3 = Deep anatomy / physio prep */
export type Level = 1 | 2 | 3

/** 1 = superficial, 2 = intermediate, 3 = deep. Used by the layer-peeling slider. */
export type Depth = 1 | 2 | 3

/** A bilingual term: Hebrew explanation + international (Latin/English) terminology. */
export interface Term {
  he: string
  la: string
}

export interface Innervation {
  nerve: Term
  roots: string
  /** Which part of the muscle this applies to, when innervation is split. */
  note?: string
}

export type MotionId =
  | 'knee_extension'
  | 'knee_flexion'
  | 'hip_flexion'
  | 'hip_extension'
  | 'hip_abduction'
  | 'hip_adduction'
  | 'hip_lateral_rotation'
  | 'hip_medial_rotation'
  | 'ankle_plantarflexion'
  | 'ankle_dorsiflexion'
  | 'shoulder_flexion'
  | 'shoulder_extension'
  | 'shoulder_abduction'
  | 'shoulder_adduction'
  | 'shoulder_lateral_rotation'
  | 'shoulder_medial_rotation'
  | 'elbow_flexion'
  | 'elbow_extension'
  | 'wrist_flexion'
  | 'wrist_extension'
  | 'trunk_flexion'
  | 'trunk_extension'
  | 'trunk_lateral_flexion'
  | 'trunk_rotation'
  | 'pelvic_anterior_tilt'
  | 'pelvic_posterior_tilt'
  | 'pelvic_elevation'

export type GroupId =
  | 'shoulder'
  | 'arm_anterior'
  | 'arm_posterior'
  | 'forearm'
  | 'forearm_posterior'
  | 'hand'
  | 'foot'
  | 'head'
  | 'chest'
  | 'abdomen'
  | 'back_superficial'
  | 'back_deep'
  | 'neck'
  | 'lateral_leg'
  | 'anterior_thigh'
  | 'medial_thigh'
  | 'posterior_thigh'
  | 'gluteal'
  | 'posterior_leg'
  | 'anterior_leg'

export interface Muscle {
  id: string
  he: string
  la: string
  en: string
  region: Region
  group: GroupId
  /** Named functional family, e.g. "Quadriceps femoris". */
  family?: Term
  depth: Depth
  level: Level
  origin: Term[]
  insertion: Term[]
  innervation: Innervation[]
  actions: { primary: string[]; secondary: string[] }
  /** Muscle ids from the dataset, or free text for muscles not modelled yet. */
  synergists: string[]
  antagonists: string[]
  exercises: string[]
  clinical: string[]
  tip?: string
  /** Movements the 3D demo can play for this muscle (concentric direction). */
  motions: MotionId[]
  color: string
}

export interface Bone {
  id: string
  he: string
  la: string
  en: string
  landmarks: Term[]
}
