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
import { PropertyMap } from './PropertyMap'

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
  const [loanType, setLoanType] = useState('bank')
  const [rate, setRate] = useState(7.5)
  const [years, setYears] = useState(15)
  const [includeFees, setIncludeFees] = useState(true)
  const [hasCalculated, setHasCalculated] = useState(false)
  const calculator = useMemo(() => {
    const safePrice = Math.max(price, 0)
    const safeDown = Math.min(Math.max(down, 0), safePrice)
    const principal = safePrice - safeDown
    const months = Math.max(years, 1) * 12
    const monthlyRate = Math.max(rate, 0) / 100 / 12
    const monthly = monthlyRate === 0 ? principal / months : principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1)
    const totalPayment = monthly * months
    const totalInterest = Math.max(totalPayment - principal, 0)
    const fees = includeFees ? safePrice * 0.035 : 0
    const schedule = Array.from({ length: Math.min(12, months) }, (_, index) => {
      const interest = Math.max(principal - Array.from({ length: index }, (_, month) => month).reduce((balance, month) => {
        const paymentInterest = balance * monthlyRate
        return Math.max(balance - (monthly - paymentInterest), 0)
      }, principal), 0) * monthlyRate
      return { month: index + 1, payment: monthly, interest, principal: Math.max(monthly - interest, 0), balance: Math.max(principal - (index + 1) * Math.max(monthly - interest, 0), 0) }
    })
    return { price: safePrice, down: safeDown, principal, monthly, totalPayment, totalInterest, fees, cashNeeded: safeDown + fees, schedule }
  }, [price, down, rate, years, includeFees])

  const setLoanPreset = (type: string) => {
    setLoanType(type)
    setRate(type === 'pagibig' ? 6.5 : type === 'inhouse' ? 14 : 7.5)
  }

  return <PageShell eyebrow="Plan with confidence" title="Mortgage calculator" description="Estimate monthly payments with Philippines-focused loan presets. Use the result as a guide, then confirm rates, taxes, and fees with your lender."><section className="calculator-layout"><form className="calculator-form" onSubmit={(event) => { event.preventDefault(); setHasCalculated(true) }}><div className="calculator-form-heading"><div><p className="section-kicker">Start with the basics</p><h2>Loan details</h2></div><span className="calculator-required">* Required</span></div><label htmlFor="calculator-price">Property price (₱)<input id="calculator-price" type="number" value={price} onChange={(event) => setPrice(Number(event.target.value) || 0)} min="100000" step="10000" required /></label><div className="calculator-field-with-note"><label htmlFor="calculator-down">Down payment (₱)<input id="calculator-down" type="number" value={down} onChange={(event) => setDown(Number(event.target.value) || 0)} min="0" step="10000" required /></label><span>Usually 10–30% of the property price.</span></div><fieldset className="calculator-loan-types"><legend>Loan type</legend><div className="loan-type-options">{[['bank', 'Bank Loan', '6.25% – 10.25%'], ['pagibig', 'Pag-IBIG', '3.0% – 9.5%'], ['inhouse', 'In-House', '12% – 18%']].map(([value, label, note]) => <button key={value} type="button" className={loanType === value ? 'loan-type is-selected' : 'loan-type'} aria-pressed={loanType === value} onClick={() => setLoanPreset(value)}><strong>{label}</strong><span>{note}</span></button>)}</div></fieldset><div className="calculator-two-fields"><label htmlFor="calculator-term">Loan term<select id="calculator-term" value={years} onChange={(event) => setYears(Number(event.target.value))}>{[5, 10, 15, 20, 25, 30].map((year) => <option key={year} value={year}>{year} years</option>)}</select></label><label htmlFor="calculator-rate">Interest rate (%)<input id="calculator-rate" type="number" value={rate} onChange={(event) => setRate(Number(event.target.value) || 0)} min="0" max="50" step="0.05" required /></label></div><label className="calculator-check"><input type="checkbox" checked={includeFees} onChange={(event) => setIncludeFees(event.target.checked)} /><span>Include taxes and fees <small>Calculate DST, transfer tax, registration fees, insurance, and other estimated costs.</small></span></label><button className="button button-primary" type="submit">Calculate payment <Icon name="arrow" size={16} /></button></form><aside className="calculator-result" aria-live="polite"><p className="section-kicker">Your estimated monthly payment</p><strong>{hasCalculated ? formatPeso(Math.round(calculator.monthly)) : '₱0.00'}</strong><span>per month</span><dl><div><dt>Loan amount</dt><dd>{hasCalculated ? formatPeso(Math.round(calculator.principal)) : '₱0.00'}</dd></div><div><dt>Interest rate</dt><dd>{hasCalculated ? `${rate.toFixed(2)}%` : '0%'}</dd></div><div><dt>Loan term</dt><dd>{hasCalculated ? `${years} yrs` : '0 yrs'}</dd></div><div><dt>Estimated total interest</dt><dd>{hasCalculated ? formatPeso(Math.round(calculator.totalInterest)) : '₱0.00'}</dd></div></dl><div className="calculator-note">Illustrative estimate only. Lender rates, approval, and fees vary.</div></aside></section><section className="calculator-breakdown"><div className="breakdown-heading"><div><p className="section-kicker">See the full picture</p><h2>Payment breakdown</h2></div><p>Based on a {rate.toFixed(2)}% fixed annual rate over {years} years.</p></div><div className="breakdown-stats"><div><span>Principal loan</span><strong>{formatPeso(Math.round(calculator.principal))}</strong></div><div><span>Total interest</span><strong>{formatPeso(Math.round(calculator.totalInterest))}</strong></div><div><span>Total payment</span><strong>{formatPeso(Math.round(calculator.totalPayment))}</strong></div><div><span>Cash needed upfront</span><strong>{formatPeso(Math.round(calculator.cashNeeded))}</strong>{includeFees && <small>Includes estimated fees</small>}</div></div><div className="amortization"><div className="amortization-heading"><h3>First 12 monthly payments</h3><span>Principal + interest</span></div><div className="amortization-table-wrap"><table><thead><tr><th>Month</th><th>Principal</th><th>Interest</th><th>Payment</th><th>Balance</th></tr></thead><tbody>{calculator.schedule.map((row) => <tr key={row.month}><td>{row.month}</td><td>{formatPeso(Math.round(row.principal))}</td><td>{formatPeso(Math.round(row.interest))}</td><td>{formatPeso(Math.round(row.payment))}</td><td>{formatPeso(Math.round(row.balance))}</td></tr>)}</tbody></table></div></div></section></PageShell>
}

function MapPage() {
  const { listings, ready } = useCms()
  const mapped = listings.filter((item) => item.status === 'published' && (item.location?.trim() || item.city?.trim()))
  return <PageShell eyebrow="Explore properties" title="Find a property" description="Explore approximate area pins for published properties. Pins are illustrative until verified coordinates are available."><section className="property-map-layout"><PropertyMap listings={mapped} /><aside className="property-map-list"><h2>{mapped.length} properties</h2>{mapped.slice(0, 12).map((item) => <a key={item.id} href="/properties" className="property-map-item"><strong>{item.title}</strong><span>{item.location || item.city}</span></a>)}{mapped.length > 12 && <p>Showing the first 12 nearby listings. Browse the full catalog for all properties.</p>} {!ready && <p>Loading properties…</p>}</aside></section></PageShell>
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

