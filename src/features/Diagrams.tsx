import type { ReactNode } from 'react'
import type { DiagramId } from '../data/lessonKit'

/**
 * Small labelled drawings for the biomechanics and assessment lessons. They show what the 3D model can't:
 * force vectors, moment arms, levers, roll and glide, the line of gravity and the gait cycle. Effort and
 * muscle forces are drawn in the accent blue, loads and gravity in orange (the model's highlight colour).
 */

const FG = 'var(--fg)'
const MUTED = 'var(--muted)'
const ACC = 'var(--accent)'
const LOAD = '#e8842a'

function Frame({ caption, children, h = 170 }: { caption: string; children: ReactNode; h?: number }) {
  return (
    <figure className="rounded-lg border border-line bg-surface-2/50 p-2">
      <svg viewBox={`0 0 320 ${h}`} className="w-full" role="img" aria-label={caption} direction="ltr">
        <defs>
          {[
            ['acc', ACC],
            ['load', LOAD],
            ['fg', FG],
          ].map(([id, c]) => (
            <marker
              key={id}
              id={`arrow-${id}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 0 L10 5 L0 10 z" fill={c} />
            </marker>
          ))}
        </defs>
        <g fontFamily="var(--font-sans)" fontSize="11" fill={FG}>
          {children}
        </g>
      </svg>
      <figcaption className="mt-1 text-xs text-muted">{caption}</figcaption>
    </figure>
  )
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  c = 'acc',
  w = 2.5,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  c?: 'acc' | 'load' | 'fg'
  w?: number
}) {
  const color = c === 'acc' ? ACC : c === 'load' ? LOAD : FG
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} markerEnd={`url(#arrow-${c})`} />
}

function Fulcrum({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y} L${x - 11} ${y + 18} L${x + 11} ${y + 18} z`} fill={MUTED} />
}

function MomentArm() {
  return (
    <Frame caption="המרפק ב-90°: כוח הביספס (כחול) כמעט ניצב לאמה, ולכן זרוע המומנט d הכי ארוכה והמומנט הכי גדול.">
      {/* humerus and forearm */}
      <line x1="80" y1="25" x2="80" y2="115" stroke={FG} strokeWidth="7" strokeLinecap="round" opacity="0.35" />
      <line x1="80" y1="115" x2="270" y2="115" stroke={FG} strokeWidth="7" strokeLinecap="round" opacity="0.35" />
      <circle cx="80" cy="115" r="6" fill="none" stroke={FG} strokeWidth="2" />
      <text x="40" y="140">
        axis
      </text>
      <text x="86" y="22">
        humerus
      </text>
      <text x="200" y="134">
        forearm
      </text>
      {/* biceps line of action */}
      <Arrow x1={118} y1={115} x2={118} y2={38} />
      <text x="124" y="52" fill={ACC} fontWeight="700">
        F (biceps)
      </text>
      {/* moment arm */}
      <line x1="80" y1="100" x2="118" y2="100" stroke={ACC} strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="92" y="95" fill={ACC} fontWeight="700">
        d
      </text>
      {/* load */}
      <Arrow x1={262} y1={115} x2={262} y2={160} c="load" />
      <text x="232" y="160" fill={LOAD} fontWeight="700">
        W
      </text>
      <text x="180" y="40" fontSize="15" fontWeight="700">
        τ = F × d
      </text>
      <text x="180" y="58" fill={MUTED}>
        d ⟂ line of action
      </text>
    </Frame>
  )
}

function Lever({ cls }: { cls: 1 | 2 | 3 }) {
  // positions along the bar (x) of fulcrum, effort and load
  const pos = { 1: { f: 160, e: 50, l: 270 }, 2: { f: 40, e: 280, l: 160 }, 3: { f: 40, e: 120, l: 280 } }[cls]
  const effortUp = cls !== 1
  const ex = {
    1: ['Class 1 · Atlanto-occipital', 'הציר באמצע: פושטי הצוואר מול משקל הראש'],
    2: ['Class 2 · Heel raise (classic example)', 'העומס באמצע: יתרון מכני גדול מ-1, כוח על חשבון טווח'],
    3: ['Class 3 · Elbow flexion', 'המאמץ באמצע: יתרון מכני קטן מ-1, טווח ומהירות על חשבון כוח'],
  }[cls]
  return (
    <Frame caption={ex[1]} h={150}>
      <text x="10" y="18" fontWeight="700">
        {ex[0]}
      </text>
      <line x1="25" y1="80" x2="295" y2="80" stroke={FG} strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      <Fulcrum x={pos.f} y={83} />
      <text x={pos.f - 4} y={118} fill={MUTED}>
        A
      </text>
      {effortUp ? <Arrow x1={pos.e} y1={128} x2={pos.e} y2={86} /> : <Arrow x1={pos.e} y1={32} x2={pos.e} y2={74} />}
      <text x={pos.e + 6} y={effortUp ? 125 : 42} fill={ACC} fontWeight="700">
        E
      </text>
      <Arrow x1={pos.l} y1={86} x2={pos.l} y2={128} c="load" />
      <text x={pos.l + 6} y={125} fill={LOAD} fontWeight="700">
        R
      </text>
      <text x="10" y="145" fill={MUTED} fontSize="10">
        A = axis · E = effort (muscle) · R = resistance (load)
      </text>
    </Frame>
  )
}

function LengthTension() {
  return (
    <Frame caption="השריר מפיק הכי הרבה כוח באורך בינוני. מקוצר מאוד (אי-ספיקה אקטיבית) או מתוח מאוד, הכוח יורד.">
      <line x1="40" y1="140" x2="300" y2="140" stroke={FG} strokeWidth="1.5" markerEnd="url(#arrow-fg)" />
      <line x1="40" y1="140" x2="40" y2="15" stroke={FG} strokeWidth="1.5" markerEnd="url(#arrow-fg)" />
      <text x="8" y="12">
        Force
      </text>
      <text x="230" y="158">
        Muscle length
      </text>
      <path d="M50 132 C 110 132, 120 30, 165 30 S 230 128, 290 132" fill="none" stroke={ACC} strokeWidth="3" />
      <line x1="165" y1="30" x2="165" y2="140" stroke={MUTED} strokeDasharray="4 3" />
      <text x="140" y="24" fill={ACC} fontWeight="700">
        optimal
      </text>
      <text x="48" y="120" fill={LOAD}>
        short
      </text>
      <text x="262" y="120" fill={LOAD}>
        long
      </text>
    </Frame>
  )
}

function Chains() {
  const seg = (pts: [number, number][]) => (
    <>
      <polyline
        points={pts.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={FG}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.5"
      />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.5" fill="var(--surface)" stroke={FG} strokeWidth="2" />
      ))}
    </>
  )
  return (
    <Frame caption="שרשרת פתוחה: הקצה הרחוק חופשי (פשיטת ברך בישיבה). שרשרת סגורה: הקצה הרחוק קבוע ותנועה במפרק אחד מזיזה את כולם (סקוואט).">
      <text x="20" y="18" fontWeight="700">
        Open chain (OKC)
      </text>
      {seg([
        [40, 50],
        [90, 95],
        [150, 95],
      ])}
      <rect x="22" y="36" width="10" height="28" fill={MUTED} />
      <Arrow x1={150} y1={95} x2={140} y2={55} />
      <text x="70" y="130" fill={MUTED}>
        distal end free
      </text>
      <text x="185" y="18" fontWeight="700">
        Closed chain (CKC)
      </text>
      {seg([
        [215, 40],
        [270, 85],
        [235, 135],
      ])}
      <line x1="200" y1="141" x2="300" y2="141" stroke={MUTED} strokeWidth="3" />
      {[205, 220, 235, 250, 265, 280, 295].map((x) => (
        <line key={x} x1={x} y1="143" x2={x - 7} y2="152" stroke={MUTED} />
      ))}
      <Arrow x1={215} y1={40} x2={215} y2={70} />
      <text x="200" y="166" fill={MUTED}>
        distal end fixed
      </text>
    </Frame>
  )
}

function RollGlide() {
  return (
    <Frame caption="קמור על קעור: גלגול והחלקה בכיוונים הפוכים (ראש הזרוע בהרחקה: מתגלגל למעלה, מחליק למטה). קעור על קמור: באותו כיוון (השוקה בפשיטת ברך בשרשרת פתוחה: קדימה).">
      <text x="10" y="16" fontWeight="700">
        Convex on concave
      </text>
      <path d="M40 40 Q 20 90 40 140" fill="none" stroke={MUTED} strokeWidth="6" />
      <circle cx="78" cy="90" r="38" fill="none" stroke={FG} strokeWidth="3" opacity="0.6" />
      <text x="60" y="94" fill={MUTED}>
        humerus
      </text>
      <path d="M118 70 A 40 40 0 0 0 100 48" fill="none" stroke={ACC} strokeWidth="2.5" markerEnd="url(#arrow-acc)" />
      <text x="118" y="56" fill={ACC} fontWeight="700">
        roll ↑
      </text>
      <Arrow x1={52} y1={70} x2={52} y2={118} c="load" />
      <text x="2" y="160" fill={LOAD} fontWeight="700">
        glide ↓ (opposite)
      </text>

      <text x="180" y="16" fontWeight="700">
        Concave on convex
      </text>
      <circle cx="240" cy="62" r="36" fill="none" stroke={MUTED} strokeWidth="5" />
      <text x="222" y="60" fill={MUTED}>
        femur
      </text>
      <path d="M200 102 Q 240 112 280 102" fill="none" stroke={FG} strokeWidth="6" opacity="0.6" />
      <text x="225" y="130" fill={MUTED}>
        tibia
      </text>
      <Arrow x1={232} y1={118} x2={290} y2={118} />
      <Arrow x1={232} y1={146} x2={290} y2={146} c="load" />
      <text x="178" y="140" fill={ACC} fontWeight="700">
        roll
      </text>
      <text x="178" y="160" fill={LOAD} fontWeight="700">
        glide (same)
      </text>
    </Frame>
  )
}

function PlumbLine() {
  // side view, facing left: anterior is to the left
  const pts: { y: number; dx: number; la: string }[] = [
    { y: 30, dx: 0, la: 'Ear (meatus acusticus ext.)' },
    { y: 58, dx: 0, la: 'Acromion' },
    { y: 104, dx: -6, la: 'Hip: line just posterior' },
    { y: 140, dx: 7, la: 'Knee: line just anterior' },
    { y: 176, dx: 9, la: 'Lateral malleolus: line anterior' },
  ]
  const x = 110
  return (
    <Frame
      h={205}
      caption="יציבה אידאלית מהצד: קו הכובד עובר דרך האוזן והאקרומיון, מעט מאחורי ציר הירך, מעט לפני ציר הברך ולפני הקרסול החיצוני."
    >
      <circle cx={x} cy={22} r="13" fill="none" stroke={FG} strokeWidth="2" opacity="0.5" />
      <polyline
        points={pts.map((p) => `${x + p.dx},${p.y}`).join(' ')}
        fill="none"
        stroke={FG}
        strokeWidth="5"
        opacity="0.35"
        strokeLinecap="round"
      />
      <line x1={x} y1="6" x2={x} y2="196" stroke={LOAD} strokeWidth="2" strokeDasharray="6 4" />
      {pts.map((p) => (
        <g key={p.la}>
          <circle cx={x + p.dx} cy={p.y} r="4" fill={ACC} />
          <text x={x + 22} y={p.y + 4}>
            {p.la}
          </text>
        </g>
      ))}
      <line x1="60" y1="196" x2="160" y2="196" stroke={MUTED} strokeWidth="3" />
      <text x="4" y="110" fill={MUTED}>
        ← anterior
      </text>
    </Frame>
  )
}

function GaitCycle() {
  const X = (pc: number) => 15 + pc * 2.9
  const phases: [number, number, string][] = [
    [0, 2, 'IC'],
    [2, 10, 'LR'],
    [10, 30, 'MSt'],
    [30, 50, 'TSt'],
    [50, 60, 'PSw'],
    [60, 73, 'ISw'],
    [73, 87, 'MSw'],
    [87, 100, 'TSw'],
  ]
  return (
    <Frame
      h={150}
      caption="מחזור הליכה של רגל אחת, ממגע עקב למגע עקב: עמידה כ-60%, תנופה כ-40%. בפסים הכתומים שתי הרגליים על הקרקע (תמיכה כפולה)."
    >
      <rect x={X(0)} y="40" width={X(60) - X(0)} height="26" fill={ACC} opacity="0.85" />
      <rect x={X(60)} y="40" width={X(100) - X(60)} height="26" fill={MUTED} opacity="0.35" />
      <text x={X(22)} y="32" fill={ACC} fontWeight="700">
        Stance ~60%
      </text>
      <text x={X(70)} y="32" fill={MUTED} fontWeight="700">
        Swing ~40%
      </text>
      {[
        [0, 10],
        [50, 60],
      ].map(([a, b]) => (
        <rect key={a} x={X(a)} y="70" width={X(b) - X(a)} height="8" fill={LOAD} />
      ))}
      <text x={X(0)} y="92" fill={LOAD} fontSize="10">
        double support
      </text>
      {phases.map(([a, b, n]) => (
        <g key={n}>
          <line x1={X(a)} y1="40" x2={X(a)} y2="66" stroke="var(--surface)" strokeWidth="1.5" />
          <text x={(X(a) + X(b)) / 2} y="118" textAnchor="middle" fontSize="10" fontWeight="700">
            {n}
          </text>
        </g>
      ))}
      {[0, 60, 100].map((p) => (
        <text key={p} x={X(p)} y="138" textAnchor="middle" fill={MUTED} fontSize="10">
          {p}%
        </text>
      ))}
    </Frame>
  )
}

function Goniometer() {
  const ax = 150
  const ay = 125
  // humerus to the right; the extended forearm would point left (0°). At 120° of flexion it points 60° above the humerus.
  const r = (deg: number) => (deg * Math.PI) / 180
  const L = 120
  const fx = ax + L * Math.cos(r(60))
  const fy = ay - L * Math.sin(r(60))
  const R = 36
  return (
    <Frame
      h={160}
      caption="מדידת כפיפת מרפק: ציר הגוניומטר על האפיקונדיל הלטרלי, הזרוע הקבועה לאורך ה-Humerus, הזרוע הנעה לאורך ה-Radius. נמדד מהמנח הפשוט (0°). טווח תקין: 0–150°."
    >
      <line x1={ax} y1={ay} x2="305" y2={ay} stroke={FG} strokeWidth="6" opacity="0.35" strokeLinecap="round" />
      <text x="178" y={ay + 22} fill={MUTED}>
        stationary arm (humerus)
      </text>
      <line x1={ax} y1={ay} x2="25" y2={ay} stroke={MUTED} strokeWidth="1.5" strokeDasharray="5 4" />
      <text x="18" y={ay - 8} fill={MUTED}>
        0° (extension)
      </text>
      <line x1={ax} y1={ay} x2={fx} y2={fy} stroke={ACC} strokeWidth="4" strokeLinecap="round" />
      <text x={fx - 40} y={fy - 6} fill={ACC} fontWeight="700">
        moving arm (radius)
      </text>
      <path
        d={`M ${ax - R} ${ay} A ${R} ${R} 0 0 1 ${ax + R * Math.cos(r(60))} ${ay - R * Math.sin(r(60))}`}
        fill="none"
        stroke={LOAD}
        strokeWidth="2.5"
        markerEnd="url(#arrow-load)"
      />
      <text x={ax - 62} y={ay - 40} fill={LOAD} fontWeight="700" fontSize="14">
        120°
      </text>
      <circle cx={ax} cy={ay} r="7" fill="var(--surface)" stroke={FG} strokeWidth="2.5" />
      <text x={ax - 138} y={ay + 22} fill={MUTED}>
        axis: lat. epicondyle
      </text>
    </Frame>
  )
}

function Icf() {
  const box = (x: number, y: number, w: number, t: string, sub: string, c = FG) => (
    <g>
      <rect x={x} y={y} width={w} height="34" rx="6" fill="var(--surface)" stroke={c} strokeWidth="1.5" />
      <text x={x + w / 2} y={y + 15} textAnchor="middle" fontWeight="700" fontSize="10" fill={c}>
        {t}
      </text>
      <text x={x + w / 2} y={y + 28} textAnchor="middle" fontSize="9" fill={MUTED}>
        {sub}
      </text>
    </g>
  )
  return (
    <Frame
      h={175}
      caption="מודל ICF: המצב הרפואי משפיע על מבנה ותפקוד הגוף, על פעילות ועל השתתפות, וכולם מושפעים מגורמי סביבה ואישיים. החיצים הולכים לשני הכיוונים."
    >
      {box(85, 6, 150, 'Health condition', 'e.g. ACL rupture')}
      {box(4, 68, 100, 'Body function', 'impairment: ROM ↓')}
      {box(110, 68, 100, 'Activity', 'limitation: stairs')}
      {box(216, 68, 100, 'Participation', 'restriction: sport')}
      {box(30, 132, 120, 'Environmental', 'stairs at home', ACC)}
      {box(170, 132, 120, 'Personal', 'age, motivation', ACC)}
      <line x1="160" y1="40" x2="160" y2="68" stroke={MUTED} />
      <line x1="104" y1="85" x2="110" y2="85" stroke={MUTED} />
      <line x1="210" y1="85" x2="216" y2="85" stroke={MUTED} />
      <line x1="90" y1="132" x2="140" y2="102" stroke={MUTED} />
      <line x1="230" y1="132" x2="180" y2="102" stroke={MUTED} />
    </Frame>
  )
}

export function Diagram({ id }: { id: DiagramId }) {
  switch (id) {
    case 'momentArm':
      return <MomentArm />
    case 'lever1':
      return <Lever cls={1} />
    case 'lever2':
      return <Lever cls={2} />
    case 'lever3':
      return <Lever cls={3} />
    case 'lengthTension':
      return <LengthTension />
    case 'chains':
      return <Chains />
    case 'rollGlide':
      return <RollGlide />
    case 'plumbLine':
      return <PlumbLine />
    case 'gaitCycle':
      return <GaitCycle />
    case 'goniometer':
      return <Goniometer />
    case 'icf':
      return <Icf />
  }
}
