import { useState } from 'react'

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Voice for anatomical Latin: academic (English-style) pronunciation, as taught in most courses. */
function pickVoice() {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang === 'en-GB') ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en')) ??
    null
  )
}

export function speakLatin(text: string, onEnd?: () => void) {
  if (!canSpeak) return
  const s = window.speechSynthesis
  s.cancel()
  // "Musculus X" reads better without the arrows/parentheses used in some labels
  const u = new SpeechSynthesisUtterance(text.replace(/[()→/]/g, ' '))
  const v = pickVoice()
  if (v) u.voice = v
  u.lang = v?.lang ?? 'en-GB'
  u.rate = 0.8
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  s.speak(u)
}

/** 🔊 button that reads a Latin name aloud. */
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
      className={`inline-grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/10 text-base text-accent transition hover:bg-accent/20 ${on ? 'animate-pulse bg-accent/25' : ''} ${className}`}
    >
      🔊
    </button>
  )
}
