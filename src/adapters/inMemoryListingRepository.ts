import type { ListingRepository } from '../application/ports'
import type { Listing, ListingQuery } from '../domain/listings'
import { matchesListing } from '../domain/listings'

export const sampleListings: Listing[] = [
  { id: 'kb-001', title: 'Quiet mornings in a light-filled home', location: 'Nuvali, Calamba', city: 'Laguna', type: 'house', transaction: 'sale', price: 12800000, bedrooms: 4, bathrooms: 3, area: 220, image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=82', imageAlt: 'Modern home with a warm exterior and landscaped garden', featured: true, status: 'published', summary: 'A calm, generous layout for families who want room to grow without leaving the city within reach.' },
  { id: 'kb-002', title: 'A city base with room to breathe', location: 'Rockwell, Makati', city: 'Makati', type: 'condo', transaction: 'sale', price: 9800000, bedrooms: 2, bathrooms: 2, area: 86, image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82', imageAlt: 'Bright contemporary living room with large windows', featured: true, status: 'published', summary: 'An easy-to-live-in address with generous light, thoughtful storage, and everyday essentials nearby.' },
  { id: 'kb-003', title: 'Garden lot for a slower next chapter', location: 'Silang, Cavite', city: 'Cavite', type: 'lot', transaction: 'sale', price: 5400000, bedrooms: 0, bathrooms: 0, area: 420, image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=82', imageAlt: 'Green open land with trees under a soft morning sky', featured: false, status: 'published', summary: 'A peaceful piece of land for a home, a garden, or a plan that deserves more space than a city block.' },
  { id: 'kb-004', title: 'The practical first home', location: 'Bacoor, Cavite', city: 'Cavite', type: 'house', transaction: 'sale', price: 6300000, bedrooms: 3, bathrooms: 2, area: 118, image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=82', imageAlt: 'Two-story home with a small front garden and a clean facade', featured: false, status: 'published', summary: 'A straightforward, comfortable home with the spaces that make daily life easier.' },
]

export class InMemoryListingRepository implements ListingRepository {
  async findPublished(query: ListingQuery) { return sampleListings.filter((listing) => listing.status === 'published' && matchesListing(listing, query)) }
}
