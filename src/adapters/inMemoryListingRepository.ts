import type { ListingRepository } from '../application/ports'
import type { ListingQuery } from '../domain/listings'
import { matchesListing } from '../domain/listings'
import { readCms } from './localCmsStore'

export { sampleListings } from './sampleListings'

export class InMemoryListingRepository implements ListingRepository {
  async findPublished(query: ListingQuery) { return readCms().listings.filter((listing) => listing.status === 'published' && matchesListing(listing, query)) }
}

