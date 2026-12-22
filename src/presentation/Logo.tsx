export function Logo({ compact = false }: { compact?: boolean }) {
  return <span className={compact ? 'logo logo-compact' : 'logo'} aria-label="Kuya Bahay"><span className="logo-mark">KB</span><span className="logo-wordmark">Kuya Bahay</span></span>
}
