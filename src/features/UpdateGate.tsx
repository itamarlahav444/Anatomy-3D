import { useEffect, useState } from 'react'

const CHECK_EVERY_MS = 60_000

/** Polls version.json; when a different build is live, blocks the app until the user reloads. */
export function UpdateGate() {
  const [next, setNext] = useState<string | null>(null)
  useEffect(() => {
    if (import.meta.env.DEV) return
    let stopped = false
    const check = async () => {
      try {
        const r = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: 'no-store' })
        if (!r.ok) return
        const v = (await r.json()) as { version: string; sha: string }
        if (!stopped && (v.version !== __APP_VERSION__ || v.sha !== __BUILD_SHA__)) setNext(v.version)
      } catch {
        // offline or blocked: try again later
      }
    }
    void check()
    const t = setInterval(check, CHECK_EVERY_MS)
    const onVisible = () => document.visibilityState === 'visible' && check()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      stopped = true
      clearInterval(t)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [])
  if (!next) return null
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-6 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-2xl bg-surface p-6 text-center shadow-2xl">
        <div className="text-4xl">🚀</div>
        <h2 className="mt-2 text-xl font-extrabold">יצאה גרסה חדשה</h2>
        <p className="mt-1 text-sm text-muted">
          <span dir="ltr" className="font-mono">
            v{__APP_VERSION__} → v{next}
          </span>
        </p>
        <p className="mt-3 text-sm">כדי להמשיך צריך לרענן ולקבל את הגרסה העדכנית.</p>
        <button
          onClick={() => {
            const u = new URL(window.location.href)
            u.searchParams.set('v', next)
            window.location.replace(u.toString())
          }}
          className="mt-5 min-h-12 w-full rounded-xl bg-accent text-base font-bold text-white"
        >
          רענון לגרסה החדשה
        </button>
      </div>
    </div>
  )
}
