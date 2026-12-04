import { useEffect, useState } from 'react'

/**
 * Real human pronunciations, no synthetic voices.
 * Recordings come from Wikimedia Commons (Lingua Libre and Wiktionary recordings, free licences),
 * looked up live from the user's device. When Commons has no recording of the name,
 * we link to Forvo, where people record words, instead of reading it with a computer voice.
 */

interface Recording {
  url: string
  credit: string
}

const API = 'https://commons.wikimedia.org/w/api.php'
const CACHE_KEY = 'anatomy3d-recordings-v1'
const memo = new Map<string, Recording | null>()
const pending = new Map<string, Promise<Recording | null>>()

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) for (const [k, v] of Object.entries(JSON.parse(raw) as Record<string, Recording | null>)) memo.set(k, v)
  } catch {
    /* no storage: look up again next visit */
  }
}
function saveCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(memo)))
  } catch {
    /* ignore */
  }
}
if (typeof window !== 'undefined') loadCache()

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[_\-–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** The spoken word in a Commons pronunciation file name, with its language, or null for other audio. */
function parseTitle(title: string): { lang: string; word: string; speakerPrefix: boolean } | null {
  // Lingua Libre: "LL-Q1860 (eng)-<speaker>-<word>.wav"; speaker names may contain hyphens
  const ll = /^File:LL-Q\d+ \(([a-z]{2,3})\)-(.+)\.(wav|ogg|oga|mp3|flac|opus|webm)$/i.exec(title)
  if (ll) return { lang: ll[1].toLowerCase(), word: ll[2], speakerPrefix: true }
  const wk = /^File:(en|la)(?:-(?:us|uk|gb|au|ca|nz|ie|ecl|cls|eccl))?-(.+)\.(ogg|oga|wav|mp3|flac|opus|webm)$/i.exec(
    title,
  )
  if (wk) return { lang: wk[1].toLowerCase() === 'la' ? 'lat' : 'eng', word: wk[2], speakerPrefix: false }
  return null
}

const stripTags = (s = '') =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()

interface Page {
  title: string
  imageinfo?: { url: string; extmetadata?: Record<string, { value: string }> }[]
}

async function searchCommons(term: string): Promise<Recording | null> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '30',
    gsrsearch: `intitle:"${term}" filetype:audio`,
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiextmetadatafilter: 'Artist|LicenseShortName',
  })
  const res = await fetch(`${API}?${params}`)
  if (!res.ok) throw new Error(String(res.status))
  const data = (await res.json()) as { query?: { pages?: Record<string, Page> } }
  const want = norm(term)
  const hits = Object.values(data.query?.pages ?? {})
    .map((p) => ({ p, t: parseTitle(p.title) }))
    .filter((h) => {
      if (!h.t || !h.p.imageinfo?.[0]?.url) return false
      const w = norm(h.t.word)
      return w === want || (h.t.speakerPrefix && w.endsWith(` ${want}`))
    })
    // Latin recordings first, then English ones
    .sort((a, b) => Number(b.t!.lang === 'lat') - Number(a.t!.lang === 'lat'))
  const best = hits[0]
  if (!best) return null
  const info = best.p.imageinfo![0]
  const who = stripTags(info.extmetadata?.Artist?.value) || 'Wikimedia Commons'
  const lic = stripTags(info.extmetadata?.LicenseShortName?.value)
  return { url: info.url, credit: `${who}${lic ? `, ${lic}` : ''}, Wikimedia Commons` }
}

/**
 * Names to look up, best first: the Latin name, then its English anatomical form
 * ("Deltoideus" → "deltoid", "Sternocleidomastoideus" → "sternocleidomastoid").
 */
function candidates(la: string) {
  const base = la
    .replace(/\([^)]*\)/g, '')
    .replace(/^(Musculus|Musculi|Mm?\.)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  const english = base.replace(/oide(us|i)\b/gi, 'oid')
  return [...new Set([base, english].filter(Boolean))]
}

function findRecording(terms: string[]): Promise<Recording | null> {
  const key = terms.map(norm).join('|')
  if (memo.has(key)) return Promise.resolve(memo.get(key)!)
  let p = pending.get(key)
  if (!p) {
    p = (async () => {
      for (const t of terms) {
        const r = await searchCommons(t)
        if (r) return r
      }
      return null
    })()
      .then((r) => {
        memo.set(key, r)
        saveCache()
        return r
      })
      .finally(() => pending.delete(key))
    pending.set(key, p)
  }
  return p
}

let player: HTMLAudioElement | null = null

/** 🔊 plays a real person saying the name; links to Forvo when no free recording exists. */
export function SpeakButton({ text, className = '' }: { text: string; className?: string }) {
  const terms = candidates(text)
  const key = terms.join('|')
  const [rec, setRec] = useState<Recording | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [on, setOn] = useState(false)
  const [played, setPlayed] = useState(false)

  useEffect(() => {
    let alive = true
    setRec(undefined)
    setFailed(false)
    // Look the recording up in advance, so the tap can start playback directly (iOS requires that).
    findRecording(key.split('|')).then(
      (r) => alive && setRec(r),
      () => alive && setFailed(true),
    )
    return () => {
      alive = false
    }
  }, [key])

  const forvo = `https://forvo.com/search/${encodeURIComponent(terms[terms.length - 1] ?? '')}/`
  const btn = `inline-grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/10 text-base text-accent transition hover:bg-accent/20 ${className}`

  if (rec === null || failed) {
    return (
      <a
        href={forvo}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={btn}
        title="אין הקלטה חופשית של השם. שמיעת הקלטות של אנשים באתר Forvo"
        aria-label="שמיעת הגייה באתר Forvo"
      >
        🔊<span className="sr-only">Forvo</span>
      </a>
    )
  }

  return (
    <>
      <button
        type="button"
        disabled={rec === undefined}
        onClick={(e) => {
          e.stopPropagation()
          if (!rec) return
          player?.pause()
          player = new Audio(rec.url)
          setOn(true)
          setPlayed(true)
          player.onended = player.onerror = player.onpause = () => setOn(false)
          player.play().catch(() => setOn(false))
        }}
        aria-label={`השמעת השם בקול אמיתי: ${terms[0] ?? ''}`}
        title={rec ? `הקלטה: ${rec.credit}` : 'מחפש הקלטה…'}
        className={`${btn} disabled:opacity-40 ${on ? 'animate-pulse bg-accent/25' : ''}`}
      >
        🔊
      </button>
      {played && rec && (
        <span dir="ltr" className="min-w-0 truncate text-[10px] text-muted">
          🎙 {rec.credit}
        </span>
      )}
    </>
  )
}
