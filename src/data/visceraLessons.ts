import { quiz, read, U, type Lesson } from './lessonKit'

/**
 * Stage 7 of the path (user, 2026-12-18): internal organs. The 3D model has bones and muscles only, so these
 * lessons highlight the bones and muscles around each organ (ribs, diaphragm, quadratus lumborum…) to place it.
 */

const OVERVIEW: Lesson = {
  id: 'viscera-overview',
  unit: U.viscera,
  la: 'Cavitates corporis',
  he: 'חללי הגוף ומפת הבטן',
  goal: 'לדעת באיזה חלל יושב כל איבר, ואיך מחלקים את הבטן לאזורים.',
  steps: [
    read(
      'חללי הגוף · Body cavities',
      [
        ['Cavitas cranii', 'חלל הגולגולת: המוח'],
        ['Canalis vertebralis', 'התעלה בעמוד השדרה: חוט השדרה'],
        [
          'Cavitas thoracis',
          'בית החזה: שני חללי הצדר (Pleura) עם הריאות, וביניהם המיצר (Mediastinum) עם הלב, הוושט והקנה',
        ],
        ['Cavitas abdominis', 'חלל הבטן: קיבה, כבד, מעיים, טחול, לבלב וכליות'],
        ['Cavitas pelvis', 'חלל האגן: שלפוחית השתן, החלחולת ואיברי הרבייה'],
        'הסרעפת (**Diaphragma**) מפרידה בין בית החזה לבטן.',
      ],
      { focus: ['ribs', 'sternum', 'diaphragm', 'hip_bone'] },
    ),
    read('הצפק · Peritoneum', [
      'קרום דק שמצפה את דופן הבטן (Parietal) ועוטף את רוב האיברים (Visceral).',
      [
        'Retroperitoneal',
        'איברים שנמצאים מאחורי הצפק, צמודים לדופן האחורית: הכליות, הלבלב, רוב התריסריון, אבי העורקים',
      ],
    ]),
    read(
      'ארבעה רבעים · Quadrants',
      [
        'שני קווים דרך הטבור מחלקים את הבטן לארבעה רבעים:',
        ['RUQ · Right upper', 'ימני עליון: הכבד וכיס המרה'],
        ['LUQ · Left upper', 'שמאלי עליון: הקיבה והטחול'],
        ['RLQ · Right lower', 'ימני תחתון: המעי העיוור (Caecum) והתוספתן'],
        ['LLQ · Left lower', 'שמאלי תחתון: המעי הסיגמואידי'],
        'ימין ושמאל הם תמיד של המטופל.',
      ],
      { focus: ['rectus_abdominis'] },
    ),
    quiz(
      'מה מפריד בין חלל החזה לחלל הבטן?',
      ['הסרעפת (Diaphragm)', 'הצפק', 'עצם החזה', 'שריר הבטן הרוחבי'],
      0,
      'הסרעפת היא כיפה של שריר בין החזה לבטן.',
      ['diaphragm'],
    ),
    quiz(
      'באיזה רבע של הבטן נמצא הכבד?',
      ['ימני עליון (RUQ)', 'שמאלי עליון (LUQ)', 'ימני תחתון (RLQ)', 'שמאלי תחתון (LLQ)'],
      0,
      'הכבד יושב מתחת לסרעפת, בצד ימין, ומוגן בצלעות התחתונות.',
    ),
    quiz(
      'איזה איבר נמצא מאחורי הצפק (Retroperitoneal)?',
      ['הכליה', 'הקיבה', 'הטחול', 'המעי הדק (Jejunum)'],
      0,
      'הכליות צמודות לדופן הבטן האחורית, מאחורי הצפק.',
    ),
  ],
}

const THORAX: Lesson = {
  id: 'viscera-thorax',
  unit: U.viscera,
  la: 'Cor et pulmones',
  he: 'הלב והריאות',
  goal: 'מבנה הלב וזרימת הדם, מבנה הריאות, ומי מפעיל את הנשימה.',
  steps: [
    read(
      'הלב · Cor',
      [
        'הלב יושב במיצר, מאחורי עצם החזה, כשני שלישים ממנו משמאל לקו האמצע. הקודקוד (Apex) מורגש במרווח הבין-צלעי החמישי משמאל.',
        [
          'Atrium dextrum → Ventriculus dexter',
          'הצד הימני: מקבל דם דל חמצן מהגוף ושולח אותו לריאות (Pulmonary circulation)',
        ],
        [
          'Atrium sinistrum → Ventriculus sinister',
          'הצד השמאלי: מקבל דם עשיר בחמצן מהריאות ושולח אותו לכל הגוף דרך אבי העורקים (Aorta). הדופן שלו העבה ביותר',
        ],
      ],
      { focus: ['sternum', 'ribs'] },
    ),
    read('מסתמי הלב · Valves', [
      ['Valva tricuspidalis', 'המסתם התלת-צניפי: בין העלייה לחדר הימניים'],
      ['Valva trunci pulmonalis', 'בין החדר הימני לעורק הריאה'],
      ['Valva mitralis', 'המסתם הדו-צניפי: בין העלייה לחדר השמאליים'],
      ['Valva aortae', 'בין החדר השמאלי לאבי העורקים'],
    ]),
    read(
      'הריאות · Pulmones',
      [
        ['Pulmo dexter', 'הריאה הימנית: 3 אונות'],
        ['Pulmo sinister', 'הריאה השמאלית: 2 אונות, ומקום ללב (Cardiac notch)'],
        'האוויר עובר דרך הקנה (**Trachea**), מתפצל לסימפונות (**Bronchi**) ומגיע לנאדיות (**Alveoli**), ששם עובר החמצן לדם.',
        ['Pleura', 'הצדר: שתי שכבות דקות סביב כל ריאה, עם נוזל ביניהן שמאפשר לריאה להחליק בנשימה'],
      ],
      { focus: ['ribs', 'thoracic'] },
    ),
    read(
      'מי מנשים · Breathing muscles',
      [
        'בשאיפה הסרעפת מתכווצת ויורדת, והשרירים הבין-צלעיים החיצוניים מרימים את הצלעות. בית החזה גדל והאוויר נכנס.',
        'הסרעפת מעוצבבת על ידי **N. phrenicus** משורשים **C3–C5**. סימן זיכרון: "C3, 4, 5 keeps the diaphragm alive". לכן פגיעה גבוהה בחוט השדרה הצווארי מסכנת את הנשימה.',
      ],
      { focus: ['diaphragm', 'external_intercostal_muscles'] },
    ),
    quiz(
      'איזה חדר שולח דם לכל הגוף?',
      ['החדר השמאלי', 'החדר הימני', 'העלייה הימנית', 'העלייה השמאלית'],
      0,
      'החדר השמאלי שולח דם עשיר בחמצן לאבי העורקים, ולכן הדופן שלו העבה ביותר.',
    ),
    quiz('כמה אונות יש לריאה הימנית?', ['3', '2', '4', '1'], 0, 'ימין 3, שמאל 2 (הלב תופס מקום משמאל).', ['ribs']),
    quiz(
      'איזה עצב מפעיל את הסרעפת?',
      ['N. phrenicus (C3–C5)', 'N. vagus', 'Nn. intercostales (T1–T11)', 'N. accessorius'],
      0,
      'העצב הפרני, משורשים C3–C5.',
      ['diaphragm'],
    ),
  ],
}

const DIGESTIVE: Lesson = {
  id: 'viscera-digestive',
  unit: U.viscera,
  la: 'Systema digestorium',
  he: 'מערכת העיכול',
  goal: 'את הדרך של המזון מהפה עד החלחולת, ואת האיברים שעוזרים לעיכול.',
  steps: [
    read(
      'צינור העיכול · Digestive tract',
      [
        ['Oesophagus', 'הוושט: מהלוע, דרך בית החזה, עובר את הסרעפת בגובה T10 ונכנס לקיבה'],
        ['Gaster', 'הקיבה: ברבע השמאלי העליון, מתחת לסרעפת'],
        [
          'Intestinum tenue',
          'המעי הדק, כמה מטרים: התריסריון (Duodenum, כ-25 ס"מ), ה-Jejunum וה-Ileum. כאן נספג רוב המזון',
        ],
        [
          'Intestinum crassum',
          'המעי הגס: Caecum עם התוספתן (Appendix), המעי העולה, הרוחבי, היורד והסיגמואידי, ואז החלחולת (Rectum). כאן נספגים מים',
        ],
      ],
      { focus: ['diaphragm', 'rectus_abdominis'] },
    ),
    read(
      'איברי עזר · Accessory organs',
      [
        ['Hepar', 'הכבד: האיבר הפנימי הגדול בגוף, ברבע הימני העליון מתחת לצלעות. מייצר מרה, מפרק רעלים ומאחסן אנרגיה'],
        ['Vesica biliaris', 'כיס המרה: מתחת לכבד, אוגר מרה ומפריש אותה לתריסריון אחרי ארוחה שומנית'],
        ['Pancreas', 'הלבלב: מאחורי הקיבה. מפריש אנזימי עיכול לתריסריון, ואינסולין וגלוקגון לדם'],
        [
          'Splen',
          'הטחול: ברבע השמאלי העליון, מאחורי צלעות 9–11. שייך למערכת החיסון ומפרק כדוריות אדומות ישנות. נקרע בקלות במכה בצלעות השמאליות התחתונות',
        ],
      ],
      { focus: ['ribs'] },
    ),
    read(
      'התוספתן · Appendix',
      ['נקודת **McBurney**: שליש מהדרך מה-ASIS הימני לטבור. כאב שם הוא סימן קלאסי לדלקת תוספתן.'],
      { focus: ['hip_bone'] },
    ),
    quiz(
      'באיזה גובה עובר הוושט את הסרעפת?',
      ['T10', 'C7', 'L3', 'T4'],
      0,
      'הפתח של הוושט בסרעפת (Oesophageal hiatus) נמצא בגובה T10.',
      ['diaphragm', 'thoracic'],
    ),
    quiz(
      'איזה איבר מפריש אינסולין?',
      ['הלבלב (Pancreas)', 'הכבד (Hepar)', 'כיס המרה', 'הטחול'],
      0,
      'הלבלב מפריש גם אנזימי עיכול וגם הורמונים: אינסולין וגלוקגון.',
    ),
    quiz(
      'איפה נספג רוב המזון?',
      ['במעי הדק', 'בקיבה', 'במעי הגס', 'בוושט'],
      0,
      'המעי הדק ארוך ומקופל, עם שטח פנים ענק. במעי הגס נספגים בעיקר מים.',
    ),
  ],
}

const URINARY: Lesson = {
  id: 'viscera-urinary',
  unit: U.viscera,
  la: 'Systema urinarium',
  he: 'הכליות ודרכי השתן',
  goal: 'איפה הכליות יושבות, ליד אילו שרירים, ואיך השתן יוצא מהגוף.',
  steps: [
    read(
      'הכליות · Renes',
      [
        'שתי הכליות יושבות על הדופן האחורית של הבטן, בערך בגובה **T12–L3**, מאחורי הצפק. הימנית נמוכה מעט מהשמאלית, כי הכבד דוחף אותה למטה.',
        'מאחוריהן יש שרירים שכבר הכרתם: **Psoas major** מצד פנים ו-**Quadratus lumborum** מאחור. הצלע ה-12 עוברת מאחורי החלק העליון שלהן.',
        ['Glandula suprarenalis', 'בלוטת יותרת הכליה: על הקוטב העליון של כל כליה. מפרישה אדרנלין וקורטיזול'],
      ],
      { focus: ['quadratus_lumborum', 'iliopsoas', 'lumbar', 'ribs'] },
    ),
    read(
      'דרכי השתן · Urinary tract',
      [
        ['Ureter', 'השופכן: צינור מכל כליה, יורד לאורך ה-Psoas לאגן'],
        ['Vesica urinaria', 'שלפוחית השתן: באגן, מאחורי ה-Symphysis pubica'],
        ['Urethra', 'השופכה: מהשלפוחית החוצה'],
        'שרירי רצפת האגן תומכים בשלפוחית ועוזרים לשלוט בהטלת השתן.',
      ],
      { focus: ['hip_bone', 'sacrum'] },
    ),
    quiz(
      'באיזה גובה יושבות הכליות?',
      ['בערך T12–L3', 'C7–T2', 'L4–S1', 'T4–T8'],
      0,
      'על הדופן האחורית, בין הצלע ה-12 לחוליות המותן העליונות.',
      ['lumbar'],
    ),
    quiz(
      'למה הכליה הימנית נמוכה מהשמאלית?',
      ['הכבד מעליה דוחף אותה למטה', 'הלב לוחץ עליה', 'ה-Psoas הימני גדול יותר', 'היא לא נמוכה יותר'],
      0,
      'הכבד הגדול נמצא בצד ימין, מעל הכליה הימנית.',
    ),
    quiz(
      'איזה שריר נמצא ממש מאחורי הכליה?',
      ['Quadratus lumborum', 'Rectus abdominis', 'Gluteus maximus', 'Latissimus dorsi'],
      0,
      'הכליה יושבת על ה-Quadratus lumborum וה-Psoas. לכן כאב כליה מורגש לפעמים כמו כאב גב.',
      ['quadratus_lumborum'],
    ),
  ],
}

const NERVOUS: Lesson = {
  id: 'viscera-nervous',
  unit: U.viscera,
  la: 'Systema nervosum',
  he: 'המוח, חוט השדרה והעצבים',
  goal: 'להבין מאיפה יוצאים העצבים שמעצבבים את השרירים.',
  steps: [
    read(
      'מערכת העצבים · Nervous system',
      [
        ['Systema nervosum centrale', 'מערכת העצבים המרכזית: המוח (Encephalon) וחוט השדרה (Medulla spinalis)'],
        ['Systema nervosum periphericum', 'ההיקפית: העצבים שיוצאים מהם אל השרירים, העור והאיברים'],
      ],
      { focus: ['skull', 'cervical', 'thoracic', 'lumbar'] },
    ),
    read(
      'חוט השדרה · Medulla spinalis',
      [
        'חוט השדרה נגמר אצל מבוגרים בגובה **L1–L2**. מתחת לזה ממשיכים רק שורשי עצבים, שנראים כמו זנב סוס (**Cauda equina**).',
        '**31 זוגות עצבי שדרה**: 8 צוואריים, 12 חזיים, 5 מותניים, 5 עצתיים ו-1 זנבי. שימו לב: 8 עצבים צוואריים אבל רק 7 חוליות.',
      ],
      { focus: ['lumbar', 'sacrum'] },
    ),
    read('מקלעות · Plexuses', [
      'השורשים מתחברים ל"מקלעות" שמהן יוצאים העצבים לשרירים. את השמות האלה תראו בעצבוב של כל שריר:',
      ['Plexus cervicalis (C1–C4)', 'הצוואר, וגם N. phrenicus לסרעפת (C3–C5)'],
      ['Plexus brachialis (C5–T1)', 'כל היד: Axillary, Musculocutaneous, Radial, Median, Ulnar'],
      ['Plexus lumbalis (L1–L4)', 'קדמת הירך ופנים הירך: Femoral, Obturator'],
      ['Plexus sacralis (L4–S4)', 'העכוז, אחורי הירך והשוק: Sciatic, Tibial, Fibular, Gluteal'],
    ]),
    quiz(
      'באיזה גובה נגמר חוט השדרה אצל מבוגר?',
      ['L1–L2', 'C7', 'T12', 'S1'],
      0,
      'מתחת לזה יש רק את ה-Cauda equina. לכן דיקור מותני נעשה נמוך יותר, בגובה L3–L5.',
      ['lumbar'],
    ),
    quiz(
      'מאיזו מקלעת יוצא ה-N. femoralis, שמעצבב את הארבע-ראשי?',
      ['Plexus lumbalis', 'Plexus sacralis', 'Plexus brachialis', 'Plexus cervicalis'],
      0,
      'ה-Femoral nerve יוצא מהמקלעת המותנית (L2–L4).',
      ['rectus_femoris'],
    ),
    quiz(
      'כמה זוגות של עצבי שדרה צוואריים יש?',
      ['8', '7', '12', '5'],
      0,
      '7 חוליות צוואר אבל 8 עצבים: C1 יוצא מעל חוליה C1, ו-C8 יוצא מתחת ל-C7.',
      ['cervical'],
    ),
  ],
}

export const VISCERA_LESSONS: Lesson[] = [OVERVIEW, THORAX, DIGESTIVE, URINARY, NERVOUS]
