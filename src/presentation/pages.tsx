import { FormEvent, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sampleListings } from '../adapters/inMemoryListingRepository'
import { contactDetails } from '../adapters/directContactAdapter'
import { formatPeso } from '../domain/listings'
import { useCases } from '../composition/container'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { Reveal } from './Reveal'
import { ThemeToggle } from './ThemeToggle'

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return <header className="reference-header"><a className="brand" href="/"><Logo /></a><button className="floating-menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-site-menu" onClick={() => setMenuOpen((open) => !open)}><Icon name={menuOpen ? 'close' : 'menu'} size={22} /></button><nav className="reference-nav" aria-label="Primary navigation"><a href="/properties">Properties</a><a href="/calculator">Calculator</a><a href="/blog">Blog</a><a href="/about">About</a></nav><div className="reference-tools"><a className="utility-link" href="/properties/compare">Compare</a><ThemeToggle /></div><nav id="mobile-site-menu" className={`floating-menu${menuOpen ? ' is-open' : ''}`} aria-label="Mobile navigation" inert={!menuOpen}><a href="/properties">Properties</a><a href="/calculator">Calculator</a><a href="/blog">Blog</a><a href="/about">About</a><a href="/properties/compare">Compare</a><a href="/contact">Contact</a><div className="floating-menu-theme"><span>Appearance</span><ThemeToggle /></div></nav></header>
}

export function SiteFooter() {
  return <footer className="reference-footer"><div className="footer-main"><div><a className="brand footer-brand" href="/"><Logo /></a><p className="footer-copy">Thoughtful listings and direct guidance for your next place.</p></div><div><h3>Quick Links</h3><a href="/blog">Blog</a><a href="/about">About</a><a href="/contact">Contact Us</a></div><div><h3>Services</h3><a href="/properties">Browse properties</a><a href="/calculator">Mortgage calculator</a></div><div className="footer-contact"><h3>Contact Kuya Bahay</h3>{contactDetails.ready ? <><a href={useCases.callKuyaBahay()}><Icon name="phone" size={15} /> {contactDetails.phone}</a><a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a></> : <a href="/contact">Contact details pending</a>}</div></div><div className="footer-bottom"><span>© 2026 Kuya Bahay · Demo build</span><span><a href="/privacy-policy">Privacy</a> · <a href="/terms-of-service">Terms</a> · <a href="/contact">Contact</a></span></div></footer>
}

function PageShell({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return <><SiteHeader /><main className="reference-main"><section className="page-intro"><p className="section-kicker">{eyebrow}</p><h1>{title}</h1><p>{description}</p></section><Reveal>{children}</Reveal></main><SiteFooter /></>
}

function ListingMiniCard({ listing, selected, onSelect }: { listing: (typeof sampleListings)[number]; selected: boolean; onSelect: (id: string) => void }) {
  return <article className="mini-listing">
    <div className="mini-listing-image"><img src={listing.image} alt={listing.imageAlt} loading="lazy" decoding="async" /><span>Sample listing</span></div>
    <div className="mini-listing-content"><p className="listing-location">{listing.location}</p><h3>{listing.title}</h3><strong>{formatPeso(listing.price)}</strong>
      <p className="mini-listing-meta">{listing.type === 'lot' ? 'Land' : listing.type === 'condo' ? 'Condo' : 'House'} · {listing.area} sqm{listing.bedrooms > 0 ? ` · ${listing.bedrooms} beds` : ''}</p>
      <label className="mini-compare"><input type="checkbox" checked={selected} onChange={() => onSelect(listing.id)} /> Compare this property</label>
      <a className="text-link listing-inquiry" href={useCases.messageKuyaBahay(listing)} target={contactDetails.ready ? '_blank' : undefined} rel={contactDetails.ready ? 'noreferrer' : undefined}>{contactDetails.ready ? 'Ask about this place' : 'Inquiry details'} <Icon name="arrow" size={15} /></a>
    </div>
  </article>
}

export function PropertiesSection({ id, embedded = false }: { id?: string; embedded?: boolean }) {
  const [region, setRegion] = useState('all')
  const [type, setType] = useState('all')
  const [price, setPrice] = useState('all')
  const [sort, setSort] = useState('featured')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const visible = useMemo(() => {
    const result = sampleListings.filter((listing) => (region === 'all' || (region === 'metro' ? listing.city === 'Makati' : listing.city !== 'Makati')) && (type === 'all' || listing.type === type) && (price === 'all' || (price === '5' && listing.price <= 5000000) || (price === '10' && listing.price > 5000000 && listing.price <= 10000000) || (price === '10plus' && listing.price > 10000000)))
    return [...result].sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : Number(b.featured) - Number(a.featured))
  }, [price, region, sort, type])
  const toggleSelection = (listingId: string) => setSelectedIds((current) => current.includes(listingId) ? current.filter((id) => id !== listingId) : [...current, listingId])
  const resetFilters = () => { setRegion('all'); setType('all'); setPrice('all'); setSort('featured') }
  const Heading = embedded ? 'h2' : 'h1'
  return <div id={id} className={embedded ? 'embedded-properties' : undefined}>
    <section className="page-intro"><Heading>Find your perfect home</Heading><p>Explore illustrative Kuya Bahay properties across the Philippines.</p></section>
    <Reveal><section className="catalog-toolbar" aria-label="Property catalog controls">
      <div className="catalog-summary"><strong>{visible.length}</strong><span>sample {visible.length === 1 ? 'property' : 'properties'}</span></div>
      <button className="catalog-filters-toggle" type="button" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen((open) => !open)}>{filtersOpen ? 'Hide filters' : 'Filters'} <Icon name={filtersOpen ? 'close' : 'search'} size={16} /></button>
      <div id="catalog-filters" className={`catalog-selects${filtersOpen ? ' is-open' : ''}`}>
        <label>Region<select value={region} onChange={(event) => setRegion(event.target.value)}><option value="all">All regions</option><option value="metro">Metro Manila</option><option value="calabarzon">Calabarzon</option></select></label>
        <label>Property type<select value={type} onChange={(event) => setType(event.target.value)}><option value="all">All types</option><option value="house">House</option><option value="condo">Condo</option><option value="lot">Land</option></select></label>
        <label>Price<select value={price} onChange={(event) => setPrice(event.target.value)}><option value="all">Any price</option><option value="5">Up to ₱5M</option><option value="10">₱5M–₱10M</option><option value="10plus">Above ₱10M</option></select></label>
        <label>Sort<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured first</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select></label>
        <button className="catalog-reset" type="button" onClick={resetFilters}>Clear filters</button>
      </div>
    </section>
    <section className="catalog-results"><div className="section-heading"><h2>Places worth a closer look.</h2><a className={`utility-link compare-action${selectedIds.length < 2 ? ' is-disabled' : ''}`} aria-disabled={selectedIds.length < 2} href={selectedIds.length >= 2 ? `/properties/compare?ids=${selectedIds.join(',')}` : undefined}>Compare selected ({selectedIds.length})</a></div>
      {visible.length ? <div className="mini-grid">{visible.map((listing) => <ListingMiniCard key={listing.id} listing={listing} selected={selectedIds.includes(listing.id)} onSelect={toggleSelection} />)}</div> : <div className="empty-state"><h3>No properties found</h3><p>Try changing or clearing the filters.</p><button className="button button-dark" type="button" onClick={resetFilters}>Clear filters</button></div>}
    </section></Reveal>
  </div>
}

function PropertiesPage() {
  return <><SiteHeader /><main className="reference-main"><PropertiesSection /></main><SiteFooter /></>
}

function BlogPage() {
  const categories = ['All posts', 'Home buying', 'Investment', 'Market trends', 'Lifestyle', 'Guides', 'Neighborhoods']
  const [activeCategory, setActiveCategory] = useState(categories[0])
  return <PageShell eyebrow="Kuya Bahay journal" title="Insights for the move ahead" description="Buying guides, neighborhood notes, and practical property context for Filipino buyers."><section className="category-row" aria-label="Article categories">{categories.map((category) => <button className={activeCategory === category ? 'category active' : 'category'} key={category} onClick={() => setActiveCategory(category)}>{category}</button>)}</section><section className="empty-state centered"><div className="empty-icon"><Icon name="area" /></div><h3>No {activeCategory.toLowerCase()} articles yet.</h3><p>We’ll publish useful guides and local notes here as the Kuya Bahay library grows.</p></section></PageShell>
}

function AboutPage() {
  return <PageShell eyebrow="Your trusted property partner" title="A more human way to find a place" description="Kuya Bahay makes property searching clearer, more personal, and easier to act on."><section className="about-story"><div><p className="section-kicker">Our story</p><h2>Built around a conversation, not a dashboard.</h2><p>Kuya Bahay exists for buyers who want useful listings and a real person to call when the decision becomes more serious. The experience is designed to make discovery feel calm and the next step feel obvious.</p><p>We curate the details that matter, keep the visitor journey open without forced accounts, and preserve the human context behind every inquiry.</p></div><div className="about-image"><img src="/images/story-home.webp" alt="Welcoming home exterior" loading="lazy" decoding="async" /></div></section><section className="values-section"><div className="section-intro"><p className="section-kicker">What we stand for</p><h2>Trust is a feature.</h2></div><div className="value-grid"><article><Icon name="check" /><h3>Clear by default</h3><p>Listings and next steps should be easy to understand before a visitor ever needs to ask.</p></article><article><Icon name="message" /><h3>Human when it matters</h3><p>There is always a direct route to Kuya Bahay. No bot wall between a question and a person.</p></article><article><Icon name="area" /><h3>Useful, not noisy</h3><p>We keep the experience focused on places, context, and decisions instead of unnecessary account friction.</p></article></div></section></PageShell>
}

function CalculatorPage() {
  const [price, setPrice] = useState(5000000)
  const [down, setDown] = useState(1000000)
  const [rate, setRate] = useState(7.5)
  const [years, setYears] = useState(15)
  const monthly = useMemo(() => { const principal = Math.max(price - down, 0); const monthlyRate = rate / 100 / 12; const months = years * 12; return monthlyRate === 0 ? principal / months : principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1) }, [price, down, rate, years])
  return <PageShell eyebrow="Plan with confidence" title="Mortgage calculator" description="Estimate monthly payments with a simple Philippines-focused planning tool. Use the result as a guide, then confirm details with your lender."><section className="calculator-layout"><form className="calculator-form" onSubmit={(event) => event.preventDefault()}><h2>Loan details</h2><label>Property price<input type="number" value={price} onChange={(event) => setPrice(Number(event.target.value))} min="100000" /></label><label>Down payment<input type="number" value={down} onChange={(event) => setDown(Number(event.target.value))} min="0" /></label><label>Interest rate (%)<input type="number" value={rate} onChange={(event) => setRate(Number(event.target.value))} min="0" step="0.05" /></label><label>Loan term<select value={years} onChange={(event) => setYears(Number(event.target.value))}>{[5, 10, 15, 20, 25, 30].map((year) => <option key={year} value={year}>{year} years</option>)}</select></label><p className="calculator-hint">Estimate updates as you edit the loan details.</p></form><aside className="calculator-result"><p className="section-kicker">Estimated payment</p><strong>{formatPeso(Math.round(monthly))}</strong><span>per month</span><dl><div><dt>Loan amount</dt><dd>{formatPeso(Math.max(price - down, 0))}</dd></div><div><dt>Interest rate</dt><dd>{rate}%</dd></div><div><dt>Loan term</dt><dd>{years} years</dd></div></dl></aside></section></PageShell>
}

function ContactPage() {
  const listingId = new URLSearchParams(window.location.search).get('listing')
  const listing = sampleListings.find((item) => item.id === listingId)
  const openDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!contactDetails.ready) return
    const data = new FormData(event.currentTarget)
    const subject = listing ? `Question about ${listing.title}` : 'Property inquiry'
    const body = `Name: ${data.get('firstName')} ${data.get('lastName')}
Email: ${data.get('email')}
Phone: ${data.get('phone') || 'Not provided'}
Topic: ${data.get('topic')}

${data.get('message')}`
    window.location.href = `mailto:${contactDetails.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }
  return <PageShell eyebrow="We're here to help" title="Contact Kuya Bahay" description="Ask about a listing, request a viewing, or tell us what kind of place you're looking for."><section className="contact-layout">
    {contactDetails.ready ? <form className="contact-form" onSubmit={openDraft}><h2>Prepare an inquiry</h2><p>Your email app will open a draft. Review and send it there.</p>{listing && <p className="inquiry-context">About: {listing.title} · {listing.location}</p>}<div className="field-row"><label>First name<input name="firstName" required autoComplete="given-name" /></label><label>Last name<input name="lastName" required autoComplete="family-name" /></label></div><label>Email address<input name="email" type="email" required autoComplete="email" /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" /></label><label>What can we help with?<select name="topic"><option>Buying a property</option><option>Listing inquiry</option><option>General question</option></select></label><label>Message<textarea name="message" required rows={5} /></label><button className="button button-primary" type="submit">Open email draft <Icon name="arrow" size={16} /></button></form> : <div className="contact-form contact-unavailable"><h2>Contact is being set up</h2><p>This is a demo. No inquiry can be sent yet, so please don't enter personal details.</p>{listing && <p className="inquiry-context">Your interest: {listing.title} · {listing.location}</p>}<a className="button button-quiet" href="/properties">Back to sample properties</a></div>}
    <aside className="contact-aside"><h2>Talk directly</h2>{contactDetails.ready ? <><p>Prefer a quicker conversation? Call or message Kuya Bahay directly.</p><a className="contact-line" href={useCases.callKuyaBahay()}><Icon name="phone" />{contactDetails.phone}</a><a className="contact-line" href={useCases.messageKuyaBahay()} target="_blank" rel="noreferrer"><Icon name="message" />Message on WhatsApp</a><a className="contact-line" href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a></> : <p>Phone, WhatsApp, and email will appear here when Kuya Bahay confirms the contact details.</p>}</aside>
  </section></PageShell>
}

function MapPage() {
  return <PageShell eyebrow="Explore the area" title="Property map" description="Map locations are not available for the illustrative listings yet."><section className="map-unavailable"><h2>Map view is coming later.</h2><p>These sample homes have no verified coordinates. Browse the catalog for photos, prices, and property details instead.</p><a className="button button-primary" href="/properties">View sample properties <Icon name="arrow" size={16} /></a></section></PageShell>
}

function ComparePage() {
  const selectedIds = new URLSearchParams(window.location.search).get('ids')?.split(',') ?? []
  const selected = selectedIds.map((id) => sampleListings.find((listing) => listing.id === id)).filter((listing): listing is (typeof sampleListings)[number] => Boolean(listing))
  return <PageShell eyebrow="Make the choice clearer" title="Compare properties" description="Compare the details of illustrative homes before asking a question.">
    {selected.length >= 2 ? <section className="compare-list"><div className="compare-grid">{selected.map((listing) => <article className="compare-card" key={listing.id}><img src={listing.image} alt={listing.imageAlt} /><h2>{listing.title}</h2><p>{listing.location}</p><strong>{formatPeso(listing.price)}</strong><dl><div><dt>Type</dt><dd>{listing.type === 'lot' ? 'Land' : listing.type === 'condo' ? 'Condo' : 'House'}</dd></div><div><dt>Area</dt><dd>{listing.area} sqm</dd></div>{listing.type !== 'lot' && <><div><dt>Bedrooms</dt><dd>{listing.bedrooms}</dd></div><div><dt>Bathrooms</dt><dd>{listing.bathrooms}</dd></div></>}</dl><a className="text-link" href={useCases.messageKuyaBahay(listing)}>{contactDetails.ready ? 'Ask about this place' : 'Inquiry details'} <Icon name="arrow" size={16} /></a></article>)}</div><a className="button button-quiet" href="/properties">Choose different properties</a></section> : <section className="compare-empty"><h2>Choose at least two properties.</h2><p>Use the comparison checkboxes on the sample property cards, then return here.</p><a className="button button-primary" href="/properties">Browse sample properties <Icon name="arrow" size={16} /></a></section>}
  </PageShell>
}

function LoginPage() {
  return <><main className="login-page"><a className="brand" href="/"><Logo /></a><div className="login-card"><h1>Admin access is coming later.</h1><p>This demo does not accept sign-ins or credentials. Public visitors can browse the sample catalog without an account.</p><a className="button button-primary" href="/properties">Browse sample properties <Icon name="arrow" size={16} /></a></div></main></>
}

function LegalPage({ title }: { title: string }) {
  return <PageShell eyebrow="Legal & privacy" title={title} description="Clear, readable information about how Kuya Bahay handles the website and your inquiry data."><article className="legal-content"><h2>{title}</h2><p>This page is a working placeholder for the final client-approved legal copy. It will explain the data we collect, why we collect it, how long we retain it, and how visitors can contact Kuya Bahay about their rights.</p><h3>Information we collect</h3><p>When you contact Kuya Bahay or subscribe to updates, we may receive the information you choose to submit, such as your name, email address, phone number, message, and property interest.</p><h3>How we use it</h3><p>We use that information to respond to inquiries, coordinate property conversations, send requested updates, and improve the service.</p><h3>Your choices</h3><p>You can ask questions about your data, request corrections, or unsubscribe from newsletter messages through the contact route below.</p><a className="text-link" href="/contact">Contact Kuya Bahay <Icon name="arrow" size={15} /></a></article></PageShell>
}

export function SecondaryPage({ path }: { path: string }) {
  if (path === '/properties' || path === '/properties/') return <PropertiesPage />
  if (path === '/properties/compare') return <ComparePage />
  if (path === '/blog' || path === '/blog/') return <BlogPage />
  if (path === '/about' || path === '/about/') return <AboutPage />
  if (path === '/calculator' || path === '/calculator/') return <CalculatorPage />
  if (path === '/contact' || path === '/contact/') return <ContactPage />
  if (path === '/map' || path === '/map/') return <MapPage />
  if (path === '/admin' || path === '/admin/' || path === '/login' || path === '/login/') return <LoginPage />
  if (path === '/privacy-policy' || path === '/terms-of-service' || path === '/cookie-policy') return <LegalPage title={path === '/privacy-policy' ? 'Privacy Policy' : path === '/terms-of-service' ? 'Terms of Service' : 'Cookie Policy'} />
  return <PageShell eyebrow="Page not found" title="That page is not here" description="Return to the Kuya Bahay homepage or browse the property catalog."><section className="empty-state centered"><a className="button button-primary" href="/">Back home <Icon name="arrow" size={16} /></a></section></PageShell>
}

