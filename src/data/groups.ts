import type { GroupId, Term } from './types'

export const GROUPS: Record<GroupId, Term> = {
  shoulder: { he: 'חגורת הכתף', la: 'Shoulder girdle & rotator cuff' },
  arm_anterior: { he: 'מדור הזרוע הקדמי', la: 'Anterior compartment of arm' },
  arm_posterior: { he: 'מדור הזרוע האחורי', la: 'Posterior compartment of arm' },
  forearm: { he: 'האמה: כופפים', la: 'Anterior compartment of forearm' },
  forearm_posterior: { he: 'האמה: פושטים', la: 'Posterior compartment of forearm' },
  hand: { he: 'שרירי כף היד', la: 'Intrinsic muscles of hand' },
  foot: { he: 'שרירי כף הרגל', la: 'Intrinsic muscles of foot' },
  head: { he: 'לעיסה והבעת פנים', la: 'Mastication & facial expression' },
  chest: { he: 'בית החזה', la: 'Pectoral region' },
  abdomen: { he: 'דופן הבטן והסרעפת', la: 'Abdominal wall & diaphragm' },
  back_superficial: { he: 'שרירי הגב השטחיים', la: 'Superficial (extrinsic) back' },
  back_deep: { he: 'שרירי הגב העמוקים', la: 'Deep (intrinsic) back' },
  neck: { he: 'הצוואר', la: 'Neck' },
  anterior_thigh: { he: 'מדור הירך הקדמי', la: 'Anterior compartment of thigh' },
  medial_thigh: { he: 'מדור הירך המדיאלי (מקרבים)', la: 'Medial compartment of thigh' },
  posterior_thigh: { he: 'מדור הירך האחורי', la: 'Posterior compartment of thigh' },
  gluteal: { he: 'אזור העכוז', la: 'Gluteal region' },
  posterior_leg: { he: 'מדור השוק האחורי', la: 'Posterior compartment of leg' },
  anterior_leg: { he: 'מדור השוק הקדמי', la: 'Anterior compartment of leg' },
  lateral_leg: { he: 'מדור השוק הצידי', la: 'Lateral compartment of leg' },
}
