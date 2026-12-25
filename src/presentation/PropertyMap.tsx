import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { formatPeso, type Listing } from '../domain/listings'

type Props = { listings: Listing[] }

const areaCoordinates: Record<string, [number, number]> = {
  'Quezon City': [14.676, 121.0437], Pasig: [14.5764, 121.0851], Taguig: [14.5176, 121.0509], Mandaluyong: [14.5794, 121.0359], Manila: [14.5995, 120.9842], Parañaque: [14.4793, 121.0198], Muntinlupa: [14.4081, 121.0415], Marikina: [14.6507, 121.1029], Antipolo: [14.5865, 121.176], 'Santa Rosa': [14.3122, 121.1114], Calamba: [14.2117, 121.1657], Imus: [14.4297, 120.9367], Dasmariñas: [14.3294, 120.9367], Lipa: [13.9411, 121.1631], 'Cebu City': [10.3157, 123.8854], 'Iloilo City': [10.7202, 122.5621], 'Davao City': [7.1907, 125.4553], Baguio: [16.4023, 120.596], Angeles: [15.145, 120.5887], Makati: [14.5547, 121.0244], Cavite: [14.2456, 120.8789], Laguna: [14.2691, 121.4113], Caloocan: [14.6488, 120.967],
}

const jitter = (id: string) => {
  let hash = 0
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) | 0
  return [((hash % 100) - 50) / 10000, (((hash / 100) | 0) % 100 - 50) / 10000] as [number, number]
}

export function PropertyMap({ listings }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const map = L.map(ref.current, { scrollWheelZoom: true, doubleClickZoom: true, touchZoom: true, dragging: true, keyboard: true, zoomControl: true }).setView([14.5995, 120.9842], 6)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map)
    const bounds: [number, number][] = []
    listings.forEach((listing) => {
      const locationParts = listing.location.split(',')
      const area = locationParts[locationParts.length - 1]?.trim() || ''
      const center = areaCoordinates[listing.city] || areaCoordinates[area]
      if (!center) return
      const [latJitter, lngJitter] = jitter(listing.id)
      const point: [number, number] = [center[0] + latJitter, center[1] + lngJitter]
      bounds.push(point)
      const details = `${listing.bedrooms ? `${listing.bedrooms} bed · ` : ''}${listing.bathrooms ? `${listing.bathrooms} bath · ` : ''}${listing.area} sqm`
      const icon = L.divIcon({ className: `property-map-marker property-map-marker-${listing.type}`, html: '<span><img src="/favicon.svg" alt="" /></span>', iconSize: [38, 46], iconAnchor: [19, 46], popupAnchor: [0, -42] })
      const popup = `<article class="property-map-popup"><strong>${listing.title}</strong><span>${listing.location || listing.city}</span><b>${formatPeso(listing.price)}</b><small>${details}</small><em>Approximate area pin · ${listing.type}</em></article>`
      L.marker(point, { icon }).addTo(map).bindPopup(popup, { maxWidth: 260 })
    })
    if (bounds.length) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 12 })
    return () => { map.remove() }
  }, [listings])
  return <div className="property-map-frame"><div className="property-map-hint">Scroll or pinch to zoom · Drag to explore · Click a pin for details</div><div className="property-map-legend" aria-label="Property type legend"><strong>Property types</strong><span><i className="property-map-swatch property-map-swatch-house" />House</span><span><i className="property-map-swatch property-map-swatch-condo" />Condo</span><span><i className="property-map-swatch property-map-swatch-lot" />Lot</span></div><div ref={ref} className="property-map-leaflet" aria-label="OpenStreetMap showing approximate property areas" /></div>
}
