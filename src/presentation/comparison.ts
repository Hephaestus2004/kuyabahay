import { useEffect, useState } from 'react'
import type { Listing } from '../domain/listings'

const key = 'kuya-bahay-comparison'
const changed = 'kuya-bahay-comparison-change'

export function readComparisonIds(): string[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || '[]')
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string').slice(0, 3) : []
  } catch {
    return []
  }
}

export function useComparisonIds(listings?: Listing[], ready = false) {
  const [ids, setIds] = useState(readComparisonIds)
  useEffect(() => {
    const refresh = () => setIds(readComparisonIds())
    window.addEventListener(changed, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(changed, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  const published = ready && listings ? new Set(listings.filter((item) => item.status === 'published').map((item) => item.id)) : null
  const validIds = published ? ids.filter((id) => published.has(id)) : ids
  useEffect(() => {
    if (!published || validIds.length === ids.length) return
    window.localStorage.setItem(key, JSON.stringify(validIds))
    window.dispatchEvent(new Event(changed))
  }, [ids, listings, ready])
  return validIds
}

export function toggleComparison(id: string) {
  const ids = readComparisonIds()
  const next = ids.includes(id) ? ids.filter((item) => item !== id) : ids.length < 3 ? [...ids, id] : ids
  window.localStorage.setItem(key, JSON.stringify(next))
  window.dispatchEvent(new Event(changed))
  return next.includes(id)
}
