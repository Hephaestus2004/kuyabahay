import { useState } from 'react'
import { formatPeso, type Listing } from '../domain/listings'
import { Icon } from './Icon'
import { SiteHeader } from './pages'
import { useCms } from './PublicCmsPages'

function FeaturedHome({ item, lead = false }: { item: Listing; lead?: boolean }) {
  const [failedImage, setFailedImage] = useState('')
  const url = `/properties/${encodeURIComponent(item.id)}`
  return <article className="home-listing">
    <a href={url}>
      <div className="home-photo">
        {item.image && failedImage !== item.image
          ? <img src={item.image} alt={item.imageAlt || item.title} loading={lead ? 'eager' : 'lazy'}
              fetchPriority={lead ? 'high' : 'auto'} onError={() => setFailedImage(item.image)} />
          : <span>Photo unavailable</span>}
      </div>
      <div className="home-caption">
        <div className="home-price"><strong>{formatPeso(item.price)}{item.transaction === 'rent' && ' / month'}</strong><span>For {item.transaction}</span></div>
        <p>{item.location || item.city}</p>
        {lead ? <h2>{item.title}</h2> : <h3>{item.title}</h3>}
        <div className="home-facts">
          {item.type !== 'lot' && <>
            <span>{item.bedrooms === 0 ? 'Studio' : `${item.bedrooms} bed${item.bedrooms === 1 ? '' : 's'}`}</span>
            <span>{item.bathrooms} bath{item.bathrooms === 1 ? '' : 's'}</span>
          </>}
          <span>{item.area} sqm</span>
          <span className="text-link">View property <Icon name="arrow" /></span>
        </div>
      </div>
    </a>
  </article>
}

export function LandingPage() {
  const { listings, ready, synced, retry } = useCms()
  const [lead, ...more] = synced ? listings.filter(item => item.featured && !item.isDemo && item.status === 'published').slice(0, 3) : []
  return <>
    <SiteHeader />
    <main className="landing">
      <section className="home-hero">
        <div className="home-copy">
          <h1>Find a place <span>to call yours.</span></h1>
          <p>Browse homes and lots in the Philippines, or ask Kuya Bahay about a viewing.</p>
          <div className="home-actions">
            <a className="button button-primary" href="/properties">Browse properties <Icon name="arrow" /></a>
            <a className="button button-quiet" href="/contact">Talk to Kuya Bahay</a>
          </div>
        </div>
        <div className="home-folder">
          {lead ? <FeaturedHome key={lead.id} item={lead} lead /> : <div className="home-cover">
            <img src="/images/story-home.webp" alt="" />
            <div role="status">
              {!ready ? 'Loading current listings...' : !synced ? <>We couldn't load properties. <button className="text-link" onClick={() => void retry()}>Retry</button></>
                : listings.length ? <a className="text-link" href="/properties">Explore available properties <Icon name="arrow" /></a>
                : 'No properties are listed right now.'}
            </div>
          </div>}
        </div>
      </section>
      {more.length > 0 && <section className="home-more">
        <div className="home-section-title"><h2>More featured properties</h2>
          <a className="text-link" href="/properties">View all properties <Icon name="arrow" /></a>
        </div>
        <div className="home-pair">{more.map(item => <FeaturedHome key={item.id} item={item} />)}</div>
      </section>}
      <section className="home-help">
        <div><h2>Not sure where to start?</h2><p>Tell Kuya Bahay your preferred area and budget.</p></div>
        <a className="text-link" href="/contact">Contact Kuya Bahay <Icon name="arrow" /></a>
      </section>
    </main>
  </>
}
