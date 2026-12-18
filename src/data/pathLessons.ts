import { quiz, read, U, type Lesson } from './lessonKit'

/**
 * Lessons for the first stages of the learning path (user, 2026-12-18): bones, planes and axes, joints,
 * joint types and ligaments. The model has no ligament meshes, so ligament lessons highlight the bones
 * the ligament joins.
 */

// ───────────── Stage 1: bones

export const BONE_TYPES: Lesson = {
  id: 'bone-types',
  unit: U.bones,
  la: 'Genera ossium',
  he: 'סוגי עצמות ומבנה עצם',
  goal: 'לסווג עצמות לפי צורה, ולהכיר את חלקי העצם הארוכה.',
  steps: [
    read(
      'צורות של עצמות · Bone shapes',
      [
        ['Os longum', 'עצם ארוכה: ארוכה יותר מרוחבה, עם גוף ושני קצוות. Femur, Humerus, Tibia, וגם גלילי האצבעות'],
        ['Os breve', 'עצם קצרה: בערך קובייה. עצמות שורש כף היד (Carpals) ורוב עצמות שורש כף הרגל (Tarsals)'],
        ['Os planum', 'עצם שטוחה: דקה ורחבה, מגינה ומשמשת לחיבור שרירים. Scapula, Sternum, הצלעות וגג הגולגולת'],
        ['Os irregulare', 'עצם לא סדירה: צורה מורכבת. החוליות ועצם האגן'],
        ['Os sesamoideum', 'עצם ססמואידית: יושבת בתוך גיד ומגדילה את זרוע המנוף שלו. ה-Patella היא הגדולה שבהן'],
      ],
      { focus: ['femur', 'hand', 'scapula', 'lumbar', 'patella'] },
    ),
    read(
      'מבנה עצם ארוכה · Long bone',
      [
        ['Diaphysis', 'גוף העצם, החלק הארוך'],
        ['Epiphysis', 'הקצה המורחב, שבתוך המפרק'],
        ['Metaphysis', 'המעבר בין הגוף לקצה. אצל ילדים יש בו את לוחית הגדילה (Epiphyseal plate)'],
        ['Periosteum', 'קרום העצם: עוטף אותה, עשיר בעצבים ובכלי דם. בו נאחזים גידים ורצועות'],
        ['Cavitas medullaris', 'חלל המח בתוך הגוף: במבוגרים מכיל בעיקר מח עצם צהוב (שומן)'],
        ['Cartilago articularis', 'סחוס מפרקי (היאליני): מכסה את קצות העצם בתוך המפרק. חלק, ואין בו כלי דם'],
      ],
      { focus: ['femur'] },
    ),
    read('מה השלד עושה · Functions', [
      ['Support', 'תמיכה: מסגרת שנושאת את הגוף'],
      ['Protection', 'הגנה: הגולגולת על המוח, בית החזה על הלב והריאות'],
      ['Movement', 'תנועה: העצמות הן מנופים, והשרירים מושכים אותן'],
      ['Haematopoiesis', 'ייצור תאי דם במח העצם האדום'],
      ['Storage', 'מאגר מינרלים, בעיקר סידן וזרחן'],
    ]),
    quiz(
      'איזו עצם היא ססמואידית?',
      ['Patella', 'Scapula', 'Talus', 'Ulna'],
      0,
      'ה-Patella יושבת בתוך גיד הארבע-ראשי.',
      ['patella'],
    ),
    quiz(
      'איפה נמצאת לוחית הגדילה אצל ילדים?',
      ['Metaphysis (בין הגוף לקצה)', 'Diaphysis (באמצע הגוף)', 'Periosteum', 'בסחוס המפרקי'],
      0,
      'לוחית הגדילה נמצאת במטאפיזה, בין הגוף לקצה. כשהגדילה נגמרת היא מתאבנת.',
      ['femur'],
    ),
    quiz(
      'עצמות שורש כף היד (Carpals) הן עצמות…',
      ['קצרות', 'ארוכות', 'שטוחות', 'ססמואידיות'],
      0,
      'Carpals ו-Tarsals הן הדוגמה הקלאסית לעצמות קצרות.',
      ['hand'],
    ),
  ],
}

export const ARM_BONES: Lesson = {
  id: 'arm-bones',
  unit: U.bones,
  la: 'Ossa brachii, antebrachii et manus',
  he: 'עצמות הזרוע, האמה וכף היד',
  goal: 'להכיר את עצמות הגפה העליונה ואת נקודות הציון שאליהן מתחברים שרירים.',
  steps: [
    read(
      'עצם הזרוע · Humerus',
      [
        ['Caput humeri', 'ראש עצם הזרוע: פונה פנימה ואחורה אל גומת השכמה (Glenoid)'],
        ['Tuberculum majus', 'הפקעית הגדולה, בצד: אחיזת Supraspinatus, Infraspinatus ו-Teres minor'],
        ['Tuberculum minus', 'הפקעית הקטנה, מלפנים: אחיזת ה-Subscapularis'],
        ['Sulcus intertubercularis', 'החריץ בין הפקעיות: בו עובר גיד הראש הארוך של הביספס'],
        ['Tuberositas deltoidea', 'גבשושית הדלתואיד, באמצע הצד של העצם'],
        ['Epicondylus medialis / lateralis', 'המדיאלי: תחילת כופפי שורש כף היד. הלטרלי: תחילת הפושטים'],
      ],
      { focus: ['humerus'] },
    ),
    read(
      'עצמות האמה · Radius & ulna',
      [
        'במנח האנטומי ה-**Radius** (עצם החישור) נמצא בצד **הלטרלי**, צד האגודל, וה-**Ulna** (עצם הגומד) בצד **המדיאלי**, צד הזרת.',
        ['Olecranon', 'בליטת המרפק, הקצה העליון של ה-Ulna: אחיזת ה-Triceps'],
        ['Processus coronoideus', 'בליטה קדמית ב-Ulna: אחיזת ה-Brachialis'],
        ['Tuberositas radii', 'גבשושית הרדיוס: אחיזת ה-Biceps brachii'],
        ['Processus styloideus', 'זיזי הסטילואיד בקצה התחתון של שתי העצמות, מורגשים בשורש כף היד'],
      ],
      { focus: ['radius', 'ulna'] },
    ),
    read(
      'כף היד · Manus',
      [
        [
          'Ossa carpi',
          '8 עצמות שורש כף היד בשתי שורות. השורה הקרובה, מהאגודל לזרת: Scaphoid, Lunate, Triquetrum, Pisiform. הרחוקה: Trapezium, Trapezoid, Capitate, Hamate',
        ],
        ['Ossa metacarpi', '5 עצמות מסרק היד'],
        ['Phalanges', '14 גלילים: 3 בכל אצבע ו-2 באגודל'],
        'ה-Scaphoid היא עצם שורש כף היד שנשברת הכי הרבה, בנפילה על יד פשוטה.',
      ],
      { focus: ['hand'] },
    ),
    quiz(
      'על איזו עצם נאחז ה-Biceps brachii?',
      ['Radius (גבשושית הרדיוס)', 'Ulna (Olecranon)', 'Humerus (גבשושית הדלתואיד)', 'Scapula (Acromion)'],
      0,
      'הביספס נאחז בגבשושית הרדיוס, ולכן הוא גם מסובב את האמה לסופינציה.',
      ['radius'],
    ),
    quiz(
      'איזו עצם נמצאת בצד האגודל של האמה?',
      ['Radius', 'Ulna', 'Humerus', 'Scaphoid'],
      0,
      'Radius = צד האגודל (לטרלי).',
      ['radius'],
    ),
    quiz('כמה עצמות יש בשורש כף היד (Carpus)?', ['8', '5', '7', '14'], 0, 'שתי שורות של 4: סה"כ 8.', ['hand']),
  ],
}

export const FOOT_BONES: Lesson = {
  id: 'foot-bones',
  unit: U.bones,
  la: 'Ossa pedis',
  he: 'עצמות הקרסול וכף הרגל',
  goal: 'להכיר את הקרסוליות ואת עצמות כף הרגל.',
  steps: [
    read(
      'הקרסול · Malleoli & talus',
      [
        ['Malleolus medialis', 'הקרסולית הפנימית: הקצה התחתון של ה-Tibia'],
        ['Malleolus lateralis', 'הקרסולית החיצונית: הקצה התחתון של ה-Fibula. יורדת נמוך יותר מהפנימית'],
        ['Talus', 'עצם הקרסול: יושבת במלקחיים של השוקה והשוקית ומעבירה את משקל הגוף לכף הרגל. לא נאחז בה אף שריר'],
      ],
      { focus: ['tibia', 'fibula', 'foot'] },
    ),
    read(
      'עצמות כף הרגל · Ossa pedis',
      [
        ['Ossa tarsi', '7 עצמות שורש כף הרגל: Talus, Calcaneus, Navicular, Cuboid ושלוש Cuneiform'],
        ['Calcaneus', 'עצם העקב, הגדולה בכף הרגל. בגבשושית העקב נאחז גיד אכילס'],
        ['Ossa metatarsi', '5 עצמות מסרק כף הרגל'],
        ['Phalanges', '14 גלילים, כמו ביד: 3 בכל אצבע ו-2 בבוהן'],
        'שלוש קשתות (מדיאלית, לטרלית ורוחבית) מפזרות את העומס ובולמות זעזועים.',
      ],
      { focus: ['foot'] },
    ),
    quiz(
      'איזו עצם יוצרת את הקרסולית החיצונית (Lateral malleolus)?',
      ['Fibula', 'Tibia', 'Talus', 'Calcaneus'],
      0,
      'הקרסולית החיצונית היא הקצה התחתון של ה-Fibula. הפנימית שייכת ל-Tibia.',
      ['fibula'],
    ),
    quiz(
      'איפה נאחז גיד אכילס?',
      ['Calcaneus', 'Talus', 'Navicular', 'Fibula'],
      0,
      'גיד אכילס נאחז בגבשושית העקב (Calcaneus).',
      ['foot'],
    ),
    quiz(
      'כמה עצמות יש בשורש כף הרגל (Tarsus)?',
      ['7', '8', '5', '14'],
      0,
      'Talus, Calcaneus, Navicular, Cuboid ושלוש Cuneiform.',
      ['foot'],
    ),
  ],
}

// ───────────── Stage 2: planes of motion and axes

export const PLANES_PRACTICE: Lesson = {
  id: 'planes-axes',
  unit: U.planes,
  la: 'Plana, axes et motus',
  he: 'לכל תנועה: מישור וציר',
  goal: 'לזהות לכל תנועה את המישור ואת הציר שסביבו היא קורית. את זה נשאל בהמשך על כל שריר.',
  steps: [
    read('הכלל · The rule', [
      'הציר תמיד **ניצב** למישור התנועה. האיבר נע במישור ומסתובב סביב הציר, כמו דלת שנעה סביב הצירים שלה.',
      ['Sagittal plane ↔ Mediolateral axis', 'כפיפה ופשיטה. הציר עובר מצד לצד (ציר רוחבי, מדיאלי-לטרלי)'],
      [
        'Frontal plane ↔ Anteroposterior axis',
        'הרחקה, קירוב וכפיפה צידית של הגו. הציר עובר מלפנים לאחור (ציר סגיטלי, קדמי-אחורי)',
      ],
      ['Transverse plane ↔ Longitudinal axis', 'סיבובים, פרונציה וסופינציה. הציר עובר מלמעלה למטה (ציר אורכי, אנכי)'],
      'שמות הצירים משתנים בין ספרים. כאן קוראים לכל ציר לפי הכיוון שבו הוא עובר.',
    ]),
    read('מישור סגיטלי · Sagittal', ['כפיפה של הירך: הרגל עולה קדימה, סביב ציר שעובר מצד לצד דרך מפרק הירך.'], {
      motion: 'hip_flexion',
    }),
    read('מישור פרונטלי · Frontal', ['כפיפה צידית של הגו: הגו נוטה הצידה, סביב ציר שעובר מלפנים לאחור.'], {
      motion: 'trunk_lateral_flexion',
    }),
    read('מישור רוחבי · Transverse', ['סיבוב של הגו: הכתפיים מסתובבות, סביב ציר אורכי שעובר לאורך עמוד השדרה.'], {
      motion: 'trunk_rotation',
    }),
    quiz(
      'כפיפת מרפק (Biceps curl) קורית סביב ציר…',
      ['מדיאלי-לטרלי (רוחבי)', 'קדמי-אחורי (סגיטלי)', 'אורכי', 'אין לה ציר'],
      0,
      'כפיפה ופשיטה קורות במישור הסגיטלי, סביב ציר שעובר מצד לצד.',
    ),
    quiz(
      'כפיפה צידית של הגו (Side bend) היא במישור…',
      [
        'פרונטלי, סביב ציר קדמי-אחורי',
        'סגיטלי, סביב ציר מדיאלי-לטרלי',
        'רוחבי, סביב ציר אורכי',
        'פרונטלי, סביב ציר אורכי',
      ],
      0,
      'הגו נע הצידה במישור הפרונטלי, והציר ניצב לו: מלפנים לאחור.',
    ),
    quiz(
      'הרחקת ירך (Hip abduction) קורית סביב ציר…',
      ['קדמי-אחורי (סגיטלי)', 'מדיאלי-לטרלי (רוחבי)', 'אורכי', 'אין ציר, זו החלקה'],
      0,
      'הרחקה היא תנועה במישור הפרונטלי, ולכן הציר עובר מלפנים לאחור.',
    ),
    quiz(
      'סיבוב חיצוני של הכתף, כשהמרפק צמוד לגוף, קורה במישור…',
      [
        'רוחבי, סביב ציר אורכי',
        'סגיטלי, סביב ציר מדיאלי-לטרלי',
        'פרונטלי, סביב ציר קדמי-אחורי',
        'רוחבי, סביב ציר קדמי-אחורי',
      ],
      0,
      'כל הסיבובים קורים במישור הרוחבי, סביב הציר האורכי של העצם.',
    ),
    quiz(
      'כפיפה גבית בקרסול (Dorsiflexion) היא במישור…',
      ['סגיטלי', 'פרונטלי', 'רוחבי', 'בשלושתם'],
      0,
      'Dorsiflexion ו-Plantarflexion הן כפיפה ופשיטה של הקרסול: מישור סגיטלי, ציר מדיאלי-לטרלי.',
    ),
  ],
}

// ───────────── Stage 3: joints

const JOINT_STRUCTURE: Lesson = {
  id: 'joint-structure',
  unit: U.joints,
  la: 'Articulatio synovialis',
  he: 'מה זה מפרק ומה יש בתוכו',
  goal: 'להכיר את חלקי המפרק הסינוביאלי, ואת האיזון בין יציבות לניידות.',
  steps: [
    read(
      'מפרק · Articulatio',
      [
        'מפרק הוא המקום שבו נפגשות שתי עצמות או יותר.',
        'רוב המפרקים בגפיים הם **מפרקים סינוביאליים**: יש רווח קטן בין העצמות, והן נעות בחופשיות. בהדגמה: הברך.',
      ],
      { focus: ['femur', 'tibia', 'patella'], motion: 'knee_flexion' },
    ),
    read('חלקי מפרק סינוביאלי · Synovial joint', [
      ['Cartilago articularis', 'סחוס מפרקי (היאליני) שמכסה את קצות העצמות: חלק, מפחית חיכוך ובולם לחץ'],
      ['Capsula articularis', 'קופסית המפרק: שרוול סיבי שעוטף את המפרק ומחבר את העצמות'],
      ['Membrana synovialis', 'הקרום הסינוביאלי: מצפה את פנים הקופסית ומייצר את הנוזל'],
      ['Synovia', 'הנוזל הסינוביאלי: משמן את המפרק ומזין את הסחוס, שאין בו כלי דם'],
      ['Cavitas articularis', 'חלל המפרק: הרווח בין העצמות'],
      ['Ligamenta', 'רצועות: מחזקות את הקופסית ומגבילות תנועות לא רצויות. נלמד אותן בשלב 5'],
    ]),
    read('מבני עזר · Accessory structures', [
      ['Meniscus', 'מניסקוס: סהר של סחוס סיבי בברך. משפר את ההתאמה בין העצמות ובולם עומס'],
      ['Labrum', 'שפה סחוסית סביב השקע בכתף ובירך. מעמיקה את השקע'],
      ['Discus articularis', 'דיסקוס מפרקי: לוחית סחוס בתוך מפרק, למשל בשורש כף היד ובמפרק הלסת'],
      ['Bursa', 'בורסה: שקיק נוזל שמפחית חיכוך בין גיד, עצם ועור. דלקת בה נקראת Bursitis'],
    ]),
    read(
      'יציבות מול ניידות · Stability vs mobility',
      [
        'ככל שהשקע עמוק יותר והרצועות חזקות יותר, המפרק יציב יותר ופחות נייד. **הירך**: שקע עמוק, יציבה מאוד. **הכתף**: שקע רדוד, ניידת מאוד ונפרקת בקלות.',
        'היציבות באה משלושה מקורות: **צורת העצמות**, **רצועות וקופסית** (יציבות פסיבית) ו**שרירים** (יציבות אקטיבית).',
      ],
      { focus: ['scapula', 'humerus', 'hip_bone', 'femur'] },
    ),
    quiz(
      'מה מייצר את הנוזל הסינוביאלי?',
      ['הקרום הסינוביאלי (Synovial membrane)', 'הסחוס המפרקי', 'המניסקוס', 'הרצועות'],
      0,
      'הקרום הסינוביאלי מצפה את פנים הקופסית ומייצר את הנוזל.',
    ),
    quiz(
      'איזה מפרק נייד יותר אבל פחות יציב?',
      ['הכתף (Glenohumeral)', 'הירך (Hip)', 'שניהם באותה מידה', 'הברך'],
      0,
      'השקע של הכתף (Glenoid) רדוד מאוד, ולכן היא ניידת ונפרקת יותר מהירך.',
      ['scapula', 'humerus'],
    ),
    quiz(
      'מאיפה הסחוס המפרקי מקבל את רוב ההזנה שלו?',
      ['מהנוזל הסינוביאלי', 'מכלי דם בתוך הסחוס', 'מהעצב של המפרק', 'מהשרירים שמסביב'],
      0,
      'אין בסחוס כלי דם. הוא ניזון מהנוזל הסינוביאלי, ותנועה ועומס עוזרים לנוזל לחדור אליו.',
    ),
  ],
}

const JOINTS_LOWER: Lesson = {
  id: 'joints-lower',
  unit: U.joints,
  la: 'Articulationes membri inferioris',
  he: 'מפרקי האגן והרגל',
  goal: 'אילו עצמות יוצרות כל מפרק ברגל, ואילו תנועות הוא מאפשר.',
  steps: [
    read(
      'מפרק הירך · Articulatio coxae',
      [
        'ראש עצם הירך (**Caput femoris**) בתוך המכתשית (**Acetabulum**) של עצם האגן.',
        'תנועות: כפיפה ופשיטה, הרחקה וקירוב, סיבוב פנימי וחיצוני. כלומר בשלושת המישורים.',
      ],
      { focus: ['hip_bone', 'femur'], motion: 'hip_flexion' },
    ),
    read(
      'הברך · Articulatio genus',
      [
        ['Articulatio femorotibialis', 'בין הקונדילים של הפמור לשוקה: כפיפה ופשיטה, ובברך כפופה גם מעט סיבוב'],
        ['Articulatio femoropatellaris', 'בין הפיקה לחריץ בקדמת הפמור'],
        'ה-**Fibula לא משתתפת במפרק הברך**. היא מתחברת לשוקה מתחת לברך (Proximal tibiofibular joint).',
      ],
      { focus: ['femur', 'tibia', 'patella'], motion: 'knee_flexion' },
    ),
    read(
      'הקרסול · Articulatio talocruralis',
      [
        'השוקה והשוקית יוצרות "מלקחיים" (Mortise) שבתוכם יושב ה-Talus. תנועות: כפיפה גבית ופלנטרית.',
        [
          'Articulatio subtalaris',
          'מתחת לקרסול, בין ה-Talus ל-Calcaneus: היפוך כף הרגל פנימה (Inversion) והחוצה (Eversion)',
        ],
      ],
      { focus: ['tibia', 'fibula', 'foot'], motion: 'ankle_dorsiflexion' },
    ),
    read(
      'האגן · Pelvis',
      [
        ['Articulatio sacroiliaca', 'בין העצה לעצם הכסל: יציב מאוד, נע מעלות בודדות'],
        ['Symphysis pubica', 'מפגש שתי עצמות החיק מלפנים, עם דיסקוס סחוסי ביניהן'],
      ],
      { focus: ['sacrum', 'hip_bone'] },
    ),
    quiz(
      'אילו עצמות יוצרות את מפרק הירך?',
      ['Femur ו-Os coxae (Acetabulum)', 'Femur ו-Sacrum', 'Femur ו-Tibia', 'Os coxae ו-Sacrum'],
      0,
      'ראש הפמור יושב במכתשית של עצם האגן.',
      ['hip_bone', 'femur'],
    ),
    quiz(
      'Inversion ו-Eversion של כף הרגל קורות בעיקר במפרק…',
      ['Subtalar', 'Talocrural (הקרסול)', 'הברך', 'Sacroiliac'],
      0,
      'מפרק הקרסול (Talocrural) נותן כפיפה גבית ופלנטרית. ההיפוך פנימה והחוצה קורה מתחתיו, במפרק ה-Subtalar.',
      ['foot'],
    ),
    quiz(
      'איזו עצם לא משתתפת במפרק הברך?',
      ['Fibula', 'Femur', 'Tibia', 'Patella'],
      0,
      'ה-Fibula מתחברת לשוקה מתחת לברך.',
      ['fibula'],
    ),
  ],
}

const JOINTS_UPPER: Lesson = {
  id: 'joints-upper',
  unit: U.joints,
  la: 'Articulationes membri superioris',
  he: 'מפרקי הכתף, המרפק ושורש כף היד',
  goal: 'אילו עצמות יוצרות כל מפרק ביד, ואילו תנועות הוא מאפשר.',
  steps: [
    read(
      'קומפלקס הכתף · Shoulder complex',
      [
        ['Articulatio glenohumeralis', 'ראש עצם הזרוע מול ה-Glenoid של השכמה: מפרק הכתף "האמיתי"'],
        ['Articulatio acromioclavicularis', 'AC: בין האקרומיון לבריח'],
        ['Articulatio sternoclavicularis', 'SC: בין הבריח לעצם החזה'],
        ['Scapulothoracic', 'מפרק פונקציונלי: השכמה מחליקה על בית החזה. אין בו סחוס ואין קופסית'],
      ],
      { focus: ['scapula', 'clavicle', 'humerus', 'sternum'], motion: 'shoulder_abduction' },
    ),
    read(
      'המרפק · Articulatio cubiti',
      [
        'שלושה מפרקים בתוך קופסית אחת:',
        ['Articulatio humeroulnaris', 'בין ה-Trochlea של הזרוע ל-Ulna: כפיפה ופשיטה'],
        ['Articulatio humeroradialis', 'בין ה-Capitulum של הזרוע לראש הרדיוס'],
        [
          'Articulatio radioulnaris proximalis',
          'ראש הרדיוס מסתובב ליד ה-Ulna: פרונציה וסופינציה, יחד עם המפרק הרדיו-אולנרי הדיסטלי',
        ],
      ],
      { focus: ['humerus', 'radius', 'ulna'], motion: 'elbow_flexion' },
    ),
    read(
      'שורש כף היד · Articulatio radiocarpalis',
      [
        'ה-**Radius** מתחבר ל-Scaphoid ול-Lunate. ה-Ulna לא נוגעת ישירות בעצמות שורש כף היד: ביניהן יש דיסקוס סחוסי (TFCC).',
        'תנועות: כפיפה ופשיטה, וסטייה לצד הרדיוס או לצד האולנה.',
      ],
      { focus: ['radius', 'ulna', 'hand'], motion: 'wrist_flexion' },
    ),
    quiz(
      'באילו מפרקים קורות פרונציה וסופינציה של האמה?',
      ['הרדיו-אולנריים, הפרוקסימלי והדיסטלי', 'Humeroulnar', 'Radiocarpal', 'Glenohumeral'],
      0,
      'הרדיוס מסתובב סביב האולנה בשני המפרקים הרדיו-אולנריים.',
      ['radius', 'ulna'],
    ),
    quiz(
      'איזה "מפרק" בכתף הוא פונקציונלי בלבד, בלי קופסית?',
      ['Scapulothoracic', 'Acromioclavicular', 'Sternoclavicular', 'Glenohumeral'],
      0,
      'השכמה מחליקה על בית החזה ומוחזקת רק בשרירים.',
      ['scapula', 'ribs'],
    ),
    quiz(
      'איזו עצם באמה מתחברת ישירות לשורש כף היד?',
      ['Radius', 'Ulna', 'Humerus', 'שתיהן באותה מידה'],
      0,
      'ה-Radius מתחבר ל-Scaphoid ול-Lunate. בין ה-Ulna לשורש כף היד יש דיסקוס.',
      ['radius', 'hand'],
    ),
  ],
}

const JOINTS_SPINE: Lesson = {
  id: 'joints-spine',
  unit: U.joints,
  la: 'Articulationes columnae vertebralis',
  he: 'מפרקי עמוד השדרה והראש',
  goal: 'איך מתחברות החוליות, ואיזו תנועה קלה בכל אזור של עמוד השדרה.',
  steps: [
    read(
      'בין שתי חוליות · Two vertebrae',
      [
        [
          'Discus intervertebralis',
          'הדיסק, בין גופי החוליות: טבעת סיבית מבחוץ (Annulus fibrosus) וגרעין רך במרכז (Nucleus pulposus)',
        ],
        [
          'Articulationes zygapophysiales',
          'מפרקי הפאסטה (Facet joints): מפרקים סינוביאליים קטנים מאחור. הכיוון שלהם קובע איזו תנועה קלה בכל אזור',
        ],
      ],
      { focus: ['lumbar'] },
    ),
    read(
      'כל אזור והתנועה שלו',
      [
        ['Cervical', 'צוואר: הכי נייד, בכל הכיוונים'],
        ['Thoracic', 'חזה: סיבוב טוב, כפיפה ופשיטה מוגבלות בגלל הצלעות'],
        ['Lumbar', 'מותן: כפיפה ופשיטה טובות, מעט מאוד סיבוב'],
        'בהדגמה: סיבוב הגו. רוב הסיבוב מגיע מאזור החזה.',
      ],
      { focus: ['cervical', 'thoracic', 'lumbar'], motion: 'trunk_rotation' },
    ),
    read(
      'הראש והצלעות · Head & ribs',
      [
        ['Articulatio atlantooccipitalis', 'בין הגולגולת ל-Atlas (C1): הנהון "כן"'],
        ['Articulatio atlantoaxialis', 'בין C1 ל-C2 (Axis): סיבוב "לא". כמחצית מסיבוב הצוואר קורה כאן'],
        ['Articulationes costovertebrales', 'הצלעות מתחברות לחוליות החזה ונעות בנשימה'],
      ],
      { focus: ['skull', 'cervical', 'ribs'] },
    ),
    quiz(
      'איזה מפרק אחראי על תנועת "לא" (סיבוב הראש)?',
      ['Atlantoaxial (C1–C2)', 'Atlanto-occipital', 'מפרקי הפאסטה במותן', 'Costovertebral'],
      0,
      'בין C1 ל-C2 קורה כמחצית מסיבוב הצוואר. ה-Atlanto-occipital אחראי על הנהון "כן".',
      ['cervical'],
    ),
    quiz(
      'איך נקרא הגרעין הרך במרכז הדיסק?',
      ['Nucleus pulposus', 'Annulus fibrosus', 'Facet', 'Lamina'],
      0,
      'Nucleus pulposus בפנים, Annulus fibrosus מסביב. בפריצת דיסק הגרעין דוחף דרך הטבעת.',
      ['lumbar'],
    ),
    quiz(
      'באיזה אזור בעמוד השדרה יש הכי מעט סיבוב?',
      ['Lumbar (מותני)', 'Cervical (צווארי)', 'Thoracic (חזי)', 'בכולם אותו דבר'],
      0,
      'מפרקי הפאסטה במותן פונים כך שהם חוסמים כמעט כל סיבוב.',
      ['lumbar'],
    ),
  ],
}

// ───────────── Stage 4: joint types

const JOINT_CLASSES: Lesson = {
  id: 'joint-classes',
  unit: U.jointTypes,
  la: 'Classificatio articulationum',
  he: 'סיווג מפרקים: לפי חומר ולפי תנועה',
  goal: 'לסווג כל מפרק לפי החומר שמחבר את העצמות, לפי כמה הוא נע ולפי מספר הצירים.',
  steps: [
    read(
      'לפי החומר המחבר · Structural',
      [
        [
          'Articulatio fibrosa',
          'מפרק סיבי: העצמות מחוברות ברקמה סיבית, כמעט בלי תנועה. למשל תפרי הגולגולת (Suturae) והחיבור התחתון בין השוקה לשוקית (Syndesmosis)',
        ],
        [
          'Articulatio cartilaginea',
          'מפרק סחוסי: העצמות מחוברות בסחוס, תנועה מועטה. למשל הדיסקים בין החוליות וה-Symphysis pubica',
        ],
        ['Articulatio synovialis', 'מפרק סינוביאלי: יש חלל ונוזל, תנועה חופשית. רוב מפרקי הגפיים'],
      ],
      { focus: ['skull', 'lumbar', 'hip_bone'] },
    ),
    read('לפי מידת התנועה · Functional', [
      ['Synarthrosis', 'לא נע (תפרי הגולגולת)'],
      ['Amphiarthrosis', 'נע מעט (הדיסקים, ה-Symphysis pubica)'],
      ['Diarthrosis', 'נע בחופשיות (כל המפרקים הסינוביאליים)'],
    ]),
    read('דרגות חופש · Degrees of freedom', [
      'כמה צירים יש למפרק, כלומר בכמה מישורים הוא יכול לנוע:',
      ['Uniaxial', 'ציר אחד, מישור אחד (מרפק: כפיפה ופשיטה)'],
      ['Biaxial', 'שני צירים (שורש כף היד: כפיפה ופשיטה, וסטייה לצדדים)'],
      ['Triaxial', 'שלושה צירים (כתף וירך: כל התנועות, כולל סיבוב)'],
      ['Nonaxial', 'החלקה בלי ציר מוגדר (מפרקים מישוריים)'],
    ]),
    quiz(
      'הדיסק בין החוליות הוא מפרק…',
      ['סחוסי שנע מעט (Amphiarthrosis)', 'סיבי שלא נע (Synarthrosis)', 'סינוביאלי (Diarthrosis)', 'הוא בכלל לא מפרק'],
      0,
      'גופי החוליות מחוברים בסחוס (הדיסק), וכל זוג חוליות נע רק מעט.',
      ['lumbar'],
    ),
    quiz(
      'תפרי הגולגולת הם מפרק…',
      ['סיבי שלא נע', 'סחוסי שנע מעט', 'סינוביאלי', 'כדור ומכתש'],
      0,
      'עצמות הגולגולת מחוברות ברקמה סיבית, והן כמעט לא זזות (Synarthrosis).',
      ['skull'],
    ),
    quiz(
      'מפרק עם שלושה צירים נקרא…',
      ['Triaxial', 'Biaxial', 'Uniaxial', 'Nonaxial'],
      0,
      'Triaxial: תנועה בשלושת המישורים, כמו בכתף ובירך.',
    ),
  ],
}

const SYNOVIAL_TYPES: Lesson = {
  id: 'synovial-types',
  unit: U.jointTypes,
  la: 'Genera articulationum synovialium',
  he: 'שישה סוגי מפרקים סינוביאליים',
  goal: 'לזהות לכל מפרק את הסוג שלו, כמה צירים יש לו ואילו תנועות הוא מאפשר.',
  steps: [
    read(
      'מפרק ציר · Hinge',
      [
        ['Ginglymus', 'כמו ציר של דלת: ציר אחד (מדיאלי-לטרלי). כפיפה ופשיטה במישור הסגיטלי'],
        'דוגמאות: **Humeroulnar** (המרפק), **Interphalangeal** (בין גלילי האצבעות), **Talocrural** (הקרסול). הברך היא ציר מותאם (Modified hinge), כי בברך כפופה יש גם מעט סיבוב.',
      ],
      { focus: ['humerus', 'ulna'], motion: 'elbow_flexion' },
    ),
    read(
      'מפרק סבסב · Pivot',
      [
        ['Articulatio trochoidea', 'עצם מסתובבת בתוך טבעת: ציר אחד, אורכי. סיבוב במישור הרוחבי'],
        'דוגמאות: **Atlantoaxial** (C1–C2, תנועת "לא" בראש), **Radioulnar** (פרונציה וסופינציה).',
      ],
      { focus: ['cervical', 'radius', 'ulna'] },
    ),
    read(
      'מפרק אליפטי · Condyloid',
      [
        ['Articulatio ellipsoidea', 'משטח סגלגל בתוך שקע סגלגל: שני צירים. כפיפה ופשיטה, הרחקה וקירוב, בלי סיבוב'],
        'דוגמאות: **Radiocarpal** (שורש כף היד), **Metacarpophalangeal** (מפרקי בסיס האצבעות, MCP).',
      ],
      { focus: ['radius', 'hand'], motion: 'wrist_flexion' },
    ),
    read(
      'מפרק אוכף · Saddle',
      [
        ['Articulatio sellaris', 'שני משטחים בצורת אוכף, אחד מול השני: שני צירים, עם טווח גדול'],
        'הדוגמה הקלאסית: **בסיס האגודל** (CMC 1, בין ה-Trapezium למסרק הראשון). בזכותו אפשר לעשות Opposition: לגעת באגודל בקצות האצבעות. גם ה-Sternoclavicular מסווג בדרך כלל כאוכף.',
      ],
      { focus: ['hand'] },
    ),
    read(
      'כדור ומכתש · Ball and socket',
      [
        ['Articulatio spheroidea', 'ראש עגול בתוך שקע: שלושה צירים. כל התנועות, כולל סיבוב'],
        'דוגמאות: **Glenohumeral** (הכתף) ו-**Coxae** (הירך). בהדגמה: סיבוב חיצוני של הכתף.',
      ],
      { focus: ['scapula', 'humerus'], motion: 'shoulder_lateral_rotation' },
    ),
    read(
      'מפרק מישורי · Plane',
      [
        ['Articulatio plana', 'שני משטחים כמעט שטוחים שמחליקים זה על זה, בלי ציר מוגדר'],
        'דוגמאות: **Acromioclavicular**, מפרקי הפאסטה בין החוליות, ומפרקים בין עצמות שורש כף היד ושורש כף הרגל.',
      ],
      { focus: ['clavicle', 'scapula'] },
    ),
    quiz(
      'מפרק הירך הוא…',
      ['כדור ומכתש: שלושה צירים', 'ציר: ציר אחד', 'אליפטי: שני צירים', 'סבסב: ציר אחד'],
      0,
      'ראש הפמור העגול יושב במכתשית: Ball and socket, שלושה צירים.',
      ['hip_bone', 'femur'],
    ),
    quiz(
      'מפרק C1–C2 (Atlantoaxial) הוא מפרק…',
      ['סבסב (Pivot)', 'ציר (Hinge)', 'אוכף (Saddle)', 'מישורי (Plane)'],
      0,
      'השן של ה-Axis משמשת ציר שה-Atlas מסתובב סביבו.',
      ['cervical'],
    ),
    quiz(
      'כמה צירים יש לשורש כף היד (Radiocarpal)?',
      ['2: כפיפה ופשיטה, וסטייה לצדדים', '1: כפיפה ופשיטה בלבד', '3: כולל סיבוב', 'אין צירים, הוא מחליק'],
      0,
      'מפרק אליפטי: שני צירים. הסיבוב של כף היד בא מהאמה (פרונציה וסופינציה), לא משורש כף היד.',
      ['radius', 'hand'],
    ),
    quiz(
      'איזה מפרק הוא מפרק אוכף?',
      ['בסיס האגודל (CMC 1)', 'המרפק (Humeroulnar)', 'הירך', 'AC'],
      0,
      'בין ה-Trapezium למסרק הראשון: Saddle joint.',
      ['hand'],
    ),
    quiz(
      'סביב איזה ציר נע המרפק (Humeroulnar)?',
      ['מדיאלי-לטרלי, במישור הסגיטלי', 'קדמי-אחורי, במישור הפרונטלי', 'אורכי, במישור הרוחבי', 'סביב שלושה צירים'],
      0,
      'מפרק ציר: ציר אחד שעובר מצד לצד, כפיפה ופשיטה במישור הסגיטלי.',
      ['humerus', 'ulna'],
    ),
  ],
}

// ───────────── Stage 5: ligaments

const LIGAMENTS_INTRO: Lesson = {
  id: 'ligaments-intro',
  unit: U.ligaments,
  la: 'Ligamenta: principia',
  he: 'מה זו רצועה',
  goal: 'להבדיל בין רצועה לגיד, ולהכיר סוגי רצועות ודרגות של נקע.',
  steps: [
    read('רצועה מול גיד · Ligament vs tendon', [
      ['Ligamentum', 'רצועה: מחברת **עצם לעצם**. מייצבת את המפרק ומגבילה תנועה'],
      ['Tendo', 'גיד: מחבר **שריר לעצם** ומעביר את הכוח של השריר'],
      'רצועות בנויות מסיבי קולגן צפופים, עם מעט כלי דם, ולכן מחלימות לאט.',
      'במודל אין רצועות. בשיעורים הבאים מודגשות העצמות שכל רצועה מחברת.',
    ]),
    read('איפה הרצועה יושבת · Types', [
      ['Capsular', 'התעבות של הקופסית עצמה (למשל רצועות ה-Glenohumeral בכתף)'],
      ['Extracapsular', 'מחוץ לקופסית (למשל ה-LCL בברך)'],
      ['Intracapsular', 'בתוך המפרק (למשל ה-ACL וה-PCL בברך)'],
    ]),
    read('נקע · Sprain', [
      'פגיעה ברצועה נקראת **נקע (Sprain)**. פגיעה בשריר או בגיד נקראת **Strain**.',
      ['Grade I', 'מתיחה, בלי קרע של ממש. המפרק יציב'],
      ['Grade II', 'קרע חלקי, מעט רפיון'],
      ['Grade III', 'קרע מלא, המפרק לא יציב'],
    ]),
    quiz(
      'מה רצועה מחברת?',
      ['עצם לעצם', 'שריר לעצם', 'שריר לשריר', 'עור לעצם'],
      0,
      'רצועה = עצם לעצם. גיד = שריר לעצם.',
    ),
    quiz(
      'קרע מלא ברצועה, עם מפרק לא יציב, הוא נקע בדרגה…',
      ['III', 'I', 'II', 'זה לא נקע'],
      0,
      'Grade III = קרע מלא וחוסר יציבות.',
    ),
    quiz(
      'למה רצועות מחלימות לאט?',
      ['יש בהן מעט כלי דם', 'אין בהן קולגן', 'הן עשויות סחוס', 'הן לא נמתחות אף פעם'],
      0,
      'אספקת דם דלה = פחות חומרים לריפוי.',
    ),
  ],
}

const LIGAMENTS_LOWER: Lesson = {
  id: 'ligaments-lower',
  unit: U.ligaments,
  la: 'Ligamenta membri inferioris',
  he: 'רצועות הירך, הברך והקרסול',
  goal: 'מה כל רצועה ברגל מחברת, איזו תנועה היא מגבילה ומתי היא נפגעת.',
  steps: [
    read(
      'הירך · Hip',
      [
        [
          'Lig. iliofemorale',
          'רצועת Y: מה-AIIS אל הקו הבין-טרוכנטרי. החזקה בגוף. מגבילה **פשיטה** של הירך, ולכן אפשר לעמוד זקוף כמעט בלי מאמץ שרירי',
        ],
        ['Lig. pubofemorale', 'מלמטה ומלפנים: מגבילה **הרחקה** (ופשיטה)'],
        ['Lig. ischiofemorale', 'מאחור: מגבילה **סיבוב פנימי** (ופשיטה)'],
        ['Lig. capitis femoris', 'בתוך המפרק, מראש הפמור למכתשית. כמעט לא מייצבת, אבל עובר בה עורק קטן לראש הפמור'],
      ],
      { focus: ['hip_bone', 'femur'] },
    ),
    read(
      'הברך · Knee',
      [
        [
          'ACL · Lig. cruciatum anterius',
          'הצולבת הקדמית: מונעת תזוזה של השוקה **קדימה** ביחס לפמור, ומגבילה סיבוב. נקרעת בנחיתה או בעצירה פתאומית עם סיבוב',
        ],
        [
          'PCL · Lig. cruciatum posterius',
          'הצולבת האחורית: מונעת תזוזה של השוקה **אחורה**. נפגעת במכה ישירה בקדמת השוק',
        ],
        [
          'MCL · Lig. collaterale tibiale',
          'הצידית הפנימית: מתנגדת לכוח שדוחף את הברך פנימה (**Valgus**). מחוברת למניסקוס המדיאלי',
        ],
        ['LCL · Lig. collaterale fibulare', 'הצידית החיצונית: מהפמור לראש הפיבולה. מתנגדת ל-**Varus**'],
        ['Lig. patellae', 'רצועת הפיקה: מהפיקה לגבשושית השוקה, המשך גיד הארבע-ראשי'],
        ['Menisci', 'המניסקוס המדיאלי בצורת C ומחובר ל-MCL, ולכן נפגע יותר. הלטרלי כמעט עגול ונייד יותר'],
      ],
      { focus: ['femur', 'tibia', 'fibula', 'patella'] },
    ),
    read(
      'הקרסול · Ankle',
      [
        [
          'ATFL · Lig. talofibulare anterius',
          'מה-Fibula ל-Talus, מלפנים. הרצועה שנפגעת הכי הרבה בנקע קרסול רגיל (Inversion)',
        ],
        ['CFL · Lig. calcaneofibulare', 'מה-Fibula לעקב. נפגעת שנייה, בנקע חמור יותר'],
        ['PTFL · Lig. talofibulare posterius', 'מאחור. החזקה מהשלוש, ונפגעת לעיתים רחוקות'],
        ['Lig. deltoideum', 'הרצועה הדלתואידית בצד הפנימי: רחבה וחזקה מאוד, מתנגדת ל-Eversion'],
      ],
      { focus: ['tibia', 'fibula', 'foot'] },
    ),
    read(
      'הקשת · Arch',
      [
        [
          'Aponeurosis plantaris',
          'הפאסיה הפלנטרית: מהעקב לבסיס האצבעות, מחזיקה את הקשת. דלקת שלה (Plantar fasciitis) גורמת לכאב בעקב',
        ],
        ['Lig. calcaneonaviculare plantare', 'רצועת הקפיץ (Spring ligament): תומכת בראש ה-Talus ובקשת המדיאלית'],
      ],
      { focus: ['foot'] },
    ),
    quiz(
      'איזו רצועה היא החזקה בגוף ומגבילה פשיטה של הירך?',
      ['Iliofemoral (רצועת Y)', 'Pubofemoral', 'Ischiofemoral', 'Lig. capitis femoris'],
      0,
      'רצועת ה-Y מלפני מפרק הירך נמתחת בפשיטה.',
      ['hip_bone', 'femur'],
    ),
    quiz(
      'ה-ACL מונע תזוזה של השוקה…',
      ['קדימה ביחס לפמור', 'אחורה ביחס לפמור', 'החוצה (Varus)', 'פנימה (Valgus)'],
      0,
      'Anterior cruciate: מונעת תזוזה קדמית של השוקה. ה-PCL מונעת תזוזה אחורית.',
      ['femur', 'tibia'],
    ),
    quiz(
      'איזו רצועה נפגעת קודם בנקע קרסול רגיל (Inversion)?',
      ['ATFL', 'Deltoid', 'PTFL', 'רצועת הקפיץ'],
      0,
      'בהיפוך פנימה נמתחות הרצועות הלטרליות, וה-ATFL היא החלשה שבהן.',
      ['fibula', 'foot'],
    ),
    quiz(
      'מכה בצד החיצוני של הברך דוחפת אותה פנימה (Valgus). איזו רצועה נמתחת?',
      ['MCL', 'LCL', 'PCL', 'רצועת הפיקה'],
      0,
      'ב-Valgus הצד הפנימי של הברך נפתח, וה-MCL נמתח.',
      ['femur', 'tibia'],
    ),
  ],
}

const LIGAMENTS_UPPER: Lesson = {
  id: 'ligaments-upper',
  unit: U.ligaments,
  la: 'Ligamenta membri superioris',
  he: 'רצועות הכתף, המרפק ושורש כף היד',
  goal: 'מה כל רצועה ביד מחברת, מה היא מייצבת ומתי היא נפגעת.',
  steps: [
    read(
      'הכתף · Shoulder',
      [
        [
          'Ligg. glenohumeralia',
          'שלוש התעבויות בקדמת הקופסית: עליונה, אמצעית ותחתונה. התחתונה מייצבת בעיקר כשהיד מורמת ומסובבת החוצה, התנוחה של פריקה קדמית',
        ],
        ['Lig. coracohumerale', 'מזיז המקור (Coracoid) לראש הזרוע'],
        [
          'Lig. coracoacromiale',
          'בין זיז המקור לאקרומיון: יוצרת "גג" מעל ראש הזרוע. גיד ה-Supraspinatus עובר מתחתיה, ושם קורית צביטה (Impingement)',
        ],
        ['Lig. acromioclaviculare', 'מחזקת את מפרק ה-AC'],
        ['Lig. coracoclaviculare', 'שני חלקים, Conoid ו-Trapezoid: מחזיקים את הבריח למטה. נקרעים בפריקת AC קשה'],
      ],
      { focus: ['scapula', 'clavicle', 'humerus'] },
    ),
    read(
      'המרפק · Elbow',
      [
        ['UCL · Lig. collaterale ulnare', 'הצידית המדיאלית: מתנגדת ל-Valgus. נפגעת אצל זורקים'],
        ['RCL · Lig. collaterale radiale', 'הצידית הלטרלית: מתנגדת ל-Varus'],
        [
          'Lig. anulare radii',
          'הרצועה הטבעתית: עוטפת את ראש הרדיוס ומחזיקה אותו צמוד ל-Ulna בזמן סיבוב. אצל ילדים קטנים הראש יכול לחמוק ממנה במשיכה חזקה ביד (Pulled elbow)',
        ],
      ],
      { focus: ['humerus', 'radius', 'ulna'] },
    ),
    read(
      'שורש כף היד · Wrist',
      [
        [
          'Retinaculum flexorum',
          'הרצועה הרוחבית של שורש כף היד (Transverse carpal ligament): הגג של התעלה הקרפלית. בתעלה עוברים העצב המדיאני וגידי הכופפים. לחץ על העצב = Carpal tunnel syndrome',
        ],
      ],
      { focus: ['hand'] },
    ),
    quiz(
      'איזו רצועה מחזיקה את ראש הרדיוס בזמן פרונציה וסופינציה?',
      ['Annular ligament', 'UCL', 'RCL', 'Coracohumeral'],
      0,
      'הרצועה הטבעתית עוטפת את ראש הרדיוס.',
      ['radius', 'ulna'],
    ),
    quiz(
      'מה עובר בתעלה הקרפלית, מתחת ל-Flexor retinaculum?',
      ['העצב המדיאני וגידי הכופפים', 'העצב האולנרי בלבד', 'גידי הפושטים', 'העורק הרדיאלי בלבד'],
      0,
      'העצב המדיאני וגידי הכופפים. העצב האולנרי עובר מחוץ לתעלה.',
      ['hand'],
    ),
    quiz(
      'אילו רצועות נקרעות בפריקת AC קשה, מלבד רצועת ה-AC עצמה?',
      ['Coracoclavicular', 'Glenohumeral', 'Annular', 'Coracoacromial'],
      0,
      'ה-Coracoclavicular (Conoid ו-Trapezoid) מחזיקות את הבריח. כשהן נקרעות הבריח בולט למעלה.',
      ['clavicle', 'scapula'],
    ),
  ],
}

const LIGAMENTS_SPINE: Lesson = {
  id: 'ligaments-spine',
  unit: U.ligaments,
  la: 'Ligamenta columnae vertebralis',
  he: 'רצועות עמוד השדרה',
  goal: 'אילו רצועות מחזיקות את עמוד השדרה, ואיזו תנועה כל אחת מגבילה.',
  steps: [
    read(
      'לאורך גופי החוליות · Longitudinal',
      [
        ['ALL · Lig. longitudinale anterius', 'לאורך החזית של גופי החוליות והדיסקים: רחבה וחזקה, מגבילה **פשיטה**'],
        [
          'PLL · Lig. longitudinale posterius',
          'לאורך הגב של גופי החוליות, בתוך התעלה: צרה יותר, מגבילה **כפיפה**. בגלל שהיא צרה, פריצת דיסק יוצאת בדרך כלל אחורה ולצד (Posterolateral)',
        ],
      ],
      { focus: ['lumbar', 'thoracic'] },
    ),
    read(
      'מאחור · Posterior',
      [
        ['Lig. flavum', 'הרצועה הצהובה: בין הקשתות (Laminae) של חוליות שכנות. אלסטית מאוד, עוזרת לחזור מכפיפה'],
        ['Lig. interspinale', 'בין הזיזים השדרתיים'],
        ['Lig. supraspinale', 'על קצות הזיזים השדרתיים'],
        ['Lig. nuchae', 'רצועת העורף: ההמשך של ה-Supraspinale בצוואר. נאחזים בה שרירים, כמו הטרפזיוס'],
      ],
      { focus: ['cervical', 'thoracic', 'lumbar'] },
    ),
    quiz(
      'איזו רצועה מגבילה פשיטה של עמוד השדרה?',
      ['ALL (הקדמית)', 'PLL (האחורית)', 'Lig. flavum', 'Lig. supraspinale'],
      0,
      'ה-ALL נמצאת מלפנים ונמתחת כשהגב נפשט לאחור.',
      ['lumbar'],
    ),
    quiz(
      'למה פריצת דיסק יוצאת לרוב אחורה ולצד?',
      ['ה-PLL צרה ומכסה רק את המרכז', 'ה-ALL חלשה', 'אין רצועות מאחור', 'הדיסק דק יותר מלפנים'],
      0,
      'במרכז ה-PLL חוסמת, ולכן הגרעין בורח לצד שלה.',
      ['lumbar'],
    ),
    quiz(
      'איזו רצועה אלסטית במיוחד ונמצאת בין הקשתות?',
      ['Lig. flavum', 'ALL', 'PLL', 'Lig. nuchae'],
      0,
      'Flavum = צהוב, בגלל הסיבים האלסטיים.',
      ['lumbar'],
    ),
  ],
}

export const JOINT_LESSONS: Lesson[] = [
  JOINT_STRUCTURE,
  JOINTS_LOWER,
  JOINTS_UPPER,
  JOINTS_SPINE,
  JOINT_CLASSES,
  SYNOVIAL_TYPES,
  LIGAMENTS_INTRO,
  LIGAMENTS_LOWER,
  LIGAMENTS_UPPER,
  LIGAMENTS_SPINE,
]
