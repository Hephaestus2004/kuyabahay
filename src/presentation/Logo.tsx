export function Logo({ compact = false }: { compact?: boolean }) {
  return <span className={compact ? 'logo logo-compact' : 'logo'} aria-label="Kuya Bahay"><span className="logo-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 15.5 16 5l12 10.5M8 13v14h16V13M13 27v-9h6v9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span><span className="logo-wordmark">Kuya Bahay</span></span>
}
