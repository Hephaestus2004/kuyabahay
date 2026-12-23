import type { ListingRepository } from '../application/ports'
import type { Listing, ListingQuery } from '../domain/listings'
import { matchesListing } from '../domain/listings'

export const sampleListings: Listing[] = [
  { id: 'kb-001', title: 'Quiet mornings in a light-filled home', location: 'Nuvali, Calamba', city: 'Laguna', type: 'house', transaction: 'sale', price: 12800000, bedrooms: 4, bathrooms: 3, area: 220, image: '/images/listing-1.webp', imageAlt: 'Modern home with a warm exterior and landscaped garden', featured: true, status: 'published', summary: 'A calm, generous layout for families who want room to grow without leaving the city within reach.' },
  { id: 'kb-002', title: 'A city base with room to breathe', location: 'Rockwell, Makati', city: 'Makati', type: 'condo', transaction: 'sale', price: 9800000, bedrooms: 2, bathrooms: 2, area: 86, image: '/images/listing-2.webp', imageAlt: 'Bright contemporary living room with large windows', featured: true, status: 'published', summary: 'An easy-to-live-in address with generous light, thoughtful storage, and everyday essentials nearby.' },
  { id: 'kb-003', title: 'Garden lot for a slower next chapter', location: 'Silang, Cavite', city: 'Cavite', type: 'lot', transaction: 'sale', price: 5400000, bedrooms: 0, bathrooms: 0, area: 420, image: '/images/listing-3.webp', imageAlt: 'Green open land with trees under a soft morning sky', featured: false, status: 'published', summary: 'A peaceful piece of land for a home, a garden, or a plan that deserves more space than a city block.' },
  { id: 'kb-004', title: 'The practical first home', location: 'Bacoor, Cavite', city: 'Cavite', type: 'house', transaction: 'sale', price: 6300000, bedrooms: 3, bathrooms: 2, area: 118, image: '/images/listing-4.webp', imageAlt: 'Two-story home with a small front garden and a clean facade', featured: false, status: 'published', summary: 'A straightforward, comfortable home with the spaces that make daily life easier.' },
  { id: 'kb-005', title: 'A quieter view above the city', location: 'Tagaytay, Cavite', city: 'Cavite', type: 'condo', transaction: 'sale', price: 7600000, bedrooms: 2, bathrooms: 2, area: 74, image: '/images/listing-5.webp', imageAlt: 'Minimal apartment interior with wide windows and a soft neutral palette', featured: false, status: 'published', summary: 'A light-filled weekend base with a calmer pace and room for the essentials.' },
]

export class InMemoryListingRepository implements ListingRepository {
  async findPublished(query: ListingQuery) { return sampleListings.filter((listing) => listing.status === 'published' && matchesListing(listing, query)) }
}

