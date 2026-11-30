import type { ReactNode } from 'react';

export type IconName =
  | 'pottery'
  | 'flame'
  | 'sun'
  | 'home'
  | 'droplet'
  | 'calendar'
  | 'clock'
  | 'package'
  | 'shoppingBag'
  | 'receipt'
  | 'wrench'
  | 'sparkles'
  | 'wallet'
  | 'award'
  | 'users'
  | 'shield'
  | 'upload'
  | 'webhook'
  | 'activity'
  | 'settings'
  | 'plus'
  | 'arrowRight'
  | 'check'
  | 'alert'
  | 'search'
  | 'close'
  | 'sliders'
  | 'megaphone'
  | 'grid'
  | 'chevronRight'
  | 'menu'
  | 'help'
  | 'compass'
  | 'bolt'
  | 'bookOpen'
  | 'printer';

const paths: Record<IconName, ReactNode> = {
  pottery: (
    <>
      <path d="M8 3h8" />
      <path d="M9 3c0 2.5-3 4.5-3 9a6 6 0 0 0 12 0c0-4.5-3-6.5-3-9" />
      <path d="M7 21h10" />
    </>
  ),
  flame: (
    <path d="M12 2c.5 3.5-2 5.5-2 8a3 3 0 0 0 5.4 1.8c.4-1.3.3-2.5-.2-3.8 2.6 1.8 4.3 4.5 4.3 7.5a7.5 7.5 0 1 1-15 0c0-4.4 3.2-8.2 7.5-13.5Z" />
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </>
  ),
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  droplet: (
    <>
      <path d="M12 2.5c3.8 4.8 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0c0-3.5 2.7-6.7 6.5-11.5Z" />
      <path d="M9.5 14.5a2.8 2.8 0 0 0 2.5 2.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M8 2v4M16 2v4M3 9h18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  package: (
    <>
      <path d="M12 2 3.5 6.5v11L12 22l8.5-4.5v-11L12 2Z" />
      <path d="M3.5 6.5 12 11l8.5-4.5M12 11v11M7.75 4.25l8.5 4.5" />
    </>
  ),
  shoppingBag: (
    <>
      <path d="M5 7h14l-1 13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 7Z" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
    </>
  ),
  receipt: (
    <>
      <path d="M5 3h14v18l-2.5-1.8L14 21l-2-1.8L10 21l-2.5-1.8L5 21V3Z" />
      <path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
    </>
  ),
  wrench: (
    <path d="M14.7 6.3a4.5 4.5 0 0 0-5.9 5.9L3.5 17.5a1.8 1.8 0 0 0 2.5 2.5l5.3-5.3a4.5 4.5 0 0 0 5.9-5.9l-2.6 2.6-2.5-2.5 2.6-2.6Z" />
  ),
  sparkles: (
    <>
      <path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z" />
      <path d="M19 15v4M17 17h4M5 17v3M3.5 18.5h3" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M16 12h5" />
      <circle cx="16.5" cy="12" r="1" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m9 13.8-1.5 7.2L12 18.5l4.5 2.5-1.5-7.2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 19.5a6 6 0 0 1 12 0" />
      <path d="M15.5 5a3.2 3.2 0 0 1 0 6M18 19.5a5.5 5.5 0 0 0-3.5-5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.5 4.5 5.8v5.7c0 5 3.2 8.7 7.5 10 4.3-1.3 7.5-5 7.5-10V5.8L12 2.5Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" />
      <path d="M4 16.5v2A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-2" />
    </>
  ),
  webhook: (
    <>
      <circle cx="12" cy="6" r="2.5" />
      <circle cx="6.5" cy="16.5" r="2.5" />
      <circle cx="17.5" cy="16.5" r="2.5" />
      <path d="M10.7 8.1 7.8 14.3M13.3 8.1l2.9 6.2M9 16.5h6" />
    </>
  ),
  activity: <path d="M3 12h3.5l2.5-6 4 12 2.5-6H21" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1Z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  alert: (
    <>
      <path d="M10.3 3.9 2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4.5M12 17h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  sliders: (
    <>
      <path d="M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4" />
    </>
  ),
  megaphone: (
    <>
      <path d="M3 11v2a2 2 0 0 0 2 2h2l4 4v-4l8 3V6l-8 3H5a2 2 0 0 0-2 2Z" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </>
  ),
  chevronRight: <path d="m9 6 6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.4 9a2.8 2.8 0 0 1 5.2 1.3c0 1.8-2.6 2.2-2.6 3.7" />
      <path d="M12 17.2h.01" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.8 8.2 13.5 13.5 8.2 15.8 10.5 10.5 15.8 8.2" />
    </>
  ),
  bolt: <polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" />,
  bookOpen: (
    <>
      <path d="M2 4.5h6.5a3.5 3.5 0 0 1 3.5 3.5v12a2.5 2.5 0 0 0-2.5-2.5H2V4.5Z" />
      <path d="M22 4.5h-6.5A3.5 3.5 0 0 0 12 8v12a2.5 2.5 0 0 1 2.5-2.5H22V4.5Z" />
    </>
  ),
  printer: (
    <>
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" rx="1" />
    </>
  ),
};

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className ? `sm-icon ${className}` : 'sm-icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
