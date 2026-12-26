import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { formatPeso, type Listing } from '../domain/listings'
import { PageShell } from './pages'
import { useCms } from './PublicCmsPages'

type Pin = { listing: Listing; point: [number, number] }
const propertyUrl = (id: string) => `/properties/${encodeURIComponent(id)}`

const areaCoordinates: Record<string, [number, number]> = {
  'Quezon City': [14.676, 121.0437], Pasig: [14.5764, 121.0851], Taguig: [14.5176, 121.0509], Mandaluyong: [14.5794, 121.0359], Manila: [14.5995, 120.9842], Parañaque: [14.4793, 121.0198], Muntinlupa: [14.4081, 121.0415], Marikina: [14.6507, 121.1029], Antipolo: [14.5865, 121.176], 'Santa Rosa': [14.3122, 121.1114], Calamba: [14.2117, 121.1657], Imus: [14.4297, 120.9367], Dasmariñas: [14.3294, 120.9367], Lipa: [13.9411, 121.1631], 'Cebu City': [10.3157, 123.8854], 'Iloilo City': [10.7202, 122.5621], 'Davao City': [7.1907, 125.4553], Baguio: [16.4023, 120.596], Angeles: [15.145, 120.5887], Makati: [14.5547, 121.0244], Cavite: [14.2456, 120.8789], Laguna: [14.2691, 121.4113], Caloocan: [14.6488, 120.967],
}

const jitter = (id: string) => {
  let hash = 0
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) | 0
  return [((hash % 100) - 50) / 10000, (((hash / 100) | 0) % 100 - 50) / 10000] as [number, number]
}

const centers = new Map(Object.entries(areaCoordinates).map(([area, center]) => [area.toLowerCase(), center]))

export function MapPage() {
  const { listings, ready, synced } = useCms()
  const pins: Pin[] = []
  const unmapped: Listing[] = []
  for (const listing of listings) {
    if (listing.status !== 'published') continue
    const areas = [listing.city, ...(listing.location || '').split(',')]
    const center = areas.map(area => centers.get(area?.trim().toLowerCase())).find(Boolean)
    if (!center) {
      unmapped.push(listing)
      continue
    }
    const [lat, lng] = jitter(listing.id)
    pins.push({ listing, point: [center[0] + lat, center[1] + lng] })
  }

  return <PageShell title="Find a property" description="Pins show approximate areas, not exact property addresses.">
    {!ready ? <p className="empty-state centered" role="status">Loading properties…</p>
      : !synced && !listings.length ? <p className="empty-state centered" role="alert">Properties couldn’t load. <a className="text-link" href="/map">Try again</a></p>
      : <section className="property-map-layout">
        <PropertyMap pins={pins} />
        <aside className="property-map-list" aria-label="Property listings">
          {!synced && <p role="status">Showing the last available listings. <a className="text-link" href="/map">Reload map</a></p>}
          <h2>{pins.length} {pins.length === 1 ? 'property' : 'properties'} on the map</h2>
          {!pins.length && <p>{unmapped.length ? 'No listings have a known map area yet.' : 'No properties are available right now.'}</p>}
          {pins.map(({ listing }) => <MapItem key={listing.id} listing={listing} />)}
          {unmapped.length > 0 && <>
            <h2>{unmapped.length} not on the map</h2>
            <p>Map locations aren’t available for these properties.</p>
            {unmapped.map(listing => <MapItem key={listing.id} listing={listing} />)}
          </>}
        </aside>
      </section>}
  </PageShell>
}

function MapItem({ listing }: { listing: Listing }) {
  return <a href={propertyUrl(listing.id)} className="property-map-item">
    <strong>{listing.title}</strong>
    <span>{listing.location?.trim() || listing.city}</span>
    <span>{formatPeso(listing.price)}{listing.transaction === 'rent' && ' / month'}</span>
  </a>
}

function propertyPopup(listing: Listing) {
  const popup = document.createElement('article')
  popup.className = 'property-map-popup'
  const link = document.createElement('a')
  link.href = propertyUrl(listing.id)
  const title = document.createElement('strong')
  title.textContent = listing.title
  link.append(title)
  popup.append(link)
  const details = [listing.bedrooms && `${listing.bedrooms} bed`, listing.bathrooms && `${listing.bathrooms} bath`, listing.area && `${listing.area} sqm`].filter(Boolean).join(' · ')
  const fields = {
    span: listing.location?.trim() || listing.city,
    b: formatPeso(listing.price) + (listing.transaction === 'rent' ? ' / month' : ''),
    small: details,
    em: `Approximate area pin · ${listing.type}`,
  }
  for (const [tag, text] of Object.entries(fields)) {
    if (!text) continue
    const element = document.createElement(tag)
    element.textContent = text
    popup.append(element)
  }
  return popup
}

function PropertyMap({ pins }: { pins: Pin[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const map = L.map(ref.current, { scrollWheelZoom: true, doubleClickZoom: true, touchZoom: true, dragging: true, keyboard: true, zoomControl: true }).setView([14.5995, 120.9842], 6)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' }).addTo(map)
    pins.forEach(({ listing, point }) => {
      const icon = L.divIcon({ className: `property-map-marker property-map-marker-${listing.type}`, html: '<span><img src="/favicon.svg" alt="" /></span>', iconSize: [38, 46], iconAnchor: [19, 46], popupAnchor: [0, -42] })
      L.marker(point, { icon, title: listing.title }).addTo(map).bindPopup(() => propertyPopup(listing), { maxWidth: Math.min(260, map.getSize().x - 64), autoPanPaddingTopLeft: [12, 145] })
    })
    if (pins.length) map.fitBounds(pins.map(pin => pin.point), { paddingTopLeft: [24, 170], paddingBottomRight: [24, 48], maxZoom: 12 })
    return () => { map.remove() }
  }, [pins])
  return <div className="property-map-frame"><div className="property-map-hint">Scroll or pinch to zoom · Drag to explore · Click a pin for details</div><div className="property-map-legend" aria-label="Property type legend"><strong>Property types</strong><span><i className="property-map-swatch property-map-swatch-house" />House</span><span><i className="property-map-swatch property-map-swatch-condo" />Condo</span><span><i className="property-map-swatch property-map-swatch-lot" />Lot</span></div><div ref={ref} className="property-map-leaflet" aria-label="OpenStreetMap showing approximate property areas" /></div>
}
