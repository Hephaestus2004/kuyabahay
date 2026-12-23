import { useEffect, useState } from 'react'
import type { Listing, ListingQuery } from '../domain/listings'
import { formatPeso } from '../domain/listings'
import { contactDetails } from '../adapters/directContactAdapter'
import { useCases } from '../composition/container'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { Reveal } from './Reveal'
import { SecondaryPage } from './pages'
import { ThemeToggle } from './ThemeToggle'
import { PropertyIntro } from './PropertyIntro'
import './styles.css'

const initialQuery: ListingQuery = { search: '', transaction: 'all', type: 'all', maxPrice: null }

function ListingCard({ listing }: { listing: Listing }) {
  return <article className="listing-card">
    <div className="listing-image-wrap"><img src={listing.image} alt={listing.imageAlt} loading="lazy" /><span className="listing-badge">Sample listing</span><span className="listing-type">{listing.transaction === 'sale' ? 'For sale' : 'For rent'}</span></div>
    <div className="listing-content"><div className="listing-heading"><div><p className="listing-location">{listing.location}</p><h3>{listing.title}</h3></div><strong>{formatPeso(listing.price)}</strong></div><p className="listing-summary">{listing.summary}</p><div className="listing-meta" aria-label="Property details">{listing.type !== 'lot' && <span><Icon name="bed" /> {listing.bedrooms} beds</span>}{listing.type !== 'lot' && <span><Icon name="bath" /> {listing.bathrooms} baths</span>}<span><Icon name="area" /> {listing.area} sqm</span></div><a className="text-link listing-inquiry" href={useCases.messageKuyaBahay(listing)} target={contactDetails.ready ? '_blank' : undefined} rel={contactDetails.ready ? 'noreferrer' : undefined}>{contactDetails.ready ? 'Ask about this place' : 'Inquiry details'} <Icon name="arrow" size={16} /></a></div>
  </article>
}

function HomePage() {
  const [query, setQuery] = useState<ListingQuery>(initialQuery)
  const [listings, setListings] = useState<Listing[]>([])
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => { useCases.searchListings(query).then(setListings) }, [query])
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])
  const updateQuery = <K extends keyof ListingQuery>(key: K, value: ListingQuery[K]) => setQuery((current) => ({ ...current, [key]: value }))

  return <div className="site-shell">
    <header className="site-header"><a className="brand" href="#top" aria-label="Kuya Bahay home"><Logo /></a><button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="home-mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} size={22} /></button><nav id="home-mobile-menu" className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Primary navigation"><a href="/properties">Properties</a><a href="/calculator">Calculator</a><a href="/blog">Blog</a><a href="/about">About</a><a className="mobile-nav-extra" href="/properties/compare">Compare</a><a className="mobile-nav-extra" href="/contact">Contact</a><div className="mobile-nav-extra floating-menu-theme"><span>Appearance</span><ThemeToggle /></div></nav><div className="home-tools"><a href="/properties/compare">Compare</a><ThemeToggle /></div><a className="header-contact" href={useCases.callKuyaBahay()}><Icon name="phone" size={16} /> {contactDetails.ready ? 'Call Kuya' : 'Contact status'}</a></header>
    <main id="top">
      <Reveal><section className="search-band" aria-labelledby="search-heading"><div className="section-intro compact"><h2 id="search-heading">Search around your next chapter.</h2></div><div className="search-controls"><label className="search-field"><Icon name="search" /><span className="sr-only">Search listings</span><input value={query.search} onChange={(event) => updateQuery('search', event.target.value)} placeholder="Search by city, area, or listing" /></label><label><span>Looking for</span><select value={query.transaction} onChange={(event) => updateQuery('transaction', event.target.value as ListingQuery['transaction'])}><option value="all">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option></select></label><label><span>Property type</span><select value={query.type} onChange={(event) => updateQuery('type', event.target.value as ListingQuery['type'])}><option value="all">Any type</option><option value="house">House</option><option value="condo">Condo</option><option value="lot">Lot</option></select></label><label><span>Budget</span><select value={query.maxPrice ?? ''} onChange={(event) => updateQuery('maxPrice', event.target.value ? Number(event.target.value) : null)}><option value="">Any budget</option><option value="7000000">Up to ₱7M</option><option value="10000000">Up to ₱10M</option><option value="15000000">Up to ₱15M</option></select></label></div></section></Reveal>
      <Reveal><section className="listings-section" id="listings" aria-labelledby="listings-heading"><div className="section-heading"><div><h2 id="listings-heading">Places worth a closer look.</h2></div><span className="result-count">{listings.length} sample {listings.length === 1 ? 'listing' : 'listings'}</span></div>{listings.length > 0 ? <div className="listing-grid">{listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div> : <div className="empty-state"><h3>Nothing matches those filters yet.</h3><p>Try a wider area or clear one of your filters. Kuya Bahay can also help you search by hand.</p><button className="button button-dark" onClick={() => setQuery(initialQuery)}>Clear filters</button></div>}<p className="sample-note">The listings above are synthetic demo content for the first build. Replace them with Kuya Bahay’s verified inventory before launch.</p></section></Reveal>
      <Reveal><section className="story-section" id="about"><div className="story-image"><img src="/images/story-home.webp" alt="A welcoming home exterior with a small garden" loading="lazy" decoding="async" /><span className="story-stamp">KB</span></div><div className="story-copy"><h2>Property searching should still feel personal.</h2><p>Kuya Bahay is here to make the search less overwhelming: clearer listings, honest context, and a direct line to someone who can help you think through the next step.</p><a className="text-link" href={useCases.messageKuyaBahay()} target={contactDetails.ready ? '_blank' : undefined} rel={contactDetails.ready ? 'noreferrer' : undefined}>{contactDetails.ready ? 'Talk to Kuya Bahay' : 'Contact status'} <Icon name="arrow" size={16} /></a></div></section></Reveal>
      <Reveal><section className="steps-section" id="how-it-works" aria-labelledby="steps-heading"><div className="section-intro"><h2 id="steps-heading">From shortlist to hello.</h2></div><div className="steps-list"><div><h3>Explore</h3><p>Browse a focused set of places with the details that help you decide if it is worth a closer look.</p></div><div><h3>Ask</h3><p>Send a message or call directly, with the listing already attached to your question.</p></div><div><h3>Move forward</h3><p>Get practical guidance on viewing, next steps, and whether the place fits your plans.</p></div></div></section></Reveal>
      <Reveal><section className="newsletter-section" id="newsletter"><div><h2>Good places, when they appear.</h2><p>Get occasional new-listing notes and practical property updates from Kuya Bahay.</p></div><p className="newsletter-unavailable">Newsletter signup is not available in this demo yet.</p></section></Reveal>
    </main>
    <footer className="site-footer"><div className="footer-main"><div><a className="brand footer-brand" href="#top"><Logo /></a><p className="footer-copy">Thoughtful listings and direct guidance for your next place.</p></div><div className="footer-contact"><span>Talk to Kuya Bahay</span>{contactDetails.ready ? <><a href={useCases.callKuyaBahay()}><Icon name="phone" size={16} /> {contactDetails.phone}</a><a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a></> : <a href="/contact">Contact details pending</a>}</div></div><div className="footer-bottom"><span>© 2026 Kuya Bahay · Demo build</span><span>Privacy · Terms</span></div></footer>
  </div>
}

export default function App() {
  const path = window.location.pathname
  const normalizedPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
  useEffect(() => { document.title = ({ '/': 'Kuya Bahay | Find a place that feels right', '/properties': 'Properties | Kuya Bahay', '/blog': 'Journal | Kuya Bahay', '/about': 'About | Kuya Bahay', '/calculator': 'Mortgage Calculator | Kuya Bahay', '/contact': 'Contact | Kuya Bahay', '/map': 'Property Map | Kuya Bahay', '/properties/compare': 'Compare Properties | Kuya Bahay', '/admin': 'Admin Login | Kuya Bahay', '/login': 'Admin Login | Kuya Bahay' } as Record<string, string>)[normalizedPath] ?? 'Kuya Bahay | Find a place that feels right' }, [normalizedPath])
  if (normalizedPath === '/' || normalizedPath === '') return <PropertyIntro />
  return normalizedPath === '/home' ? <HomePage /> : <SecondaryPage path={normalizedPath} />
}

