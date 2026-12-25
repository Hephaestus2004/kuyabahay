import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Listing } from '../domain/listings'
import { formatPeso } from '../domain/listings'
import { useCases } from '../composition/container'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { Reveal } from './Reveal'
import { ThemeToggle } from './ThemeToggle'
import { CmsContactPage, CmsJournalPage, CmsPropertiesSection, useCms } from './PublicCmsPages'
import { toggleComparison, useComparisonIds } from './comparison'

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    const previousOverflow = document.body.style.overflow
    if (window.matchMedia('(max-width: 1023px)').matches) document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  return <header className="reference-header"><a className="brand" href="/"><Logo /></a><button className="floating-menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-site-menu" onClick={() => setMenuOpen((open) => !open)}><Icon name={menuOpen ? 'close' : 'menu'} size={22} /></button><nav className="reference-nav" aria-label="Primary navigation"><a href="/properties">Properties</a><a href="/map">Map</a><a href="/calculator">Calculator</a><a href="/blog">Blog</a><a href="/about">About</a></nav><div className="reference-tools"><a className="utility-link" href="/properties/compare">Compare</a><ThemeToggle /></div><nav id="mobile-site-menu" className={`floating-menu${menuOpen ? ' is-open' : ''}`} aria-label="Mobile navigation" inert={!menuOpen}><a href="/properties">Properties</a><a href="/calculator">Calculator</a><a href="/blog">Blog</a><a href="/about">About</a><a href="/properties/compare">Compare</a><a href="/contact">Contact</a><div className="floating-menu-theme"><span>Appearance</span><ThemeToggle /></div></nav></header>
}

function PageShell({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return <><SiteHeader /><main className="reference-main"><section className="page-intro"><p className="section-kicker">{eyebrow}</p><h1>{title}</h1><p>{description}</p></section><Reveal>{children}</Reveal></main></>
}

function PropertiesPage() {
  return <><SiteHeader /><main className="reference-main"><PropertiesSection /></main></>
}

export function PropertiesSection({ id, embedded = false }: { id?: string; embedded?: boolean }) { return <CmsPropertiesSection id={id} embedded={embedded} /> }

function AboutPage() {
  const { contact } = useCms()
  return <PageShell eyebrow="Your trusted property partner" title="A more human way to find a place" description="Kuya Bahay makes property searching clearer, more personal, and easier to act on."><section className="about-story"><div><p className="section-kicker">Our story</p><h2>Built around a conversation, not a dashboard.</h2><p>{contact.about}</p><p>We curate the details that matter, keep the visitor journey open without forced accounts, and preserve the human context behind every inquiry.</p></div><div className="about-image"><img src="/images/story-home.webp" alt="Welcoming home exterior" loading="lazy" decoding="async" /></div></section><section className="values-section"><div className="section-intro"><p className="section-kicker">What we stand for</p><h2>Trust is a feature.</h2></div><div className="value-grid"><article><Icon name="check" /><h3>Clear by default</h3><p>Listings and next steps should be easy to understand before a visitor ever needs to ask.</p></article><article><Icon name="message" /><h3>Human when it matters</h3><p>There is always a direct route to Kuya Bahay. No bot wall between a question and a person.</p></article><article><Icon name="area" /><h3>Useful, not noisy</h3><p>We keep the experience focused on places, context, and decisions instead of unnecessary account friction.</p></article></div></section></PageShell>
}

function CalculatorPage() {
  const [price, setPrice] = useState(5000000)
  const [down, setDown] = useState(1000000)
  const [rate, setRate] = useState(7.5)
  const [years, setYears] = useState(15)
  const monthly = useMemo(() => { const principal = Math.max(price - down, 0); const monthlyRate = rate / 100 / 12; const months = years * 12; return monthlyRate === 0 ? principal / months : principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1) }, [price, down, rate, years])
  return <PageShell eyebrow="Plan with confidence" title="Mortgage calculator" description="Estimate monthly payments with a simple Philippines-focused planning tool. Use the result as a guide, then confirm details with your lender."><section className="calculator-layout"><form className="calculator-form" onSubmit={(event) => event.preventDefault()}><h2>Loan details</h2><label>Property price<input type="number" value={price} onChange={(event) => setPrice(Number(event.target.value))} min="100000" /></label><label>Down payment<input type="number" value={down} onChange={(event) => setDown(Number(event.target.value))} min="0" /></label><label>Interest rate (%)<input type="number" value={rate} onChange={(event) => setRate(Number(event.target.value))} min="0" step="0.05" /></label><label>Loan term<select value={years} onChange={(event) => setYears(Number(event.target.value))}>{[5, 10, 15, 20, 25, 30].map((year) => <option key={year} value={year}>{year} years</option>)}</select></label><button className="button button-primary" type="submit">Calculate payment <Icon name="arrow" size={16} /></button></form><aside className="calculator-result"><p className="section-kicker">Estimated payment</p><strong>{formatPeso(Math.round(monthly))}</strong><span>per month</span><dl><div><dt>Loan amount</dt><dd>{formatPeso(Math.max(price - down, 0))}</dd></div><div><dt>Interest rate</dt><dd>{rate}%</dd></div><div><dt>Loan term</dt><dd>{years} years</dd></div></dl></aside></section></PageShell>
}

function MapPage() {
  const { listings, ready } = useCms()
  const mapped = listings.filter((item) => item.status === 'published' && (item.location?.trim() || item.city?.trim()))
  return <PageShell eyebrow="Explore properties" title="Find a property" description="Explore approximate area pins for published properties. Pins are illustrative until verified coordinates are available."><section className="property-map-layout"><div className="property-map-canvas" role="img" aria-label={`Approximate property map with ${mapped.length} pins`}><div className="property-map-water" /><div className="property-map-roads" />{mapped.map((item, index) => { const angle = index * 2.39996; const radius = 12 + (index % 7) * 5; const x = 50 + Math.cos(angle) * radius; const y = 50 + Math.sin(angle) * radius * .72; return <button key={item.id} type="button" className="property-map-pin" style={{ left: `${x}%`, top: `${y}%` }} title={`${item.title} — ${item.location || item.city}`} aria-label={`${item.title}, approximate location near ${item.location || item.city}`}><span>{index + 1}</span></button> })}<div className="property-map-label">Approximate area view</div></div><aside className="property-map-list"><h2>{mapped.length} properties</h2>{mapped.slice(0, 12).map((item) => <a key={item.id} href="/properties" className="property-map-item"><strong>{item.title}</strong><span>{item.location || item.city}</span></a>)}{mapped.length > 12 && <p>Showing the first 12 nearby listings. Browse the full catalog for all properties.</p>} {!ready && <p>Loading properties…</p>}</aside></section></PageShell>
}

function ComparePage() {
  const { listings, synced } = useCms()
  const ids = useComparisonIds(listings, synced)
  const selected = ids.map((id) => listings.find((item) => item.id === id && item.status === 'published')).filter((item): item is NonNullable<typeof item> => Boolean(item))
  return <PageShell eyebrow="Make the choice clearer" title="Compare properties" description="Keep up to three places together while you decide what fits.">{selected.length ? <section className="compare-section"><div className="compare-topline"><p>{selected.length} {selected.length === 1 ? 'property' : 'properties'} selected</p><a className="text-link" href="/properties">Browse more properties <Icon name="arrow" size={16} /></a></div><div className="compare-grid">{selected.map((item) => <article className="compare-property" key={item.id}><img src={item.image} alt={item.imageAlt} /><div className="compare-property-content"><p className="listing-location">{item.location}</p><h2>{item.title}</h2><strong>{formatPeso(item.price)}</strong><dl><div><dt>Type</dt><dd>{item.type}</dd></div><div><dt>For</dt><dd>{item.transaction === 'sale' ? 'Sale' : 'Rent'}</dd></div><div><dt>Bedrooms</dt><dd>{item.type === 'lot' ? '—' : item.bedrooms}</dd></div><div><dt>Bathrooms</dt><dd>{item.type === 'lot' ? '—' : item.bathrooms}</dd></div><div><dt>Area</dt><dd>{item.area} sqm</dd></div></dl><a className="button button-primary" href={useCases.messageKuyaBahay(item)} target="_blank" rel="noreferrer">Ask about this place <Icon name="arrow" size={16} /></a><button className="compare-remove" type="button" onClick={() => toggleComparison(item.id)}>Remove from comparison</button></div></article>)}</div></section> : <section className="compare-empty"><div className="empty-icon"><Icon name="area" /></div><h2>Your comparison is empty.</h2><p>Add properties from the catalog to compare prices, sizes, and key features side by side.</p><a className="button button-primary" href="/properties">Browse properties <Icon name="arrow" size={16} /></a></section>}</PageShell>
}

function LegalPage({ title }: { title: string }) {
  return <PageShell eyebrow="Legal & privacy" title={title} description="Clear, readable information about how Kuya Bahay handles the website and your inquiry data."><article className="legal-content"><h2>{title}</h2><p>This page is a working placeholder for the final client-approved legal copy. It will explain the data we collect, why we collect it, how long we retain it, and how visitors can contact Kuya Bahay about their rights.</p><h3>Information we collect</h3><p>When you contact Kuya Bahay or subscribe to updates, we may receive the information you choose to submit, such as your name, email address, phone number, message, and property interest.</p><h3>How we use it</h3><p>We use that information to respond to inquiries, coordinate property conversations, send requested updates, and improve the service.</p><h3>Your choices</h3><p>You can ask questions about your data, request corrections, or unsubscribe from newsletter messages through the contact route below.</p><a className="text-link" href="/contact">Contact Kuya Bahay <Icon name="arrow" size={15} /></a></article></PageShell>
}

export function SecondaryPage({ path }: { path: string }) {
  if (path === '/properties' || path === '/properties/') return <PropertiesPage />
  if (path === '/properties/compare') return <ComparePage />
  if (path === '/blog' || path === '/blog/') return <CmsJournalPage />
  if (path.startsWith('/blog/')) return <CmsJournalPage slug={path.slice('/blog/'.length)} />
  if (path === '/about' || path === '/about/') return <AboutPage />
  if (path === '/calculator' || path === '/calculator/') return <CalculatorPage />
  if (path === '/contact' || path === '/contact/') return <CmsContactPage />
  if (path === '/map' || path === '/map/') return <MapPage />
  if (path === '/privacy-policy' || path === '/terms-of-service' || path === '/cookie-policy') return <LegalPage title={path === '/privacy-policy' ? 'Privacy Policy' : path === '/terms-of-service' ? 'Terms of Service' : 'Cookie Policy'} />
  return <PageShell eyebrow="Page not found" title="That page is not here" description="Return to the Kuya Bahay homepage or browse the property catalog."><section className="empty-state centered"><a className="button button-primary" href="/">Back home <Icon name="arrow" size={16} /></a></section></PageShell>
}

