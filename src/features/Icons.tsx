/** Small line icons (24px grid, 1.75 stroke) used on the floating viewer buttons and the speak button. */
const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

/** Stacked sheets: layers and view settings. */
export const LayersIcon = () => (
  <svg {...base}>
    <path d="M12 3 3 8l9 5 9-5-9-5Z" />
    <path d="m3 12 9 5 9-5" />
    <path d="m3 16 9 5 9-5" />
  </svg>
)

export const CloseIcon = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

/** A long bone: two rounded epiphyses joined by a shaft. */
export const BoneIcon = () => (
  <svg {...base}>
    <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z" />
  </svg>
)

/** A silhouette drawn as a dashed outline: see-through (x-ray) mode. */
export const XrayIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="5" r="2.2" />
    <path d="M8 21v-6l-2-1 1-5.5c.2-1 1-1.5 2-1.5h6c1 0 1.8.5 2 1.5l1 5.5-2 1v6" strokeDasharray="2.2 2.2" />
  </svg>
)

/** Circular arrow: reset the camera. */
export const ResetIcon = () => (
  <svg {...base}>
    <path d="M4 12a8 8 0 1 0 2.4-5.7" />
    <path d="M4 4v4.5h4.5" />
  </svg>
)

export const SpeakerIcon = ({ size = 18 }: { size?: number }) => (
  <svg {...base} width={size} height={size}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6" />
    <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
)
