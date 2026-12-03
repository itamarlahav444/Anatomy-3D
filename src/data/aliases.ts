import type { Muscle } from './types'

/** Abbreviations and gym/clinic nicknames, so search finds e.g. "QL", "VMO", "TVA", "lats". */
export const ALIASES: Record<string, string[]> = {
  rectus_femoris: ['RF', 'quads', 'quadriceps', 'ארבע ראשי'],
  vastus_lateralis: ['VL', 'quads', 'quadriceps', 'ארבע ראשי'],
  vastus_medialis: ['VMO', 'VM', 'teardrop', 'quads', 'quadriceps', 'ארבע ראשי'],
  vastus_intermedius: ['VI', 'quads', 'quadriceps', 'ארבע ראשי'],
  sartorius: ['tailor'],
  iliopsoas: ['psoas', 'iliacus', 'hip flexor', 'פסואס'],
  gracilis: ['adductors', 'groin', 'מקרבים'],
  adductor_longus: ['adductors', 'groin', 'מקרבים'],
  adductor_magnus: ['adductors', 'groin', 'מקרבים'],
  biceps_femoris: ['BF', 'hamstrings', 'hams', 'המסטרינג'],
  semitendinosus: ['ST', 'hamstrings', 'hams', 'המסטרינג'],
  semimembranosus: ['SM', 'hamstrings', 'hams', 'המסטרינג'],
  gluteus_maximus: ['glute max', 'glutes', 'גלוטאוס', 'ישבן'],
  gluteus_medius: ['glute med', 'glutes', 'גלוטאוס'],
  gluteus_minimus: ['glute min', 'glutes', 'גלוטאוס'],
  tensor_fasciae_latae: ['TFL', 'ITB', 'IT band', 'iliotibial'],
  piriformis: ['פיריפורמיס'],
  gastrocnemius: ['gastroc', 'gastrocs', 'calf', 'calves', 'triceps surae', 'תאומים'],
  soleus: ['calf', 'calves', 'triceps surae', 'סולאוס'],
  tibialis_anterior: ['TA', 'tib ant', 'shin'],
  tibialis_posterior: ['TP', 'tib post'],
  fibularis_longus: ['peroneus longus', 'peroneal', 'peroneus', 'PL', 'פרונאוס'],
  popliteus: [],
  deltoid: ['delts', 'delt', 'shoulders', 'דלתא'],
  supraspinatus: ['supra', 'rotator cuff', 'SITS', 'שרוול מסובב'],
  infraspinatus: ['infra', 'rotator cuff', 'SITS', 'שרוול מסובב'],
  teres_minor: ['rotator cuff', 'SITS', 'שרוול מסובב'],
  subscapularis: ['subscap', 'rotator cuff', 'SITS', 'שרוול מסובב'],
  teres_major: [],
  biceps_brachii: ['biceps', 'bis', 'ביספס', 'יד קדמית'],
  brachialis: [],
  coracobrachialis: [],
  triceps_brachii: ['triceps', 'tris', 'טרייספס', 'יד אחורית'],
  brachioradialis: ['BR'],
  pronator_teres: ['PT'],
  pectoralis_major: ['pec major', 'pecs', 'pec', 'chest', 'חזה'],
  pectoralis_minor: ['pec minor', 'pec'],
  serratus_anterior: ['serratus', "boxer's muscle"],
  trapezius: ['traps', 'trap', 'upper trap', 'טרפז'],
  latissimus_dorsi: ['lats', 'lat', 'רחב גבי'],
  rhomboids: ['rhomboid', 'רומבואיד'],
  levator_scapulae: ['levator'],
  erector_spinae: ['ES', 'spinal erectors', 'iliocostalis', 'longissimus', 'spinalis', 'זוקפי גו'],
  multifidus: ['מולטיפידוס'],
  quadratus_lumborum: ['QL'],
  rectus_abdominis: ['RA', 'abs', 'six pack', 'sixpack', 'סיקס פק', 'בטן'],
  external_oblique: ['EO', 'obliques', 'אלכסוני'],
  internal_oblique: ['IO', 'obliques', 'אלכסוני'],
  transversus_abdominis: ['TVA', 'TrA', 'core', 'ליבה'],
  diaphragm: ['סרעפת'],
  sternocleidomastoid: ['SCM'],
  scalenes: ['scalene', 'scalenus'],
  splenius: [],
}

export const compact = (s: string) =>
  s
    .toLowerCase()
    .replace(/^musculus\s+|^musculi\s+/, '')
    .replace(/[\s\-–·'’()]/g, '')

/** Search by Latin, English or Hebrew name (ignoring spaces/hyphens), or by an abbreviation/nickname. */
export function matchesMuscle(m: Muscle, rawQuery: string) {
  const q = compact(rawQuery)
  if (!q) return true
  const names = [m.la, m.en, m.he]
  // very short queries are usually abbreviations: match word starts only, so "TA" doesn't hit "Sartorius"
  if (q.length <= 3) {
    if (names.some((n) => n.split(/[\s\-–(]+/).some((w) => compact(w).startsWith(q)))) return true
  } else if (names.some((n) => compact(n).includes(q))) return true
  return (ALIASES[m.id] ?? []).some((a) => {
    const c = compact(a)
    return c.startsWith(q) || (q.length >= 4 && c.includes(q))
  })
}
