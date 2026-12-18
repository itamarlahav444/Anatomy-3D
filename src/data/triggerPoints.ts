/**
 * Myofascial trigger points ("נקודות לחץ", user 2026-12-18): where the common trigger points of a muscle sit,
 * and where they refer pain. Classic patterns after Travell & Simons, Myofascial Pain and Dysfunction.
 * Region groups drive the lessons in stage 8.
 */
export interface TriggerPoint {
  /** Where the trigger point is felt in the muscle. */
  where: string
  /** Where it refers pain (the area the patient points to). */
  refers: string
  /** Short memory hook or clinical note. */
  note?: string
}

export const TRIGGER_POINTS: Record<string, TriggerPoint> = {
  // neck & shoulder
  trapezius: {
    where: 'בחלק העליון, באמצע הקצה העליון של השריר בין הצוואר לכתף',
    refers: 'לצד ולאחור של הצוואר, מאחורי האוזן ועד הרקה',
    note: 'מקור נפוץ מאוד לכאב ראש מתחי בצורת סימן שאלה',
  },
  levator_scapulae: {
    where: 'בזווית בין הצוואר לכתף, ומעל הזווית העליונה של השכמה',
    refers: 'לזווית הצוואר-כתף ולאורך הגבול הפנימי של השכמה',
    note: 'גורם ל"צוואר תפוס": קשה לסובב את הראש',
  },
  sternocleidomastoid: {
    where: 'לאורך שני הראשים של השריר, בצד הצוואר',
    refers: 'לראש: מצח, סביב העין, האוזן, הלחי וקודקוד הראש',
    note: 'יכול לגרום גם לסחרחורת. לא כואב בצוואר עצמו',
  },
  splenius: { where: 'בחלק העליון, מתחת לבסיס הגולגולת', refers: 'לקודקוד הראש' },
  scalenes: {
    where: 'בצד הצוואר, מעל עצם הבריח',
    refers: 'לחזה, לזרוע, לגבול הפנימי של השכמה ולאורך האמה עד האגודל והאצבע המורה',
    note: 'מחקה כאב של שורש עצב צווארי',
  },
  supraspinatus: {
    where: 'בגומה שמעל שדרת השכמה',
    refers: 'כאב עמוק באזור הדלתואיד, לפעמים עד האפיקונדיל הלטרלי',
  },
  infraspinatus: {
    where: 'מתחת לשדרת השכמה, בגומה התחתונה',
    refers: 'עמוק בחזית הכתף ולאורך הצד הקדמי-לטרלי של הזרוע',
    note: 'המטופל מצביע על קדמת הכתף, אבל המקור מאחור',
  },
  teres_minor: { where: 'בגבול הלטרלי של השכמה', refers: 'לאחור הדלתואיד' },
  latissimus_dorsi: {
    where: 'בקפל האחורי של בית השחי',
    refers: 'לזווית התחתונה של השכמה ולאורך הצד האולנרי של הזרוע',
  },
  rhomboids: { where: 'בין השכמה לעמוד השדרה', refers: 'לאורך הגבול הפנימי של השכמה' },
  pectoralis_major: {
    where: 'בקפל הקדמי של בית השחי ובחלק הסטרנלי',
    refers: 'לחזה, לכתף מלפנים ולאורך הצד האולנרי של היד',
    note: 'בצד שמאל יכול לחקות כאב לב. כאב חזה חדש תמיד נבדק קודם אצל רופא',
  },
  // arm & jaw
  extensor_carpi_radialis_longus: {
    where: 'באמה, מעט מתחת לאפיקונדיל הלטרלי',
    refers: 'לאפיקונדיל הלטרלי ולגב כף היד',
    note: 'חלק מתמונת "מרפק טניס"',
  },
  extensor_digitorum: { where: 'בגב האמה, באמצע השליש העליון', refers: 'לגב האמה ולגב האצבעות' },
  biceps_brachii: { where: 'בגוף השריר, בשליש התחתון', refers: 'לקדמת הכתף ולפנים המרפק' },
  triceps_brachii: { where: 'בראש הארוך ובראש הלטרלי', refers: 'לאחור הכתף והזרוע, ולאפיקונדיל הלטרלי' },
  masseter: {
    where: 'בלחי, מעל זווית הלסת',
    refers: 'לשיניים האחוריות, ללסת ולאוזן',
    note: 'קשור לחריקת שיניים ולכאבי מפרק הלסת',
  },
  temporalis: { where: 'ברקה, מעל האוזן', refers: 'לרקה ולשיניים העליונות', note: 'כאב ראש בצד הראש' },
  // back & hip
  quadratus_lumborum: {
    where: 'בין הצלע ה-12 לרכס הכסל, לצד חוליות המותן',
    refers: 'למפרק ה-SI, לישבן, לרכס הכסל ולאזור הטרוכנטר הגדול',
    note: 'מקור שכיח לכאב גב תחתון',
  },
  erector_spinae: {
    where: 'לאורך השרירים שלצד עמוד השדרה, במותן ובחזה התחתון',
    refers: 'למטה, לישבן ולאזור העצה',
  },
  multifidus: { where: 'צמוד לזיזים השדרתיים', refers: 'סביב הזיזים השדרתיים ולעצה' },
  iliopsoas: {
    where: 'מתחת למפשעה, ולעומק בבטן לצד הטבור',
    refers: 'לאורך עמוד השדרה המותני, אנכית, ולקדמת הירך',
    note: 'כאב גב שמחמיר בעמידה זקופה',
  },
  gluteus_maximus: { where: 'בתחתית השריר, ליד גבשושית השת', refers: 'לישבן ולעצה' },
  gluteus_medius: {
    where: 'ממש מתחת לרכס הכסל',
    refers: 'לרכס הכסל האחורי, לעצה ולישבן',
    note: 'מתבלבל עם כאב גב תחתון',
  },
  gluteus_minimus: {
    where: 'עמוק, מתחת לגלוטאוס מדיוס',
    refers: 'לאורך הצד או אחורי הירך והשוק, עד הקרסול',
    note: '"סיאטיקה מדומה": כאב שיורד ברגל בלי פגיעה בעצב',
  },
  piriformis: {
    where: 'באמצע הקו מהעצה לטרוכנטר הגדול',
    refers: 'לישבן, לאחורי הירך ולאזור מפרק הירך',
    note: 'העצב הסיאטי עובר צמוד אליו ויכול להילחץ (Piriformis syndrome)',
  },
  tensor_fasciae_latae: { where: 'מתחת ומאחורי ה-ASIS', refers: 'לצד הקדמי-לטרלי של הירך, עד הברך' },
  // leg
  rectus_femoris: {
    where: 'בחלק העליון של השריר, מתחת ל-AIIS',
    refers: 'לברך, סביב הפיקה ומעליה',
    note: 'כאב ברך שמקורו בירך',
  },
  vastus_medialis: { where: 'בחלק התחתון, מעל הברך מבפנים', refers: 'לצד הפנימי-קדמי של הברך' },
  vastus_lateralis: { where: 'לאורך הצד החיצוני של הירך', refers: 'לצד החיצוני של הירך ולצד החיצוני של הברך' },
  biceps_femoris: { where: 'בשליש התחתון של הירך מאחור', refers: 'לחלק האחורי של הברך' },
  adductor_longus: { where: 'בחלק העליון, ליד המפשעה', refers: 'למפשעה ולצד הפנימי של הברך' },
  gastrocnemius: {
    where: 'בראש המדיאלי, מעט מעל אמצע השוק',
    refers: 'לקשת כף הרגל, לאחור השוק ולאחור הברך',
    note: 'קשור להתכווצויות לילה בשוק',
  },
  soleus: {
    where: 'נמוך, מעל גיד אכילס',
    refers: 'לעקב, מאחור ומלמטה',
    note: 'מתבלבל עם כאב בפאסיה הפלנטרית',
  },
  tibialis_anterior: { where: 'בשליש העליון של קדמת השוק', refers: 'לקדמת הקרסול ולבוהן' },
  fibularis_longus: { where: 'בחלק העליון של צד השוק', refers: 'לקרסולית החיצונית ומסביבה' },
}

export const triggerPointOf = (id: string): TriggerPoint | undefined => TRIGGER_POINTS[id]

export const TP_REGIONS: { id: string; la: string; he: string; muscles: string[] }[] = [
  {
    id: 'tp-neck-shoulder',
    la: 'Collum et humerus',
    he: 'נקודות לחץ בצוואר ובכתף',
    muscles: [
      'trapezius',
      'levator_scapulae',
      'sternocleidomastoid',
      'splenius',
      'scalenes',
      'supraspinatus',
      'infraspinatus',
      'teres_minor',
      'rhomboids',
      'latissimus_dorsi',
      'pectoralis_major',
    ],
  },
  {
    id: 'tp-arm-jaw',
    la: 'Brachium et mandibula',
    he: 'נקודות לחץ בזרוע, באמה ובלסת',
    muscles: [
      'biceps_brachii',
      'triceps_brachii',
      'extensor_carpi_radialis_longus',
      'extensor_digitorum',
      'masseter',
      'temporalis',
    ],
  },
  {
    id: 'tp-back-hip',
    la: 'Dorsum et coxa',
    he: 'נקודות לחץ בגב התחתון, באגן ובירך',
    muscles: [
      'quadratus_lumborum',
      'erector_spinae',
      'multifidus',
      'iliopsoas',
      'gluteus_maximus',
      'gluteus_medius',
      'gluteus_minimus',
      'piriformis',
      'tensor_fasciae_latae',
    ],
  },
  {
    id: 'tp-leg',
    la: 'Femur et crus',
    he: 'נקודות לחץ בירך ובשוק',
    muscles: [
      'rectus_femoris',
      'vastus_medialis',
      'vastus_lateralis',
      'biceps_femoris',
      'adductor_longus',
      'gastrocnemius',
      'soleus',
      'tibialis_anterior',
      'fibularis_longus',
    ],
  },
]
