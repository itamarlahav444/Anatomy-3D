import type { Bone, Term } from './types'

const t = (he: string, la: string): Term => ({ he, la })

export const BONES: Bone[] = [
  {
    id: 'hip_bone',
    he: 'עצם האגן (כסל, שת וחיק)',
    la: 'Os coxae',
    en: 'Hip bone',
    landmarks: [
      t('קוץ הכסל הקדמי העליון', 'Anterior superior iliac spine (ASIS)'),
      t('קוץ הכסל הקדמי התחתון', 'Anterior inferior iliac spine (AIIS)'),
      t('רכס הכסל', 'Iliac crest'),
      t('גומת הכסל', 'Iliac fossa'),
      t('המכתשית', 'Acetabulum'),
      t('גבשושית השת', 'Ischial tuberosity'),
      t('פקעית החיק', 'Pubic tubercle'),
    ],
  },
  {
    id: 'sacrum',
    he: 'עצם העצה והזנב',
    la: 'Os sacrum et os coccygis',
    en: 'Sacrum & tailbone',
    landmarks: [t('הכף (פרומונטוריום)', 'Promontory'), t('נקבי העצה הקדמיים', 'Anterior sacral foramina')],
  },
  {
    id: 'lumbar',
    he: 'חוליות מותניות L1–L5',
    la: 'Vertebrae lumbales',
    en: 'Lumbar vertebrae (lower back)',
    landmarks: [t('זיז שדרתי', 'Spinous process'), t('זיז רוחבי', 'Transverse process'), t('גוף החוליה', 'Vertebral body')],
  },
  {
    id: 'femur',
    he: 'עצם הירך',
    la: 'Femur',
    en: 'Thigh bone',
    landmarks: [
      t('ראש עצם הירך וצווארה', 'Head & neck of femur'),
      t('הטרוכנטר הגדול', 'Greater trochanter'),
      t('הטרוכנטר הקטן', 'Lesser trochanter'),
      t('הקו המחוספס', 'Linea aspera'),
      t('פקעית המקרבים', 'Adductor tubercle'),
      t('הקונדילים המדיאלי והצידי', 'Medial & lateral condyles'),
    ],
  },
  {
    id: 'patella',
    he: 'פיקת הברך',
    la: 'Patella',
    en: 'Kneecap',
    landmarks: [t('בסיס (קצה עליון)', 'Base'), t('קודקוד (קצה תחתון)', 'Apex'), t('עצם ססמואידית בתוך גיד הארבע ראשי', 'Sesamoid bone in quadriceps tendon')],
  },
  {
    id: 'tibia',
    he: 'עצם השוקה',
    la: 'Tibia',
    en: 'Shin bone',
    landmarks: [
      t('הקונדילים ומשטח המפרק (רמה)', 'Condyles & tibial plateau'),
      t('גבשושית השוקה', 'Tibial tuberosity'),
      t('פקעית ג׳רדי', 'Gerdy’s tubercle'),
      t('הקו הסולאי', 'Soleal line'),
      t('הקרסול המדיאלי', 'Medial malleolus'),
    ],
  },
  {
    id: 'fibula',
    he: 'עצם השוקית',
    la: 'Fibula',
    en: 'Calf bone (fibula)',
    landmarks: [t('ראש השוקית', 'Head of fibula'), t('הקרסול הצידי', 'Lateral malleolus')],
  },
  {
    id: 'foot',
    he: 'עצמות כף הרגל',
    la: 'Ossa pedis',
    en: 'Foot bones',
    landmarks: [
      t('עצם העקב', 'Calcaneus'),
      t('עצם הקרסול (טאלוס)', 'Talus'),
      t('העצמות היתדיות', 'Cuneiform bones'),
      t('עצמות המסרק', 'Metatarsals'),
    ],
  },
]
