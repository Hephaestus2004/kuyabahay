import type { Listing } from '../domain/listings'

const originalListings: Listing[] = [
  { id: 'kb-001', title: 'Quiet mornings in a light-filled home', location: 'Nuvali, Calamba', city: 'Laguna', type: 'house', transaction: 'sale', price: 12800000, bedrooms: 4, bathrooms: 3, area: 220, image: '/images/listing-1.webp', imageAlt: 'Modern home with a warm exterior and landscaped garden', featured: true, status: 'published', summary: 'A calm, generous layout for families who want room to grow without leaving the city within reach.' },
  { id: 'kb-002', title: 'A city base with room to breathe', location: 'Rockwell, Makati', city: 'Makati', type: 'condo', transaction: 'sale', price: 9800000, bedrooms: 2, bathrooms: 2, area: 86, image: '/images/listing-2.webp', imageAlt: 'Bright contemporary living room with large windows', featured: true, status: 'published', summary: 'An easy-to-live-in address with generous light, thoughtful storage, and everyday essentials nearby.' },
  { id: 'kb-003', title: 'Garden lot for a slower next chapter', location: 'Silang, Cavite', city: 'Cavite', type: 'lot', transaction: 'sale', price: 5400000, bedrooms: 0, bathrooms: 0, area: 420, image: '/images/listing-3.webp', imageAlt: 'Green open land with trees under a soft morning sky', featured: false, status: 'published', summary: 'A peaceful piece of land for a home, a garden, or a plan that deserves more space than a city block.' },
  { id: 'kb-004', title: 'The practical first home', location: 'Bacoor, Cavite', city: 'Cavite', type: 'house', transaction: 'sale', price: 6300000, bedrooms: 3, bathrooms: 2, area: 118, image: '/images/listing-4.webp', imageAlt: 'Two-story home with a small front garden and a clean facade', featured: false, status: 'published', summary: 'A straightforward, comfortable home with the spaces that make daily life easier.' },
  { id: 'kb-005', title: 'A quieter view above the city', location: 'Tagaytay, Cavite', city: 'Cavite', type: 'condo', transaction: 'sale', price: 7600000, bedrooms: 2, bathrooms: 2, area: 74, image: '/images/listing-5.webp', imageAlt: 'Minimal apartment interior with wide windows and a soft neutral palette', featured: false, status: 'published', summary: 'A light-filled weekend base with a calmer pace and room for the essentials.' },
]

const areas = [
  { location: 'Diliman, Quezon City', city: 'Quezon City', sale: 1.25, rent: 1.15 },
  { location: 'Kapitolyo, Pasig', city: 'Pasig', sale: 1.35, rent: 1.25 },
  { location: 'Ususan, Taguig', city: 'Taguig', sale: 1.5, rent: 1.4 },
  { location: 'Highway Hills, Mandaluyong', city: 'Mandaluyong', sale: 1.3, rent: 1.25 },
  { location: 'Malate, Manila', city: 'Manila', sale: 1.2, rent: 1.2 },
  { location: 'BF Homes, Parañaque', city: 'Parañaque', sale: 1.35, rent: 1.2 },
  { location: 'Alabang, Muntinlupa', city: 'Muntinlupa', sale: 1.45, rent: 1.3 },
  { location: 'Concepcion Uno, Marikina', city: 'Marikina', sale: 1.1, rent: 1.05 },
  { location: 'San Isidro, Antipolo', city: 'Antipolo', sale: 1.05, rent: 0.9 },
  { location: 'Balibago, Santa Rosa', city: 'Santa Rosa', sale: 1.15, rent: 1 },
  { location: 'Poblacion, Calamba', city: 'Calamba', sale: 0.95, rent: 0.85 },
  { location: 'Poblacion, Imus', city: 'Imus', sale: 0.95, rent: 0.85 },
  { location: 'Salawag, Dasmariñas', city: 'Dasmariñas', sale: 0.9, rent: 0.8 },
  { location: 'Poblacion, Lipa', city: 'Lipa', sale: 0.9, rent: 0.8 },
  { location: 'Lahug, Cebu City', city: 'Cebu City', sale: 1.15, rent: 1.1 },
  { location: 'Mandurriao, Iloilo City', city: 'Iloilo City', sale: 0.95, rent: 0.9 },
  { location: 'Lanang, Davao City', city: 'Davao City', sale: 1.05, rent: 0.95 },
  { location: 'Camp 7, Baguio', city: 'Baguio', sale: 1.2, rent: 1.05 },
  { location: 'Balibago, Angeles', city: 'Angeles', sale: 1, rent: 0.9 },
] as const

const styles = [
  { title: 'Family home', type: 'house', transaction: 'sale', price: 8200000, bedrooms: 4, bathrooms: 3, area: 180, image: 1, imageAlt: 'Sample image of a modern house with a landscaped garden', summary: 'A sample family home with flexible living space and room for everyday routines.' },
  { title: 'City condo', type: 'condo', transaction: 'sale', price: 6200000, bedrooms: 2, bathrooms: 2, area: 78, image: 2, imageAlt: 'Sample image of a bright apartment living room', summary: 'A sample condo with a practical layout for city living.' },
  { title: 'Residential lot', type: 'lot', transaction: 'sale', price: 3100000, bedrooms: 0, bathrooms: 0, area: 320, image: 3, imageAlt: 'Sample image of an open green lot', summary: 'A sample residential lot for exploring land options; site details are illustrative.' },
  { title: 'Condo for rent', type: 'condo', transaction: 'rent', price: 32000, bedrooms: 1, bathrooms: 1, area: 48, image: 5, imageAlt: 'Sample image of a neutral apartment interior', summary: 'A sample monthly rental with a compact, easy-to-maintain layout.' },
  { title: 'House for rent', type: 'house', transaction: 'rent', price: 48000, bedrooms: 3, bathrooms: 2, area: 135, image: 4, imageAlt: 'Sample image of a two-story house with a front garden', summary: 'A sample monthly rental with space for a household to settle in.' },
] as const

export const sampleListings: Listing[] = [
  ...originalListings,
  ...areas.flatMap((area, areaIndex) => styles.map((style, styleIndex) => ({
    id: `kb-${String(6 + areaIndex * styles.length + styleIndex).padStart(3, '0')}`,
    title: `${style.title} in ${area.city}`,
    location: area.location,
    city: area.city,
    type: style.type,
    transaction: style.transaction,
    price: Math.round(style.price * (style.transaction === 'sale' ? area.sale : area.rent) / 1000) * 1000,
    bedrooms: style.bedrooms,
    bathrooms: style.bathrooms,
    area: style.area + (areaIndex % 5 - 2) * (style.type === 'lot' ? 20 : 4),
    image: `/images/listing-${style.image}.webp`,
    imageAlt: style.imageAlt,
    featured: false,
    status: 'published' as const,
    summary: style.summary,
    isDemo: true,
  }))),
]
