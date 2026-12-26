export type TransactionType = 'sale' | 'rent'
export type PropertyType = 'house' | 'condo' | 'lot'

export type Listing = {
  id: string
  title: string
  location: string
  city: string
  type: PropertyType
  transaction: TransactionType
  price: number
  bedrooms: number
  bathrooms: number
  area: number
  image: string
  imageAlt: string
  images?: string[]
  featured: boolean
  status: 'draft' | 'published' | 'reserved' | 'sold' | 'archived'
  summary: string
  isDemo?: boolean
  reviewed?: boolean
}

export type ListingQuery = {
  search: string
  transaction: 'all' | TransactionType
  type: 'all' | PropertyType
  maxPrice: number | null
}

export const formatPeso = (value: number) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(value)

export const matchesListing = (listing: Listing, query: ListingQuery) => {
  const search = query.search.trim().toLowerCase()
  const searchable = `${listing.title} ${listing.location} ${listing.city} ${listing.type}`.toLowerCase()
  return (!search || searchable.includes(search)) && (query.transaction === 'all' || listing.transaction === query.transaction) && (query.type === 'all' || listing.type === query.type) && (query.maxPrice === null || listing.price <= query.maxPrice)
}
