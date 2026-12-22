import type { Listing, ListingQuery } from '../domain/listings'

export interface ListingRepository { findPublished(query: ListingQuery): Promise<Listing[]> }
export interface ContactAdapter { callHref(): string; messageHref(listing?: Listing): string }
export interface NewsletterAdapter { subscribe(email: string): Promise<void> }
