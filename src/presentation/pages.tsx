import { lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { formatPeso } from '../domain/listings'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { CmsContactPage, CmsJournalPage, CmsPropertiesSection, CmsPropertyDetailPage, useCms } from './PublicCmsPages'
import { toggleComparison, useComparisonIds } from './comparison'

const MapPage = lazy(async () => ({ default: (await import('./PropertyMap')).MapPage }))
const CalculatorPage = lazy(async () => ({ default: (await import('./CalculatorPage')).CalculatorPage }))
const links = [
  ['/properties', 'Properties'], ['/map', 'Map'], ['/calculator', 'Calculator'],
  ['/blog', 'Blog'], ['/about', 'About'], ['/properties/compare', 'Compare'],
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const path = location.pathname.replace(/\/$/, '')
  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])
  return <header className="site-header" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }}>
    <div className="header-inner">
      <a href="/" aria-label="Kuya Bahay home"><Logo /></a>
      <button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="navigation"
        aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'menu'} size={24} />
      </button>
      <nav aria-label="Primary" id="navigation" className={open ? 'is-open' : ''}>
        {links.map(([url, label]) => <a key={url} href={url} aria-current={path === url ? 'page' : undefined}>{label}</a>)}
        <ThemeToggle />
      </nav>
      <a className="header-contact" href="/contact" aria-current={path === '/contact' ? 'page' : undefined}>Contact</a>
    </div>
  </header>
}

export function PageShell({ title, description, children }: {
  title: string; description: string; children: ReactNode
}) {
  return <><SiteHeader /><main className="reference-main">
    <section className="page-intro"><h1>{title}</h1><p>{description}</p></section>
    {children}
  </main></>
}

function AboutPage() {
  const { contact } = useCms()
  return <PageShell title="About Kuya Bahay" description="Browse properties without an account and ask a person about the homes on your shortlist.">
    <section className="about-story">
      <div><h2>Start with your neighborhood and budget.</h2><p>{contact.about}</p>
        <p>Compare up to three places. When one stands out, ask about availability or request a viewing from its property page.</p>
        <a className="button button-primary" href="/contact">Talk to Kuya Bahay</a>
      </div>
      <img src="/images/story-home.webp" alt="Home exterior" />
    </section>
  </PageShell>
}

function ComparePage() {
  const { listings, ready, synced } = useCms()
  const ids = useComparisonIds(listings, synced)
  const selected = listings.filter(item => ids.includes(item.id)).sort((a,b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  return <PageShell title="Compare properties" description="Choose up to three listings to compare prices, sizes and features.">
    <section className="compare-section">
      <div className="compare-topline">
        <p role="status">{!ready ? 'Loading comparison...' : !synced ? 'Comparison unavailable. Please reload to retry.' : selected.length ? `${selected.length} of 3 selected` : 'No properties selected yet.'}</p>
        <a className="text-link" href="/properties">Browse properties <Icon name="arrow" /></a>
      </div>
      <div className="compare-grid">{synced && selected.map(item => {
        const id = encodeURIComponent(item.id)
        return <article className="compare-property" key={id}>
          <a href={`/properties/${id}`}><img src={item.image} alt={item.imageAlt || item.title} /></a>
          <div className="compare-property-content">
            <p>{item.location || item.city}</p><h2><a href={`/properties/${id}`}>{item.title}</a></h2>
            <strong>{formatPeso(item.price)}{item.transaction === 'rent' && ' / month'}</strong>
            <dl>
              <div><dt>Type</dt><dd>{item.type}</dd></div><div><dt>For</dt><dd>{item.transaction}</dd></div>
              <div><dt>Bedrooms</dt><dd>{item.type === 'lot' ? 'N/A' : item.bedrooms}</dd></div>
              <div><dt>Bathrooms</dt><dd>{item.type === 'lot' ? 'N/A' : item.bathrooms}</dd></div>
              <div><dt>Area</dt><dd>{item.area} sqm</dd></div>
            </dl>
            <a className="button button-primary" href={`/contact?listingId=${id}`}>Ask about this property</a>
            <button className="compare-remove" onClick={() => toggleComparison(item.id)}>Remove from comparison</button>
          </div>
        </article>
      })}</div>
    </section>
  </PageShell>
}

const policies: Record<string, string> = {
  '/privacy-policy': 'Privacy Policy', '/terms-of-service': 'Terms of Service', '/cookie-policy': 'Cookie Policy',
}

function LegalPage({ title }: { title: string }) {
  return <PageShell title={title} description="This is a demo. The final policy is not yet available.">
    <article className="legal-content">
      <h2>Using this preview</h2>
      <p>Do not submit sensitive information. Confirm prices, availability and financing directly before making a decision.</p>
      <p>The site stores your theme and comparison choices in this browser. You can remove these by clearing site data.</p>
      <p>Sending an inquiry shares your name, email address, message and any phone number or property reference you include with Kuya Bahay. Contact Kuya Bahay with questions about your information.</p>
      <a className="text-link" href="/contact">Contact Kuya Bahay <Icon name="arrow" /></a>
    </article>
  </PageShell>
}

export function SecondaryPage({ path }: { path: string }) {
  if (path === '/properties') return <><SiteHeader /><main className="reference-main"><CmsPropertiesSection /></main></>
  if (path === '/properties/compare') return <ComparePage />
  if (/^\/properties\/[^/]+$/.test(path)) {
    let id = ''
    try { id = decodeURIComponent(path.slice('/properties/'.length)) } catch { /* malformed link */ }
    return <CmsPropertyDetailPage id={id} />
  }
  if (path === '/blog') return <CmsJournalPage />
  if (path.startsWith('/blog/')) return <CmsJournalPage slug={path.slice('/blog/'.length)} />
  if (path === '/about') return <AboutPage />
  if (path === '/calculator') return <CalculatorPage />
  if (path === '/contact') return <CmsContactPage />
  if (path === '/map') return <MapPage />
  if (policies[path]) return <LegalPage title={policies[path]} />
  return <PageShell title="Page not found" description="This link may be outdated.">
    <section className="empty-state"><a className="button button-primary" href="/properties">Browse properties</a></section>
  </PageShell>
}
