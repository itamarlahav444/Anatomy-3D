import { MUSCLES } from '../data'
import { ALIASES, compact } from '../data/aliases'
import type { Muscle } from '../data/types'

/** Accepted spellings of a muscle: Latin (with or without "Musculus"), English, Hebrew, nicknames. */
function forms(m: Muscle) {
  const strip = (s: string) => s.replace(/\([^)]*\)/g, ' ')
  const raw = [m.la, strip(m.la), m.en, strip(m.en), m.he, strip(m.he), ...(ALIASES[m.id] ?? [])]
  return [...new Set(raw.map(compact).filter((c) => c.length >= 2))]
}

function distance(a: string, b: string) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]
    d[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j]
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return d[b.length]
}

/** Small typos are forgiven: one letter per 6 (e.g. "gastrocnemus"), never on short names. */
const close = (a: string, b: string) => a === b || (b.length >= 6 && distance(a, b) <= Math.floor(b.length / 6))

export type NameCheck = { ok: true; exact: boolean } | { ok: false; other?: Muscle; vague?: boolean }

export function checkName(target: Muscle, typed: string): NameCheck {
  const q = compact(typed)
  if (!q) return { ok: false }
  const mine = forms(target)
  // a nickname shared by a few muscles ("glutes", "hamstrings") is not an answer for one of them
  const owners = MUSCLES.filter((m) => forms(m).includes(q))
  if (mine.includes(q)) return owners.length > 1 ? { ok: false, vague: true } : { ok: true, exact: true }
  // the typed name belongs to another muscle: say which one, so it teaches something
  const other = MUSCLES.find((m) => m.id !== target.id && forms(m).includes(q))
  if (other) return { ok: false, other }
  if (mine.some((f) => close(q, f))) return { ok: true, exact: false }
  return { ok: false }
}
