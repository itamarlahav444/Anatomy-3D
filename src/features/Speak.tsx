import { SpeakerIcon } from './Icons'
import { useEffect, useState } from 'react'

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
const VOICE_KEY = 'anatomy3d-voice'

/** iOS/macOS novelty voices: fun, but unusable for names. */
const NOVELTY =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley)\b/i
/** Voices that sound natural reading anatomical Latin, best first. */
const GOOD = [
  'daniel',
  'serena',
  'arthur',
  'kate',
  'oliver',
  'martha',
  'google uk english',
  'samantha',
  'ava',
  'allison',
  'karen',
  'moira',
]

let voices: SpeechSynthesisVoice[] = []
const listeners = new Set<() => void>()
function loadVoices() {
  voices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('en') && !NOVELTY.test(v.name))
  listeners.forEach((f) => f())
}
if (canSpeak) {
  loadVoices()
  // iOS and Chrome fill the voice list asynchronously
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
}

function score(v: SpeechSynthesisVoice) {
  const name = v.name.toLowerCase()
  const lang = v.lang.replace('_', '-')
  let s = 0
  if (/premium/.test(name)) s += 40
  else if (/enhanced|neural|natural/.test(name)) s += 30
  const i = GOOD.findIndex((g) => name.includes(g))
  if (i >= 0) s += 20 - i
  if (lang === 'en-GB') s += 10
  else if (lang === 'en-US') s += 6
  if (v.localService) s += 2
  return s
}

function storedVoice() {
  try {
    return localStorage.getItem(VOICE_KEY) ?? ''
  } catch {
    return ''
  }
}

/** The user's chosen voice, else the best-sounding English voice on the device. */
function pickVoice() {
  const chosen = storedVoice()
  return voices.find((v) => v.voiceURI === chosen) ?? [...voices].sort((a, b) => score(b) - score(a))[0] ?? null
}

/**
 * Respellings that make English voices say anatomical Latin the way it is taught
 * (anglicized academic pronunciation). Long compounds are split into their parts so they
 * are read as known words instead of being mumbled through.
 */
const SAY: Record<string, string> = {
  musculus: 'musculus',
  sternocleidomastoideus: 'sterno-klydo-mastoy-deeus',
  pterygoideus: 'terry-goy-deeus',
  deltoideus: 'deltoy-deeus',
  rhomboideus: 'romboy-deeus',
  thyrohyoideus: 'thyro-high-oydeeus',
  stylohyoideus: 'stylo-high-oydeeus',
  mylohyoideus: 'mylo-high-oydeeus',
  geniohyoideus: 'jeenio-high-oydeeus',
  omohyoideus: 'omo-high-oydeeus',
  sternohyoideus: 'sterno-high-oydeeus',
  sternothyroideus: 'sterno-thy-roydeeus',
  hyoideum: 'high-oydeeum',
  digastricus: 'die-gastricus',
  iliopsoas: 'ilio-so-as',
  psoas: 'so-as',
  gastrocnemius: 'gastrok-neemeeus',
  soleus: 'soleeus',
  gluteus: 'glooteeus',
  glutei: 'glootee-eye',
  peroneus: 'perro-neeus',
  anconeus: 'ankoh-neeus',
  popliteus: 'popli-teeus',
  pectineus: 'pekti-neeus',
  teres: 'tereez',
  obliquus: 'obleekwus',
  brachii: 'braykee-eye',
  brachialis: 'braykee-aalis',
  brachioradialis: 'braykeeo-raydee-aalis',
  coracobrachialis: 'koraco-braykee-aalis',
  antebrachii: 'antee-braykee-eye',
  digitorum: 'dijji-torum',
  digiti: 'dijjitee',
  pollicis: 'pollisis',
  hallucis: 'hallusis',
  indicis: 'indisis',
  lumbricales: 'lumbri-kay-leez',
  interossei: 'inter-ossee-eye',
  piriformis: 'pirri-formis',
  gracilis: 'grassilis',
  semitendinosus: 'semmy-tendi-nosus',
  semimembranosus: 'semmy-membra-nosus',
  semispinalis: 'semmy-spinalis',
  supraspinatus: 'supra-spinatus',
  infraspinatus: 'infra-spinatus',
  subscapularis: 'sub-scapularis',
  subclavius: 'sub-clayveeus',
  multifidus: 'multi-fidus',
  iliocostalis: 'ilio-costalis',
  scapulae: 'scapulee',
  coxae: 'coxee',
  fasciae: 'fashee-ee',
  latae: 'laytee',
  vertebrae: 'vertebray',
  costae: 'costee',
  buccinator: 'buxinator',
  zygomaticus: 'zygo-matticus',
  procerus: 'prosseerus',
  supercilii: 'super-sillee-eye',
  labii: 'laybee-eye',
  alaeque: 'aleekway',
  nasi: 'naysee',
  occipitofrontalis: 'oxippito-frontalis',
  temporoparietalis: 'temporo-pariyeh-taalis',
  masseter: 'masseeter',
  scaleni: 'scaleenee',
  intercostales: 'inter-costaaleez',
  interspinales: 'inter-spinaaleez',
  intertransversarii: 'inter-transver-sairee-eye',
  levatores: 'leva-toreez',
  rotatores: 'rota-toreez',
  palmares: 'pal-maareez',
  dorsales: 'dor-saaleez',
  costales: 'cos-taaleez',
  cervicales: 'servi-kaaleez',
  lumbales: 'lum-baaleez',
  adductores: 'adduc-toreez',
  flexores: 'flex-oreez',
  ischiocrurales: 'iskio-kroo-raaleez',
  tertius: 'tershus',
  proprii: 'propree-eye',
  cruris: 'krooris',
  pedis: 'peddis',
}

function sayable(text: string) {
  return text
    .replace(/\([^)]*\)/g, ' ') // "(manus)", "(peroneus)": alternates, not part of the name
    .replace(/\bMm?\.\s/g, 'Musculus ')
    .replace(/&/g, ' and ')
    .replace(/[→/·]/g, ', ')
    .replace(/[A-Za-z]+/g, (w) => {
      const r = SAY[w.toLowerCase()]
      return r ? (w[0] === w[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r) : w
    })
    .replace(/\s+/g, ' ')
    .trim()
}

export function speakLatin(text: string, onEnd?: () => void) {
  if (!canSpeak) return
  const s = window.speechSynthesis
  s.cancel()
  const u = new SpeechSynthesisUtterance(sayable(text))
  const v = pickVoice()
  if (v) u.voice = v
  u.lang = v?.lang ?? 'en-GB'
  u.rate = 0.85
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  s.speak(u)
}

/** Speaker button that reads a Latin name aloud. */
export function SpeakButton({ text, className = '' }: { text: string; className?: string }) {
  const [on, setOn] = useState(false)
  if (!canSpeak) return null
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        setOn(true)
        speakLatin(text, () => setOn(false))
      }}
      aria-label={`השמעת השם: ${text}`}
      title="השמעה"
      className={`inline-grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/10 text-accent transition hover:bg-accent/20 ${on ? 'animate-pulse bg-accent/25' : ''} ${className}`}
    >
      <SpeakerIcon />
    </button>
  )
}

const isApple = typeof navigator !== 'undefined' && /iPhone|iPad|Macintosh/.test(navigator.userAgent)

/** Settings section: pick the reading voice and hear a sample. */
export function VoiceSettings() {
  const [, bump] = useState(0)
  const [chosen, setChosen] = useState(storedVoice)
  useEffect(() => {
    const f = () => bump((n) => n + 1)
    listeners.add(f)
    return () => void listeners.delete(f)
  }, [])
  if (!canSpeak) return null
  const sorted = [...voices].sort((a, b) => score(b) - score(a))
  const current = pickVoice()
  const hasGood = sorted.some((v) => score(v) >= 30)
  return (
    <div>
      <span className="mb-1.5 block text-xs font-bold">קול להקראת השמות</span>
      <div className="flex gap-1.5">
        <select
          value={current?.voiceURI ?? ''}
          onChange={(e) => {
            setChosen(e.target.value)
            try {
              localStorage.setItem(VOICE_KEY, e.target.value)
            } catch {
              /* private mode: keep it for this visit only */
            }
            speakLatin('Musculus sternocleidomastoideus')
          }}
          dir="ltr"
          className="min-h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 text-base md:text-xs"
          data-chosen={chosen}
        >
          {sorted.length === 0 && <option value="">Default</option>}
          {sorted.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang.replace('_', '-')})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => speakLatin('Musculus gluteus maximus. Musculus pterygoideus lateralis.')}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium"
        >
          <SpeakerIcon size={15} /> בדיקה
        </button>
      </div>
      {isApple && !hasGood && (
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          לקול טבעי יותר באייפון: הגדרות ← נגישות ← תוכן מוקרא ← קולות ← אנגלית, והורידו קול משופר (<bdi>Enhanced</bdi>)
          או פרימיום, למשל <bdi>Daniel</bdi> או <bdi>Serena</bdi>. אחרי ההורדה סגרו ופתחו את האפליקציה ובחרו אותו כאן.
        </p>
      )}
    </div>
  )
}
