import { createUseCases } from '../application/useCases'
import { DirectContactAdapter, LocalNewsletterAdapter } from '../adapters/directContactAdapter'
import { InMemoryListingRepository } from '../adapters/inMemoryListingRepository'

export const useCases = createUseCases({ listings: new InMemoryListingRepository(), contact: new DirectContactAdapter(), newsletter: new LocalNewsletterAdapter() })
