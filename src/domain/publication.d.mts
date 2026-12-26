export function publicationError(item: unknown): string | null
export function publicListings<T>(listings: T[]): T[]
export function invalidPublication(listings: unknown[], previous: unknown[]): string | null
export function inquiryFields(input: unknown, listings: unknown[]): { name: string; email: string; phone: string; subject: string; message: string; listingId?: string } | null
