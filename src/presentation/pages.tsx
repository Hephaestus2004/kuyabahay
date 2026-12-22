import { FormEvent, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sampleListings } from '../adapters/inMemoryListingRepository'
import { contactDetails } from '../adapters/directContactAdapter'
import { formatPeso } from '../domain/listings'
import { useCases } from '../composition/container'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { Reveal } from './Reveal'

export function SiteHeader() {
  const [dark, setDark] = useState(false)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  return <header className="reference-header"><a className="brand" href="/"><Logo /></a><nav className="reference-nav" aria-label="Primary navigation"><a href="/calculator">Calculator</a><a href="/properties">Properties</a><a href="/agents">Agents</a><a href="/blog">Blog</a><a href="/about">About</a></nav><div className="reference-tools"><a className="utility-link" href="/properties/compare">Compare</a><button className="theme-toggle" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? 'Light' : 'Dark'}</button><a className="login-link" href="/login">Admin login</a></div></header>
}

export function SiteFooter() {
  return <footer className="reference-footer"><div className="footer-main"><div><a className="brand footer-brand" href="/"><Logo /></a><p className="footer-copy">Thoughtful listings and direct guidance for your next place.</p></div><div><h3>Quick Links</h3><a href="/blog">Blog</a><a href="/about">About</a><a href="/contact">Contact Us</a></div><div><h3>Services</h3><a href="/properties">Browse properties</a><a href="/calculator">Mortgage calculator</a><a href="/agents">Find an agent</a></div><div className="footer-contact"><h3>Contact Kuya Bahay</h3><a href={useCases.callKuyaBahay()}><Icon name="phone" size={15} /> {contactDetails.phone}</a><a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a></div></div><div className="footer-bottom"><span>© 2026 Kuya Bahay · Demo build</span><span><a href="/privacy-policy">Privacy</a> · <a href="/terms-of-service">Terms</a> · <a href="/contact">Contact</a></span></div></footer>
}

function PageShell({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return <><SiteHeader /><main className="reference-main"><section className="page-intro"><p className="section-kicker">{eyebrow}</p><h1>{title}</h1><p>{description}</p></section><Reveal>{children}</Reveal></main><SiteFooter /></>
}

function ListingMiniCard({ listing }: { listing: (typeof sampleListings)[number] }) {
  return <article className="mini-listing"><img src={listing.image} alt={listing.imageAlt} /><div><p className="listing-location">{listing.location}</p><h3>{listing.title}</h3><strong>{formatPeso(listing.price)}</strong><a className="text-link" href={useCases.messageKuyaBahay(listing)} target="_blank" rel="noreferrer">Ask about this place <Icon name="arrow" size={15} /></a></div></article>
}

function PropertiesPage() {
  const [type, setType] = useState('all')
  const visible = useMemo(() => type === 'all' ? sampleListings : sampleListings.filter((listing) => listing.type === type), [type])
  return <PageShell eyebrow="Verified listings" title="Find your perfect home" description="Explore Kuya Bahay’s curated property inventory across the Philippines."><section className="catalog-toolbar"><div className="catalog-selects"><label>Region<select><option>All regions</option><option>Metro Manila</option><option>Calabarzon</option></select></label><label>Property type<select value={type} onChange={(event) => setType(event.target.value)}><option value="all">All types</option><option value="house">Residential</option><option value="condo">Condo</option><option value="lot">Land</option></select></label><label>Price<select><option>Any price</option><option>Up to ₱5M</option><option>₱5M - ₱10M</option><option>₱10M+</option></select></label><label>Sort<select><option>Newest</option><option>Price low to high</option><option>Price high to low</option></select></label></div><div className="catalog-summary"><strong>{visible.length}</strong><span>sample properties</span><a className="button button-primary" href="/map">View map <Icon name="arrow" size={16} /></a></div></section><section className="catalog-results"><div className="section-heading"><div><p className="section-kicker">The catalog</p><h2>Places worth a closer look.</h2></div><a className="utility-link" href="/properties/compare">Compare selected</a></div>{visible.length ? <div className="mini-grid">{visible.map((listing) => <ListingMiniCard key={listing.id} listing={listing} />)}</div> : <div className="empty-state"><h3>No properties found</h3><p>Try adjusting your filters or contact Kuya Bahay for a tailored search.</p></div>}</section></PageShell>
}

function AgentsPage() {
  return <PageShell eyebrow="Human guidance" title="Meet the people behind the search" description="Connect with a real estate professional who can help you compare options and move with clarity."><section className="filter-panel"><label>Search by name<input placeholder="Search agents" /></label><label>Region<select><option>All Philippines</option><option>Metro Manila</option><option>Calabarzon</option></select></label><label>Expertise<select><option>All expertise</option><option>Residential</option><option>Commercial</option><option>Land</option></select></label></section><section className="empty-state centered"><div className="empty-icon"><Icon name="message" /></div><h3>Agent profiles are being prepared.</h3><p>For now, contact Kuya Bahay directly and we’ll connect you with the right human guide.</p><a className="button button-primary" href={useCases.messageKuyaBahay()} target="_blank" rel="noreferrer">Message Kuya Bahay <Icon name="arrow" size={16} /></a></section></PageShell>
}

function BlogPage() {
  const categories = ['All posts', 'Home buying', 'Investment', 'Market trends', 'Lifestyle', 'Guides', 'Neighborhoods']
  return <PageShell eyebrow="Kuya Bahay journal" title="Insights for the move ahead" description="Buying guides, neighborhood notes, and practical property context for Filipino buyers."><section className="category-row">{categories.map((category, index) => <button className={index === 0 ? 'category active' : 'category'} key={category}>{category}</button>)}</section><section className="empty-state centered"><div className="empty-icon"><Icon name="area" /></div><h3>Articles are on their way.</h3><p>We’ll publish useful guides and local notes here as the Kuya Bahay library grows.</p></section></PageShell>
}

function AboutPage() {
  return <PageShell eyebrow="Your trusted property partner" title="A more human way to find a place" description="Kuya Bahay makes property searching clearer, more personal, and easier to act on."><section className="about-story"><div><p className="section-kicker">Our story</p><h2>Built around a conversation, not a dashboard.</h2><p>Kuya Bahay exists for buyers who want useful listings and a real person to call when the decision becomes more serious. The experience is designed to make discovery feel calm and the next step feel obvious.</p><p>We curate the details that matter, keep the visitor journey open without forced accounts, and preserve the human context behind every inquiry.</p></div><div className="about-image"><img src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=82" alt="Welcoming home exterior" /></div></section><section className="values-section"><div className="section-intro"><p className="section-kicker">What we stand for</p><h2>Trust is a feature.</h2></div><div className="value-grid"><article><Icon name="check" /><h3>Clear by default</h3><p>Listings and next steps should be easy to understand before a visitor ever needs to ask.</p></article><article><Icon name="message" /><h3>Human when it matters</h3><p>There is always a direct route to Kuya Bahay. No bot wall between a question and a person.</p></article><article><Icon name="area" /><h3>Useful, not noisy</h3><p>We keep the experience focused on places, context, and decisions instead of unnecessary account friction.</p></article></div></section></PageShell>
}

function CalculatorPage() {
  const [price, setPrice] = useState(5000000)
  const [down, setDown] = useState(1000000)
  const [rate, setRate] = useState(7.5)
  const [years, setYears] = useState(15)
  const monthly = useMemo(() => { const principal = Math.max(price - down, 0); const monthlyRate = rate / 100 / 12; const months = years * 12; return monthlyRate === 0 ? principal / months : principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1) }, [price, down, rate, years])
  return <PageShell eyebrow="Plan with confidence" title="Mortgage calculator" description="Estimate monthly payments with a simple Philippines-focused planning tool. Use the result as a guide, then confirm details with your lender."><section className="calculator-layout"><form className="calculator-form" onSubmit={(event) => event.preventDefault()}><h2>Loan details</h2><label>Property price<input type="number" value={price} onChange={(event) => setPrice(Number(event.target.value))} min="100000" /></label><label>Down payment<input type="number" value={down} onChange={(event) => setDown(Number(event.target.value))} min="0" /></label><label>Interest rate (%)<input type="number" value={rate} onChange={(event) => setRate(Number(event.target.value))} min="0" step="0.05" /></label><label>Loan term<select value={years} onChange={(event) => setYears(Number(event.target.value))}>{[5, 10, 15, 20, 25, 30].map((year) => <option key={year} value={year}>{year} years</option>)}</select></label><button className="button button-primary" type="submit">Calculate payment <Icon name="arrow" size={16} /></button></form><aside className="calculator-result"><p className="section-kicker">Estimated payment</p><strong>{formatPeso(Math.round(monthly))}</strong><span>per month</span><dl><div><dt>Loan amount</dt><dd>{formatPeso(Math.max(price - down, 0))}</dd></div><div><dt>Interest rate</dt><dd>{rate}%</dd></div><div><dt>Loan term</dt><dd>{years} years</dd></div></dl></aside></section></PageShell>
}

function ContactPage() {
  const [sent, setSent] = useState(false)
  return <PageShell eyebrow="We’re here to help" title="Contact Kuya Bahay" description="Ask about a listing, request a viewing, or tell us what kind of place you’re looking for."><section className="contact-layout"><form className="contact-form" onSubmit={(event: FormEvent) => { event.preventDefault(); setSent(true) }}><h2>Send a message</h2><div className="field-row"><label>First name<input required placeholder="Juan" /></label><label>Last name<input required placeholder="Dela Cruz" /></label></div><label>Email address<input type="email" required placeholder="juan@example.com" /></label><label>Phone number<input placeholder="+63 9XX XXX XXXX" /></label><label>What can we help with?<select><option>Buying a property</option><option>Renting a property</option><option>Listing inquiry</option><option>General question</option></select></label><label>Message<textarea required placeholder="How can we help you?" rows={5} /></label><button className="button button-primary" type="submit">{sent ? 'Message ready to send' : 'Send message'} <Icon name="arrow" size={16} /></button></form><aside className="contact-aside"><h2>Talk directly</h2><p>Prefer a quicker conversation? Call or message Kuya Bahay directly.</p><a className="contact-line" href={useCases.callKuyaBahay()}><Icon name="phone" />{contactDetails.phone}</a><a className="contact-line" href={useCases.messageKuyaBahay()} target="_blank" rel="noreferrer"><Icon name="message" />Message on WhatsApp</a><a className="contact-line" href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a><div className="map-placeholder"><span>Kuya Bahay · Philippines</span><small>Office location will be added with the client’s confirmed details.</small></div></aside></section></PageShell>
}

function MapPage() {
  return <PageShell eyebrow="Explore the area" title="Property map" description="Search by city, neighborhood, address, or listing reference, then switch back to grid view whenever you want more detail."><section className="map-toolbar"><input placeholder="City, neighborhood, address, or listing reference" /><button className="button button-primary">Search <Icon name="search" size={16} /></button><button className="button button-quiet">Filters</button></section><section className="map-canvas"><iframe title="Map of the Philippines property search area" src="https://www.openstreetmap.org/export/embed.html?bbox=120.94%2C14.48%2C121.12%2C14.72&layer=mapnik" loading="lazy" /><div className="map-controls"><button>+</button><button>−</button></div><div className="map-empty"><Icon name="area" size={28} /><h3>Property locations</h3><p>Published inventory will appear here once the listing adapter is connected.</p><a className="text-link" href="/properties">Back to grid <Icon name="arrow" size={15} /></a></div></section></PageShell>
}

function ComparePage() {
  return <PageShell eyebrow="Make the choice clearer" title="Compare properties" description="Keep a shortlist together and compare the details that matter before you contact Kuya Bahay."><section className="compare-empty"><div className="empty-icon"><Icon name="area" /></div><h2>Your comparison is empty.</h2><p>Add properties from the catalog to compare prices, sizes, and key features side by side.</p><a className="button button-primary" href="/properties">Browse properties <Icon name="arrow" size={16} /></a></section></PageShell>
}

function LoginPage() {
  return <><main className="login-page"><a className="brand" href="/"><span className="brand-mark">KB</span><span><strong>Kuya Bahay</strong><small>Admin workspace</small></span></a><form className="login-card" onSubmit={(event) => event.preventDefault()}><p className="section-kicker">For Kuya Bahay and staff</p><h1>Welcome back.</h1><p>Sign in to manage listings and review inquiries. Visitors never need an account to browse or contact Kuya Bahay.</p><label>Email address<input type="email" placeholder="name@company.com" /></label><label>Password<input type="password" placeholder="Enter your password" /></label><label className="check-row"><input type="checkbox" /> Keep me logged in</label><button className="button button-primary" type="submit">Log in <Icon name="arrow" size={16} /></button><a href="/contact">Need help? Contact Kuya Bahay.</a></form></main></>
}

function LegalPage({ title }: { title: string }) {
  return <PageShell eyebrow="Legal & privacy" title={title} description="Clear, readable information about how Kuya Bahay handles the website and your inquiry data."><article className="legal-content"><h2>{title}</h2><p>This page is a working placeholder for the final client-approved legal copy. It will explain the data we collect, why we collect it, how long we retain it, and how visitors can contact Kuya Bahay about their rights.</p><h3>Information we collect</h3><p>When you contact Kuya Bahay or subscribe to updates, we may receive the information you choose to submit, such as your name, email address, phone number, message, and property interest.</p><h3>How we use it</h3><p>We use that information to respond to inquiries, coordinate property conversations, send requested updates, and improve the service.</p><h3>Your choices</h3><p>You can ask questions about your data, request corrections, or unsubscribe from newsletter messages through the contact route below.</p><a className="text-link" href="/contact">Contact Kuya Bahay <Icon name="arrow" size={15} /></a></article></PageShell>
}

export function SecondaryPage({ path }: { path: string }) {
  if (path === '/properties' || path === '/properties/') return <PropertiesPage />
  if (path === '/properties/compare') return <ComparePage />
  if (path === '/agents' || path === '/agents/') return <AgentsPage />
  if (path === '/blog' || path === '/blog/') return <BlogPage />
  if (path === '/about' || path === '/about/') return <AboutPage />
  if (path === '/calculator' || path === '/calculator/') return <CalculatorPage />
  if (path === '/contact' || path === '/contact/') return <ContactPage />
  if (path === '/map' || path === '/map/') return <MapPage />
  if (path === '/login' || path === '/login/') return <LoginPage />
  if (path === '/privacy-policy' || path === '/terms-of-service' || path === '/cookie-policy') return <LegalPage title={path === '/privacy-policy' ? 'Privacy Policy' : path === '/terms-of-service' ? 'Terms of Service' : 'Cookie Policy'} />
  return <PageShell eyebrow="Page not found" title="That page is not here" description="Return to the Kuya Bahay homepage or browse the property catalog."><section className="empty-state centered"><a className="button button-primary" href="/">Back home <Icon name="arrow" size={16} /></a></section></PageShell>
}
