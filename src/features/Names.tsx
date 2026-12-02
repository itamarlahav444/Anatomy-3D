/**
 * Name display convention for the whole app (user's request):
 * Latin first and largest, then English, then Hebrew.
 */
interface Named {
  la: string
  en?: string
  he: string
}

const SIZES = {
  xl: { la: 'text-[28px] leading-tight', en: 'text-sm', he: 'text-base' },
  lg: { la: 'text-xl leading-tight', en: 'text-xs', he: 'text-sm' },
  md: { la: 'text-[15px] leading-snug', en: 'text-[11px]', he: 'text-xs' },
}

export function NameBlock({ item, size = 'xl', className = '' }: { item: Named; size?: keyof typeof SIZES; className?: string }) {
  const z = SIZES[size]
  const showEn = item.en && item.en.toLowerCase() !== item.la.toLowerCase()
  return (
    <div className={`min-w-0 ${className}`}>
      <div dir="ltr" lang="la" className={`text-right font-extrabold italic ${z.la}`}>
        {item.la}
      </div>
      {showEn && (
        <div dir="ltr" lang="en" className={`text-right text-muted ${z.en}`}>
          {item.en}
        </div>
      )}
      <div className={`font-medium ${z.he}`}>{item.he}</div>
    </div>
  )
}

/** One-line "Latin · Hebrew" label for chips and tooltips. */
export function inlineName(item: Named) {
  return `${item.la} · ${item.he}`
}
