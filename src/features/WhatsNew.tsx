import { useState } from 'react'
import changelog from '../../CHANGELOG.md?raw'

interface Release {
  version: string
  date: string
  notes: string[]
}

/** Parse "## [x.y.z] - YYYY-MM-DD" sections followed by "- bullet" lines. */
function parseChangelog(md: string): Release[] {
  const out: Release[] = []
  for (const line of md.split('\n')) {
    const h = line.match(/^## \[(.+?)\](?:\s*-\s*(\S+))?/)
    if (h) {
      out.push({ version: h[1], date: h[2] ?? '', notes: [] })
      continue
    }
    const b = line.match(/^\s*[-*]\s+(.*)/)
    if (b && out.length) out[out.length - 1].notes.push(b[1].replace(/\*\*/g, ''))
  }
  return out.filter((r) => r.version.toLowerCase() !== 'unreleased' && r.notes.length)
}

const RELEASES = parseChangelog(changelog)
const SEEN_KEY = 'anatomy3d-seen-version'

export function WhatsNew({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)
  const [unseen, setUnseen] = useState(() => {
    try {
      return localStorage.getItem(SEEN_KEY) !== __APP_VERSION__
    } catch {
      return false
    }
  })
  const toggle = () => {
    setOpen(!open)
    setUnseen(false)
    try {
      localStorage.setItem(SEEN_KEY, __APP_VERSION__)
    } catch {
      /* storage unavailable */
    }
  }
  return (
    <div className="relative">
      <button
        onClick={toggle}
        className="flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs hover:border-accent"
      >
        {unseen && <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />}
        {!compact && <span>מה חדש</span>}
        <span dir="ltr" className="font-mono text-muted">
          v{__APP_VERSION__}
        </span>
      </button>
      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 max-h-[70vh] w-[min(92vw,380px)] overflow-auto rounded-xl border border-line bg-surface p-4 text-sm shadow-2xl">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-extrabold">מה חדש</h2>
            <span dir="ltr" className="text-[11px] text-muted">
              build {__BUILD_SHA__}
            </span>
          </div>
          {RELEASES.length === 0 && <p className="text-muted">אין עדיין הערות גרסה.</p>}
          {RELEASES.slice(0, 8).map((r) => (
            <div key={r.version} className="border-t border-line py-2">
              <div className="flex justify-between text-xs">
                <span dir="ltr" className="font-mono font-bold text-accent">
                  v{r.version}
                </span>
                <span className="text-muted">{r.date}</span>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 ps-5">
                {r.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
