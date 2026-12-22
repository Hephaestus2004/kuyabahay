import type { ContactAdapter, ListingRepository, NewsletterAdapter } from './ports'
import type { Listing, ListingQuery } from '../domain/listings'

export const createUseCases = (dependencies: { listings: ListingRepository; contact: ContactAdapter; newsletter: NewsletterAdapter }) => ({
  searchListings: (query: ListingQuery): Promise<Listing[]> => dependencies.listings.findPublished(query),
  callKuyaBahay: () => dependencies.contact.callHref(),
  messageKuyaBahay: (listing?: Listing) => dependencies.contact.messageHref(listing),
  subscribeToNewsletter: (email: string) => dependencies.newsletter.subscribe(email),
})

export type KuyaBahayUseCases = ReturnType<typeof createUseCases>
