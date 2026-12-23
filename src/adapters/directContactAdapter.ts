import type { ContactAdapter, NewsletterAdapter } from '../application/ports'
import type { Listing } from '../domain/listings'
import { readCms, updateCms } from './localCmsStore'

const phone = '+639171234567'
const email = 'hello@kuyabahay.com'

export class DirectContactAdapter implements ContactAdapter {
  callHref() { return `tel:${readCms().contact.phone}` }
  messageHref(listing?: Listing) {
    const message = listing ? `Hi Kuya Bahay, I’m interested in “${listing.title}” in ${listing.location}.` : 'Hi Kuya Bahay, I’d like help finding a property.'
    return `https://wa.me/${readCms().contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
  }
}

export class LocalNewsletterAdapter implements NewsletterAdapter {
  async subscribe(emailAddress: string) {
    if (!emailAddress.includes('@')) throw new Error('Please enter a valid email address.')
    const normalized = emailAddress.trim().toLowerCase()
    if (import.meta.env.DEV) {
      await updateCms((data) => ({ ...data, subscribers: [...new Set([...data.subscribers, normalized])] }))
      return
    }
    const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: normalized }) })
    if (!response.ok) throw new Error('Could not subscribe')
  }
}

export const contactDetails = { get phone() { return readCms().contact.phone || phone }, get email() { return readCms().contact.email || email } }
