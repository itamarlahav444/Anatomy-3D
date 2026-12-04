import { useEffect, useState } from 'react'
import { canRecord, deleteMyRecording, getMyRecording, saveMyRecording, startRecording } from './myRecordings'

/**
 * Real human pronunciations, no synthetic voices.
 * Recordings come from Wikimedia Commons (Lingua Libre and Wiktionary recordings, free licences),
 * looked up live from the user's device. When Commons has no recording of the name,
 * we play recordings of its single words in a row; with none, the button says so. Everything plays in the app.
 */

interface Recording {
  url: string
  credit: string
}

const API = 'https://commons.wikimedia.org/w/api.php'
const CACHE_KEY = 'anatomy3d-recordings-v2'
const memo = new Map<string, Recording[] | null>()
const pending = new Map<string, Promise<Recording[] | null>>()

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) for (const [k, v] of Object.entries(JSON.parse(raw) as Record<string, Recording[] | null>)) memo.set(k, v)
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

/** Clips for the whole name: one recording of the full name, or one human recording per word, played in a row. */
async function lookup(terms: string[]): Promise<Recording[] | null> {
  for (const t of terms) {
    const r = await searchCommons(t)
    if (r) return [r]
  }
  const words = (terms[0] ?? '').split(' ').filter(Boolean)
  if (words.length < 2) return null
  const clips: Recording[] = []
  for (const w of words) {
    const r =
      (await searchCommons(w)) ?? (/oideus$/i.test(w) ? await searchCommons(w.replace(/oideus$/i, 'oid')) : null)
    if (!r) return null
    clips.push(r)
  }
  return clips
}

function findRecording(terms: string[]): Promise<Recording[] | null> {
  const key = terms.map(norm).join('|')
  if (memo.has(key)) return Promise.resolve(memo.get(key)!)
  let p = pending.get(key)
  if (!p) {
    p = lookup(terms)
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

/** One shared element: iOS lets a tapped element keep playing the next clips of the same name. */
let player: HTMLAudioElement | null = null

/**
 * 🔊 plays real people saying the name, inside the app. No synthetic voices.
 * Your own recording comes first; with no free recording, 🎙 lets you record the name once.
 */
export function SpeakButton({ text, className = '' }: { text: string; className?: string }) {
  const terms = candidates(text)
  const key = terms.join('|')
  const [clips, setClips] = useState<Recording[] | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [on, setOn] = useState(false)
  const [note, setNote] = useState('')
  const [mine, setMine] = useState<string | null>(null)
  const [recorder, setRecorder] = useState<{ stop: () => Promise<Blob> } | null>(null)

  useEffect(() => {
    let alive = true
    let url: string | null = null
    getMyRecording(text).then((b) => {
      if (!alive || !b) return
      url = URL.createObjectURL(b)
      setMine(url)
    })
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [text])

  useEffect(() => {
    let alive = true
    setClips(undefined)
    setFailed(false)
    setNote('')
    // Look the recording up in advance, so the tap can start playback directly (iOS requires that).
    findRecording(key.split('|')).then(
      (r) => alive && setClips(r),
      () => alive && setFailed(true),
    )
    return () => {
      alive = false
    }
  }, [key])

  const btn = `inline-grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/10 text-base text-accent transition hover:bg-accent/20 ${className}`
  const credits = [...new Set((clips ?? []).map((c) => c.credit))].join(' · ')
  const missing = (clips === null || failed) && !mine

  const play = (urls: string[], label: string) => {
    player ??= new Audio()
    player.pause()
    const el = player
    let i = 0
    const next = () => {
      if (i >= urls.length) return setOn(false)
      el.src = urls[i++]
      el.play().catch(() => setOn(false))
    }
    el.onended = next
    el.onerror = () => setOn(false)
    setOn(true)
    setNote(label)
    next()
  }

  const record = async () => {
    if (recorder) {
      const blob = await recorder.stop()
      setRecorder(null)
      if (blob.size < 500) return setNote('ההקלטה קצרה מדי, נסו שוב')
      await saveMyRecording(text, blob)
      setMine(URL.createObjectURL(blob))
      setNote('נשמר. 🔊 משמיע את ההקלטה שלך')
      return
    }
    try {
      setRecorder(await startRecording())
      setNote('מקליט… אמרו את השם ולחצו ⏹')
    } catch {
      setNote('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות של Safari')
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          if (recorder) return void record()
          if (mine) return play([mine], 'ההקלטה שלך')
          if (missing) {
            if (canRecord) return void record()
            setNote(failed ? 'אין חיבור למאגר ההקלטות כרגע' : 'עוד אין הקלטה של אדם לשם הזה')
            return
          }
          if (clips)
            play(
              clips.map((c) => c.url),
              `🎙 ${credits}`,
            )
        }}
        aria-label={recorder ? 'עצירת ההקלטה' : missing && canRecord ? `הקלטת השם: ${text}` : `השמעת השם: ${text}`}
        title={
          recorder ? 'עצירה' : missing ? (canRecord ? 'אין הקלטה חופשית. הקליטו את השם בעצמכם' : 'אין הקלטה') : 'השמעה'
        }
        className={`${btn} ${clips === undefined && !failed && !mine ? 'opacity-40' : ''} ${on || recorder ? 'animate-pulse bg-accent/25' : ''}`}
      >
        {recorder ? '⏹' : mine || !missing ? '🔊' : canRecord ? '🎙' : '🔇'}
      </button>
      {mine && !recorder && (
        <button
          type="button"
          onClick={async (e) => {
            e.stopPropagation()
            await deleteMyRecording(text)
            setMine(null)
            void record()
          }}
          className="shrink-0 text-[11px] text-muted underline"
        >
          הקלטה מחדש
        </button>
      )}
      {note && (
        <span dir={note.startsWith('🎙') ? 'ltr' : 'rtl'} className="min-w-0 truncate text-[10px] text-muted">
          {note}
        </span>
      )}
    </>
  )
}
