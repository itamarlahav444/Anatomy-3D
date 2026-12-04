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
  // forearm, hand, leg & foot abbreviations
  flexor_carpi_radialis: ['FCR'],
  flexor_carpi_ulnaris: ['FCU'],
  palmaris_longus: ['PL', 'palmaris'],
  flexor_digitorum_superficialis: ['FDS'],
  flexor_digitorum_profundus: ['FDP'],
  flexor_pollicis_longus: ['FPL'],
  extensor_carpi_radialis_longus: ['ECRL'],
  extensor_carpi_radialis_brevis: ['ECRB', 'tennis elbow', 'מרפק טניס'],
  extensor_carpi_ulnaris: ['ECU'],
  extensor_digitorum: ['ED', 'EDC', 'extensor digitorum communis'],
  extensor_digiti_minimi: ['EDM'],
  extensor_indicis: ['EI', 'EIP'],
  abductor_pollicis_longus: ['APL'],
  extensor_pollicis_brevis: ['EPB'],
  extensor_pollicis_longus: ['EPL'],
  abductor_pollicis_brevis: ['APB', 'thenar', 'תנר'],
  flexor_pollicis_brevis: ['FPB', 'thenar', 'תנר'],
  opponens_pollicis: ['OP', 'thenar', 'תנר'],
  adductor_pollicis: ['AP'],
  abductor_digiti_minimi_of_hand: ['ADM', 'hypothenar', 'היפותנר'],
  flexor_digiti_minimi_of_hand: ['FDM', 'hypothenar', 'היפותנר'],
  opponens_digiti_minimi_of_hand: ['ODM', 'hypothenar', 'היפותנר'],
  lumbrical_muscles_of_hand: ['lumbricals', 'לומבריקלים'],
  dorsal_interossei_muscles_of_hand: ['DI', 'interossei', 'DAB'],
  palmar_interossei_muscles: ['PI', 'interossei', 'PAD'],
  extensor_digitorum_longus: ['EDL'],
  extensor_hallucis_longus: ['EHL'],
  flexor_digitorum_longus: ['FDL'],
  flexor_hallucis_longus: ['FHL'],
  flexor_hallucis_brevis: ['FHB'],
  fibularis_brevis: ['peroneus brevis', 'PB', 'פרונאוס'],
  fibularis_tertius: ['peroneus tertius', 'פרונאוס'],
  obturator_internus: ['deep six', 'deep rotators', 'מסובבים עמוקים'],
  obturator_externus: ['deep six', 'deep rotators', 'מסובבים עמוקים'],
  superior_gemellus: ['gemelli', 'deep six', 'deep rotators'],
  inferior_gemellus: ['gemelli', 'deep six', 'deep rotators'],
  quadratus_femoris: ['QF', 'deep six', 'deep rotators'],
  longus_colli: ['deep neck flexors', 'DNF', 'כופפי צוואר עמוקים'],
  longus_capitis: ['deep neck flexors', 'DNF', 'כופפי צוואר עמוקים'],
  rectus_posterior_major_capitis: ['suboccipitals', 'RCPM', 'תת-עורפיים'],
  rectus_posterior_minor_capitis: ['suboccipitals', 'RCPm', 'תת-עורפיים'],
  obliquus_superior_capitis: ['suboccipitals', 'תת-עורפיים'],
  obliquus_inferior_capitis: ['suboccipitals', 'תת-עורפיים'],
  external_intercostal_muscles: ['intercostals', 'בין-צלעיים'],
  internal_intercostal_muscles: ['intercostals', 'בין-צלעיים'],
  temporalis: ['TMJ', 'לסת'],
  masseter: ['TMJ', 'לסת'],
  medial_pterygoid: ['TMJ', 'pterygoid'],
  lateral_pterygoid: ['TMJ', 'pterygoid'],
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
