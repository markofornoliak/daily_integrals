import type { ReactNode, SVGProps } from 'react'

export type IconName = 'orbit' | 'sun' | 'moon' | 'arrow' | 'chevron' | 'clock' | 'flame' | 'spark' | 'download' | 'share' | 'check' | 'menu' | 'close' | 'book' | 'calculator' | 'calendar' | 'target' | 'external' | 'shuffle' | 'play' | 'info' | 'plus' | 'refresh'

const paths: Record<IconName, ReactNode> = {
  orbit: <><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" /><ellipse cx="12" cy="12" rx="9.2" ry="4.5" transform="rotate(-30 12 12)" /><ellipse cx="12" cy="12" rx="9.2" ry="4.5" transform="rotate(45 12 12)" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  moon: <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  flame: <path d="M12 22c4.2 0 7-2.8 7-6.7 0-2.6-1.4-4.3-3.6-6.2-.1 2.1-1.1 3.2-2.1 3.7.5-4-1.4-7.8-4.5-10.8.1 4.2-1.1 6.1-2.4 7.9C5 11.7 5 13.2 5 15.3 5 19.4 7.7 22 12 22Z" />,
  spark: <path d="m12 3 1.7 6.3L20 11l-6.3 1.7L12 19l-1.7-6.3L4 11l6.3-1.7L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />,
  download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v3h14v-3" /></>,
  share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.3 10.8 7.4-4.6m-7.4 7.1 7.4 4.6" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20" /></>,
  calculator: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 12h2m4 0h2m-8 4h2m4 0h2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  external: <><path d="M14 4h6v6M20 4 11 13" /><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" /></>,
  shuffle: <><path d="m18 14 3 3-3 3m0-16 3 3-3 3M3 7h2.5a5 5 0 0 1 4 2l5 6a5 5 0 0 0 4 2H21M3 17h2.5a5 5 0 0 0 4-2l1-1m3-4 1-1a5 5 0 0 1 4-2H21" /></>,
  play: <path d="m8 5 11 7-11 7V5Z" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  plus: <path d="M12 5v14m-7-7h14" />,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2" /></>,
}

export function Icon({ name, size = 18, strokeWidth = 1.7, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number; strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>{paths[name]}</svg>
}
