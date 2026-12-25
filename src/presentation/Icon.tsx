type IconName = 'arrow' | 'bed' | 'bath' | 'area' | 'search' | 'phone' | 'message' | 'menu' | 'close' | 'check' | 'sun' | 'moon' | 'grid' | 'list' | 'map' | 'chevron'

const paths: Record<IconName, string> = {
  arrow: 'M5 12h14M13 6l6 6-6 6', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', list: 'M5 6h14M5 12h14M5 18h14', map: 'M9 18l-5 3V6l5-3 6 3 5-3v15l-5 3-6-3ZM9 3v15M15 6v15', chevron: 'm7 10 5 5 5-5', bed: 'M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 14h18M6 9V6h5v3', bath: 'M4 12h16M6 12V7a2 2 0 0 1 4 0v1M4 18v-2M20 18v-2', area: 'M4 4h6M4 4v6M20 20h-6M20 20v-6M10 20H4v-6M20 10V4h-6', search: 'm21 21-4.4-4.4M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z', phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.7.6 2.5a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6.4 6.4l1.3-1.2a2 2 0 0 1 2.1-.5c.8.3 1.6.5 2.5.6A2 2 0 0 1 22 16.9Z', message: 'M20 11.5a7.5 7.5 0 0 1-8 7.5 8.2 8.2 0 0 1-3.6-.8L4 20l1.7-4.1A7.2 7.2 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z', menu: 'M4 6h16M4 12h16M4 18h16', close: 'M6 6l12 12M18 6 6 18', check: 'm5 12 4 4L19 6', sun: 'M12 3v2M12 19v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M3 12h2M19 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z',
}

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}
