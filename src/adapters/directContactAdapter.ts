import type { ContactAdapter, NewsletterAdapter } from '../application/ports'
import type { Listing } from '../domain/listings'

const phone = import.meta.env.VITE_KUYA_PHONE?.trim() ?? ''
const email = import.meta.env.VITE_KUYA_EMAIL?.trim() ?? ''
const ready = Boolean(phone && email)

export class DirectContactAdapter implements ContactAdapter {
  callHref() { return ready ? `tel:${phone}` : '/contact' }
  messageHref(listing?: Listing) {
    if (!ready) return listing ? `/contact?listing=${encodeURIComponent(listing.id)}` : '/contact'
    const message = listing ? `Hi Kuya Bahay, I’m interested in “${listing.title}” in ${listing.location}.` : 'Hi Kuya Bahay, I’d like help finding a property.'
    return `https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(message)}`
  }
}

export class LocalNewsletterAdapter implements NewsletterAdapter {
  async subscribe(emailAddress: string) {
    if (!emailAddress.includes('@')) throw new Error('Please enter a valid email address.')
    window.localStorage.setItem('kuya-bahay-newsletter', emailAddress.trim().toLowerCase())
  }
}

export const contactDetails = { phone, email, ready }
