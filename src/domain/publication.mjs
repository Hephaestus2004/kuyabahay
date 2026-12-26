const placeholder = /^(?:test(?:ings?)?|demo|sample|dummy|placeholder)(?:[\s_-]+(?:property|listing|house|condo|lot|area|city))?[\s_#-]*\d*$/i
const meaningful = value => typeof value === 'string' && /\p{L}/u.test(value) && !placeholder.test(value.trim())

function validPhoto(value) {
  if (typeof value !== 'string' || /[\s\\]/.test(value)) return false
  if (/^\/(?!\/)[^?#]+/.test(value)) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch { return false }
}

// Broad review ceilings, not estimates of market value. Never clamp submitted data.
export function publicationError(item) {
  if (!item || typeof item.id !== 'string' || !item.id.trim() || item.id.length > 128 || ['.', '..', 'compare'].includes(item.id)) return 'Use a valid, unique property ID.'
  if (item.isDemo !== undefined && item.isDemo !== false) return 'Sample properties cannot be published.'
  // The first five seed records predate isDemo on some saved snapshots.
  if (/^kb-(?:0\d[1-9]|0[1-9]0|100)$/.test(item.id) && /^\/images\/listing-[1-5]\.webp$/.test(item.image) && item.reviewed !== true) return 'Review this legacy sample before publishing.'
  if (item.reviewed !== undefined && item.reviewed !== true) return 'Review this property before publishing.'
  if (!meaningful(item.title) || typeof item.summary !== 'string' || !item.summary.trim()) return 'Add a meaningful title and summary.'
  if (![item.location, item.city].some(meaningful) || [item.location, item.city].some(value => typeof value !== 'string' || placeholder.test(value.trim()))) return 'Add a real location or city.'
  if (!['sale', 'rent'].includes(item.transaction) || !['house', 'condo', 'lot'].includes(item.type)) return 'Choose a property and transaction type.'
  if (!validPhoto(item.image) || (item.images !== undefined && (!Array.isArray(item.images) || !item.images.every(validPhoto)))) return 'Add valid property photos.'
  if (!Number.isSafeInteger(item.price) || item.price < 1 || item.price > 100_000_000_000) return 'Review price: enter whole pesos from 1 to 100,000,000,000.'
  if (!Number.isFinite(item.area) || item.area <= 0 || item.area > 10_000_000) return 'Review area: enter a positive size up to 10,000,000 sqm.'
  for (const count of [item.bedrooms, item.bathrooms]) {
    if (item.type === 'lot' && count === undefined) continue
    if (!Number.isSafeInteger(count) || count < 0 || count > 100) return 'Review room counts: enter whole numbers from 0 to 100.'
  }
  return null
}

export function publicListings(listings) {
  const ids = new Set()
  return listings.filter(item => {
    if (item?.status !== 'published' || publicationError(item) || ids.has(item.id)) return false
    ids.add(item.id)
    return true
  })
}

// Full-document saves must not require repairing unrelated legacy records.
export function invalidPublication(listings, previous) {
  const existing = new Map(previous.map(item => [item.id, item]))
  const ids = new Set()
  for (const item of listings) {
    if (!item || ids.has(item.id)) return 'Invalid or duplicate listing.'
    ids.add(item.id)
    if (item.status !== 'published') continue
    if (JSON.stringify(existing.get(item.id)) === JSON.stringify(item)) continue
    const error = publicationError(item)
    if (error) return error
    if (item.reviewed !== true) return 'Review this property before publishing.'
  }
  return null
}

export function inquiryFields(input, listings) {
  const str = (key, max) => typeof input?.[key] === 'string' ? input[key].trim().slice(0, max) : ''
  const name = str('name', 120), email = str('email', 254), message = str('message', 5000)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) return null
  const { listingId } = input
  if (listingId !== undefined && !publicListings(listings).some(item => item.id === listingId)) return null
  return { name, email, phone: str('phone', 50), subject: str('subject', 120), message, listingId }
}
