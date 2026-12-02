import type { Profile, TubeStyle } from './tube'

/**
 * Procedural muscle paths for the lower limb.
 *
 * Every point is attached to a segment of the rig, so muscles stretch and shorten
 * when the joints move. Coordinates are in metres, in the local frame of that segment,
 * for a LEFT limb (+x = lateral, +y = up, +z = anterior). The right limb is mirrored.
 *
 *  pelvis: origin midway between the hip joints
 *  thigh:  origin at the hip joint centre (femoral head)
 *  leg:    origin at the knee joint centre
 *  foot:   origin at the ankle joint centre
 */
export type Segment = 'pelvis' | 'thigh' | 'leg' | 'foot'
export type Anchor = [Segment, number, number, number]

export interface MusclePart {
  path: Anchor[]
  style: TubeStyle
  /** Direction (in the frame of `flatOn`) along which the belly is widest. Default lateral. */
  flat?: [number, number, number]
  flatOn?: Segment
}

const THIN_ENDS: Profile = [
  [0, 0.3],
  [0.15, 0.75],
  [0.5, 1],
  [0.85, 0.75],
  [1, 0.3],
]
const LONG_DISTAL_TENDON: Profile = [
  [0, 0.35],
  [0.1, 0.8],
  [0.35, 1],
  [0.6, 0.55],
  [0.7, 0.22],
  [1, 0.2],
]
const DISTAL_BELLY: Profile = [
  [0, 0.25],
  [0.3, 0.6],
  [0.7, 1.1],
  [0.88, 0.8],
  [1, 0.25],
]
const FAN: Profile = [
  [0, 0.75],
  [0.35, 1],
  [0.75, 0.75],
  [1, 0.3],
]

export const MUSCLE_SHAPES: Record<string, MusclePart[]> = {
  rectus_femoris: [
    {
      path: [
        ['pelvis', 0.1, 0.045, 0.05],
        ['thigh', 0.025, -0.06, 0.06],
        ['thigh', 0.015, -0.2, 0.075],
        ['thigh', 0.005, -0.36, 0.065],
        ['leg', 0, 0.06, 0.05],
      ],
      style: { radius: 0.021, width: 1.25, depth: 0.85, tendon: [0.08, 0.86] },
    },
  ],
  vastus_lateralis: [
    {
      path: [
        ['thigh', 0.072, -0.035, 0.0],
        ['thigh', 0.082, -0.13, 0.018],
        ['thigh', 0.07, -0.26, 0.03],
        ['thigh', 0.045, -0.38, 0.042],
        ['leg', 0.018, 0.055, 0.045],
      ],
      style: { radius: 0.03, width: 1.0, depth: 0.9, tendon: [0.04, 0.88] },
      flat: [0, 0, 1],
    },
  ],
  vastus_medialis: [
    {
      path: [
        ['thigh', 0.015, -0.1, -0.005],
        ['thigh', -0.012, -0.22, 0.022],
        ['thigh', -0.036, -0.34, 0.035],
        ['thigh', -0.032, -0.405, 0.042],
        ['leg', -0.018, 0.05, 0.045],
      ],
      style: { radius: 0.026, width: 1.0, depth: 0.95, profile: DISTAL_BELLY, tendon: [0.03, 0.93] },
      flat: [0, 0, 1],
    },
  ],
  vastus_intermedius: [
    {
      path: [
        ['thigh', 0.05, -0.08, 0.018],
        ['thigh', 0.035, -0.2, 0.035],
        ['thigh', 0.017, -0.33, 0.036],
        ['leg', 0, 0.065, 0.036],
      ],
      style: { radius: 0.025, width: 1.3, depth: 0.75, tendon: [0.03, 0.88] },
    },
  ],
  sartorius: [
    {
      path: [
        ['pelvis', 0.125, 0.09, 0.06],
        ['thigh', 0.03, -0.08, 0.08],
        ['thigh', -0.02, -0.21, 0.068],
        ['thigh', -0.05, -0.34, 0.015],
        ['leg', -0.048, -0.01, -0.018],
        ['leg', -0.026, -0.075, 0.022],
      ],
      style: { radius: 0.011, width: 1.5, depth: 0.6, profile: THIN_ENDS, tendon: [0.03, 0.85] },
      flat: [1, 0, 0],
    },
  ],
  iliopsoas: [
    {
      // psoas major
      path: [
        ['pelvis', 0.028, 0.33, -0.035],
        ['pelvis', 0.045, 0.18, -0.01],
        ['pelvis', 0.07, 0.03, 0.04],
        ['thigh', 0.0, -0.045, 0.02],
        ['thigh', 0.012, -0.075, -0.012],
      ],
      style: { radius: 0.019, tendon: [0.02, 0.9] },
    },
    {
      // iliacus
      path: [
        ['pelvis', 0.11, 0.13, -0.01],
        ['pelvis', 0.09, 0.06, 0.03],
        ['pelvis', 0.075, 0.015, 0.045],
        ['thigh', 0.012, -0.075, -0.012],
      ],
      style: { radius: 0.022, width: 1.4, depth: 0.6, profile: FAN, tendon: [0, 0.9] },
      flat: [0, 0, 1],
      flatOn: 'pelvis',
    },
  ],
  gracilis: [
    {
      path: [
        ['pelvis', 0.03, -0.06, 0.04],
        ['thigh', -0.075, -0.18, 0.0],
        ['thigh', -0.06, -0.36, -0.02],
        ['leg', -0.048, -0.02, -0.016],
        ['leg', -0.026, -0.078, 0.022],
      ],
      style: { radius: 0.012, width: 1.3, depth: 0.7, profile: LONG_DISTAL_TENDON, tendon: [0.04, 0.72] },
      flat: [0, 0, 1],
    },
  ],
  adductor_longus: [
    {
      path: [
        ['pelvis', 0.028, -0.03, 0.058],
        ['thigh', -0.045, -0.1, 0.035],
        ['thigh', -0.02, -0.18, 0.01],
        ['thigh', 0.012, -0.24, -0.012],
      ],
      style: { radius: 0.022, width: 1.4, depth: 0.6, profile: FAN, tendon: [0.06, 0.97] },
      flat: [0, 0, 1],
    },
  ],
  adductor_magnus: [
    {
      path: [
        ['pelvis', 0.045, -0.075, 0.0],
        ['thigh', -0.04, -0.14, -0.015],
        ['thigh', 0.01, -0.26, -0.02],
      ],
      style: { radius: 0.03, width: 1.4, depth: 0.6, profile: FAN, tendon: [0.03, 0.97] },
      flat: [0, 0, 1],
    },
    {
      path: [
        ['pelvis', 0.055, -0.075, -0.025],
        ['thigh', -0.045, -0.2, -0.03],
        ['thigh', -0.04, -0.34, -0.015],
        ['thigh', -0.035, -0.4, -0.006],
      ],
      style: { radius: 0.022, tendon: [0.04, 0.85] },
    },
  ],
  biceps_femoris: [
    {
      // long head
      path: [
        ['pelvis', 0.058, -0.075, -0.035],
        ['thigh', -0.005, -0.15, -0.065],
        ['thigh', 0.03, -0.3, -0.06],
        ['thigh', 0.045, -0.41, -0.035],
        ['leg', 0.042, -0.03, -0.018],
      ],
      style: { radius: 0.021, width: 1.1, depth: 0.85, tendon: [0.06, 0.84] },
    },
    {
      // short head
      path: [
        ['thigh', 0.03, -0.2, -0.03],
        ['thigh', 0.045, -0.33, -0.045],
        ['leg', 0.042, -0.03, -0.018],
      ],
      style: { radius: 0.016, tendon: [0.02, 0.85] },
    },
  ],
  semitendinosus: [
    {
      path: [
        ['pelvis', 0.052, -0.078, -0.035],
        ['thigh', -0.03, -0.15, -0.07],
        ['thigh', -0.04, -0.33, -0.055],
        ['leg', -0.042, -0.03, -0.025],
        ['leg', -0.026, -0.08, 0.02],
      ],
      style: { radius: 0.019, profile: LONG_DISTAL_TENDON, tendon: [0.04, 0.6] },
    },
  ],
  semimembranosus: [
    {
      path: [
        ['pelvis', 0.06, -0.07, -0.028],
        ['thigh', -0.018, -0.17, -0.045],
        ['thigh', -0.032, -0.35, -0.045],
        ['leg', -0.03, -0.025, -0.028],
      ],
      style: { radius: 0.022, width: 1.2, depth: 0.75, profile: DISTAL_BELLY, tendon: [0.22, 0.94] },
    },
  ],
  gluteus_maximus: [
    {
      path: [
        ['pelvis', 0.065, 0.14, -0.085],
        ['pelvis', 0.1, 0.07, -0.085],
        ['thigh', 0.075, -0.04, -0.045],
        ['thigh', 0.088, -0.11, -0.01],
      ],
      style: { radius: 0.03, width: 1.6, depth: 0.55, profile: FAN, tendon: [0, 0.9] },
      flat: [0, 1, 0],
      flatOn: 'pelvis',
    },
    {
      path: [
        ['pelvis', 0.022, 0.03, -0.11],
        ['pelvis', 0.065, -0.01, -0.1],
        ['thigh', 0.045, -0.08, -0.06],
        ['thigh', 0.055, -0.12, -0.03],
      ],
      style: { radius: 0.032, width: 1.6, depth: 0.55, profile: FAN, tendon: [0, 0.94] },
      flat: [0, 1, 0],
      flatOn: 'pelvis',
    },
  ],
  gluteus_medius: [
    {
      path: [
        ['pelvis', 0.125, 0.15, 0.02],
        ['pelvis', 0.14, 0.07, 0.0],
        ['thigh', 0.075, -0.02, 0.0],
      ],
      style: { radius: 0.024, width: 1.5, depth: 0.6, profile: FAN, tendon: [0, 0.92] },
      flat: [0, 0, 1],
      flatOn: 'pelvis',
    },
    {
      path: [
        ['pelvis', 0.095, 0.15, -0.06],
        ['pelvis', 0.12, 0.07, -0.05],
        ['thigh', 0.07, -0.02, -0.012],
      ],
      style: { radius: 0.024, width: 1.5, depth: 0.6, profile: FAN, tendon: [0, 0.92] },
      flat: [0, 0, 1],
      flatOn: 'pelvis',
    },
  ],
  tensor_fasciae_latae: [
    {
      path: [
        ['pelvis', 0.13, 0.085, 0.045],
        ['thigh', 0.088, -0.05, 0.03],
        ['thigh', 0.092, -0.2, 0.012],
        ['thigh', 0.07, -0.38, 0.005],
        ['leg', 0.035, -0.035, 0.025],
      ],
      style: {
        radius: 0.016,
        width: 1.4,
        depth: 0.6,
        profile: [
          [0, 0.6],
          [0.12, 1],
          [0.22, 0.5],
          [1, 0.3],
        ],
        tendon: [0, 0.22],
      },
      flat: [0, 0, 1],
    },
  ],
  piriformis: [
    {
      path: [
        ['pelvis', 0.022, 0.05, -0.075],
        ['pelvis', 0.06, 0.025, -0.075],
        ['thigh', 0.065, 0.002, -0.025],
      ],
      style: { radius: 0.014, width: 1.4, depth: 0.7, profile: FAN, tendon: [0, 0.88] },
      flat: [0, 1, 0],
      flatOn: 'pelvis',
    },
  ],
  gastrocnemius: [
    {
      path: [
        ['thigh', -0.032, -0.405, -0.028],
        ['leg', -0.028, -0.1, -0.058],
        ['leg', -0.012, -0.22, -0.052],
        ['leg', -0.002, -0.34, -0.035],
        ['foot', 0, -0.035, -0.058],
      ],
      style: { radius: 0.024, width: 1.0, depth: 0.85, profile: LONG_DISTAL_TENDON, tendon: [0.03, 0.55] },
    },
    {
      path: [
        ['thigh', 0.03, -0.41, -0.022],
        ['leg', 0.027, -0.1, -0.052],
        ['leg', 0.01, -0.22, -0.05],
        ['leg', 0.002, -0.34, -0.035],
        ['foot', 0, -0.035, -0.058],
      ],
      style: { radius: 0.02, width: 1.0, depth: 0.85, profile: LONG_DISTAL_TENDON, tendon: [0.03, 0.52] },
    },
  ],
  soleus: [
    {
      path: [
        ['leg', 0.01, -0.05, -0.03],
        ['leg', 0.0, -0.17, -0.045],
        ['leg', 0.0, -0.3, -0.04],
        ['leg', 0.0, -0.38, -0.03],
        ['foot', 0, -0.035, -0.055],
      ],
      style: {
        radius: 0.028,
        width: 1.35,
        depth: 0.6,
        profile: [
          [0, 0.4],
          [0.2, 0.9],
          [0.5, 1],
          [0.75, 0.4],
          [1, 0.25],
        ],
        tendon: [0, 0.74],
      },
    },
  ],
  tibialis_anterior: [
    {
      path: [
        ['leg', 0.022, -0.045, 0.022],
        ['leg', 0.022, -0.18, 0.03],
        ['leg', 0.008, -0.33, 0.032],
        ['leg', -0.012, -0.415, 0.035],
        ['foot', -0.022, -0.035, 0.05],
        ['foot', -0.026, -0.055, 0.085],
      ],
      style: { radius: 0.016, width: 0.9, depth: 1.0, profile: LONG_DISTAL_TENDON, tendon: [0.03, 0.55] },
    },
  ],
}
