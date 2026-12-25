import { sampleListings } from '../../src/adapters/sampleListings'

type Env = { DB: D1Database; MEDIA: R2Bucket; ADMIN_EMAIL: string; ADMIN_PASSWORD: string; SESSION_SECRET: string }
type CmsData = { listings: Record<string, unknown>[]; articles: Record<string, unknown>[]; contact: { phone: string; email: string; whatsapp: string; about: string } }
const seed: CmsData = {
  listings: sampleListings.map((item) => ({ ...item, isDemo: true })), articles: [],
  contact: { phone: '+639171234567', email: 'hello@kuyabahay.com', whatsapp: '+639171234567', about: 'Kuya Bahay is here to make the search less overwhelming: clearer listings, honest context, and a direct line to someone who can help you think through the next step.' },
}
const json = (data: unknown, status = 200, headers: HeadersInit = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
const bad = (message: string, status = 400) => json({ error: message }, status)
const bytes = (value: string) => new TextEncoder().encode(value)
const base64url = (value: Uint8Array) => btoa(String.fromCharCode(...value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromBase64url = (value: string) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0))

async function sessionKey(env: Env) {
  return crypto.subtle.importKey('raw', bytes(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}
async function signedSession(env: Env) {
  const payload = base64url(bytes(String(Date.now() + 7 * 86400_000)))
  const signature = base64url(new Uint8Array(await crypto.subtle.sign('HMAC', await sessionKey(env), bytes(payload))))
  return `${payload}.${signature}`
}
async function isAdmin(request: Request, env: Env) {
  const token = /(?:^|;\s*)kb_session=([^;]+)/.exec(request.headers.get('Cookie') || '')?.[1]
  if (!token) return false
  try {
    const [payload, signature] = token.split('.')
    if (!payload || !signature || Number(new TextDecoder().decode(fromBase64url(payload))) < Date.now()) return false
    return crypto.subtle.verify('HMAC', await sessionKey(env), fromBase64url(signature), bytes(payload))
  } catch { return false }
}
async function equalPassword(actual: string, expected: string) {
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', bytes(actual)), crypto.subtle.digest('SHA-256', bytes(expected))])
  const x = new Uint8Array(a), y = new Uint8Array(b)
  let difference = 0
  for (let i = 0; i < x.length; i++) difference |= x[i] ^ y[i]
  return difference === 0
}
async function state(env: Env): Promise<{ data: CmsData; revision: number }> {
  await env.DB.prepare('INSERT OR IGNORE INTO cms_state (id, data, revision) VALUES (1, ?, 1)').bind(JSON.stringify(seed)).run()
  const row = await env.DB.prepare('SELECT data, revision FROM cms_state WHERE id = 1').first<{ data: string; revision: number }>()
  if (!row) throw new Error('CMS unavailable')
  const data = JSON.parse(row.data) as CmsData
  const existingIds = new Set(data.listings.map((listing) => listing.id))
  const missingSamples = seed.listings.filter((listing) => !existingIds.has(listing.id))
  if (missingSamples.length) {
    data.listings.push(...missingSamples)
    await env.DB.prepare('UPDATE cms_state SET data = ?, revision = revision + 1 WHERE id = 1 AND revision = ?')
      .bind(JSON.stringify(data), row.revision).run()
    return { data, revision: row.revision + 1 }
  }
  return { data, revision: row.revision }
}
async function body(request: Request, limit = 20_000) {
  const raw = await request.text()
  if (raw.length > limit) throw new Error('Request too large')
  return JSON.parse(raw)
}
function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
function validListing(value: unknown) {
  if (!object(value)) return false
  return ['id', 'title', 'location', 'city', 'image', 'imageAlt', 'summary'].every((key) => typeof value[key] === 'string')
    && (value.images === undefined || Array.isArray(value.images) && value.images.length <= 30 && value.images.every((image) => typeof image === 'string'))
    && ['price', 'bedrooms', 'bathrooms', 'area'].every((key) => typeof value[key] === 'number' && Number.isFinite(value[key]) && (value[key] as number) >= 0)
    && ['house', 'condo', 'lot'].includes(value.type as string) && ['sale', 'rent'].includes(value.transaction as string)
    && ['draft', 'published', 'reserved', 'sold', 'archived'].includes(value.status as string)
    && typeof value.featured === 'boolean' && (value.isDemo === undefined || typeof value.isDemo === 'boolean')
}
function validArticle(value: unknown) {
  if (!object(value)) return false
  return ['id', 'title', 'slug', 'category', 'excerpt', 'body', 'updatedAt'].every((key) => typeof value[key] === 'string')
    && ['draft', 'published'].includes(value.status as string)
}
function validCms(data: unknown): data is CmsData & { inquiries?: unknown[]; subscribers?: unknown[] } {
  if (!object(data)) return false
  return Array.isArray(data.listings) && data.listings.every(validListing)
    && Array.isArray(data.articles) && data.articles.every(validArticle)
    && (data.inquiries === undefined || Array.isArray(data.inquiries) && data.inquiries.every((item) => object(item)
      && typeof item.id === 'string' && ['new', 'read'].includes(item.status as string)))
    && (data.subscribers === undefined || Array.isArray(data.subscribers) && data.subscribers.every((item) => typeof item === 'string'))
    && object(data.contact) && ['phone', 'email', 'whatsapp', 'about'].every((key) => typeof (data.contact as Record<string, unknown>)[key] === 'string')
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname
    try {
      if (path === '/api/auth/session' && request.method === 'GET') return json({ authenticated: await isAdmin(request, env) })
      if (path === '/api/auth/login' && request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
        const now = Date.now()
        const attempts = await env.DB.prepare('SELECT attempts, reset_at FROM login_attempts WHERE ip = ?').bind(ip).first<{ attempts: number; reset_at: number }>()
        if (attempts && attempts.reset_at > now && attempts.attempts >= 5) return bad('Too many attempts. Try again in 15 minutes.', 429)
        const credentials = await body(request) as { email?: string; password?: string }
        const valid = credentials.email?.trim().toLowerCase() === env.ADMIN_EMAIL.toLowerCase()
          && typeof credentials.password === 'string' && await equalPassword(credentials.password, env.ADMIN_PASSWORD)
        if (!valid) {
          const count = attempts && attempts.reset_at > now ? attempts.attempts + 1 : 1
          await env.DB.prepare('INSERT INTO login_attempts (ip, attempts, reset_at) VALUES (?, ?, ?) ON CONFLICT(ip) DO UPDATE SET attempts = excluded.attempts, reset_at = excluded.reset_at')
            .bind(ip, count, now + 15 * 60_000).run()
          return bad('Incorrect email or password.', 401)
        }
        await env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run()
        const token = await signedSession(env)
        return json({ authenticated: true }, 200, { 'Set-Cookie': `kb_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800` })
      }
      if (path === '/api/auth/logout' && request.method === 'POST')
        return json({ authenticated: false }, 200, { 'Set-Cookie': 'kb_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0' })

      if (path === '/api/cms' && request.method === 'GET') {
        const current = await state(env)
        if (await isAdmin(request, env)) {
          const [inquiries, subscribers] = await Promise.all([
            env.DB.prepare('SELECT data FROM inquiries ORDER BY id DESC LIMIT 50').all<{ data: string }>(),
            env.DB.prepare('SELECT email FROM subscribers ORDER BY email LIMIT 50').all<{ email: string }>(),
          ])
          return json({ ...current.data, inquiries: inquiries.results.map((row) => JSON.parse(row.data)),
            subscribers: subscribers.results.map((row) => row.email) }, 200, { 'X-CMS-Revision': String(current.revision) })
        }
        return json({ listings: current.data.listings.filter((item) => item.status === 'published'),
          articles: current.data.articles.filter((item) => item.status === 'published'), contact: current.data.contact,
          inquiries: [], subscribers: [] })
      }
      if (path === '/api/cms' && request.method === 'PUT') {
        if (!await isAdmin(request, env)) return bad('Sign in required.', 401)
        const next = await body(request, 2_000_000)
        if (!validCms(next)) return bad('Invalid CMS data')
        const revision = Number(request.headers.get('X-CMS-Revision'))
        if (!Number.isSafeInteger(revision) || revision < 1) return bad('Missing CMS revision')
        if (next.inquiries?.length) {
          const changed = await env.DB.prepare(`SELECT 1 FROM inquiries AS saved
            JOIN json_each(?) AS incoming ON json_extract(incoming.value, '$.id') = saved.inquiry_id
            WHERE json_extract(incoming.value, '$.status') IS NOT json_extract(saved.data, '$.status') LIMIT 1`)
            .bind(JSON.stringify(next.inquiries)).first()
          if (changed) return bad('Update inquiry status with PATCH /api/inquiries/:id.', 409)
        }
        const updated = await env.DB.prepare('UPDATE cms_state SET data = ?, revision = revision + 1 WHERE id = 1 AND revision = ?')
          .bind(JSON.stringify({ listings: next.listings, articles: next.articles, contact: next.contact }), revision).run()
        if (updated.meta.changes !== 1) return bad('Content changed. Refresh and retry.', 409)
        return json({ ok: true })
      }
      if (path.startsWith('/api/inquiries/') && request.method === 'PATCH') {
        if (!await isAdmin(request, env)) return bad('Sign in required.', 401)
        const id = decodeURIComponent(path.slice('/api/inquiries/'.length))
        if (!id) return bad('Inquiry ID required.')
        const input = await body(request) as unknown
        if (!object(input) || !['new', 'read'].includes(input.status as string)) return bad('Invalid inquiry status.')
        const updated = await env.DB.prepare("UPDATE inquiries SET data = json_set(data, '$.status', ?) WHERE inquiry_id = ?")
          .bind(input.status, id).run()
        return updated.meta.changes ? json({ ok: true }) : bad('Inquiry not found.', 404)
      }
      if (path === '/api/inquiries' && request.method === 'GET') {
        if (!await isAdmin(request, env)) return bad('Sign in required.', 401)
        const before = url.searchParams.get('before')
        if (before !== null && (!/^[1-9]\d*$/.test(before) || !Number.isSafeInteger(Number(before)))) return bad('Invalid cursor.')
        const rows = await env.DB.prepare('SELECT id, data FROM inquiries WHERE id < ? ORDER BY id DESC LIMIT 51')
          .bind(before === null ? Number.MAX_SAFE_INTEGER : Number(before)).all<{ id: number; data: string }>()
        const page = rows.results.slice(0, 50)
        return json({ items: page.map((row) => JSON.parse(row.data)), nextCursor: rows.results.length > 50 ? page[page.length - 1].id : null })
      }
      if (path === '/api/subscribers' && request.method === 'GET') {
        if (!await isAdmin(request, env)) return bad('Sign in required.', 401)
        const after = url.searchParams.get('after') || ''
        if (after.length > 254) return bad('Invalid cursor.')
        const rows = await env.DB.prepare('SELECT email FROM subscribers WHERE email > ? ORDER BY email LIMIT 51')
          .bind(after).all<{ email: string }>()
        const page = rows.results.slice(0, 50)
        return json({ items: page.map((row) => row.email), nextCursor: rows.results.length > 50 ? page[page.length - 1].email : null })
      }
      if (path === '/api/inquiries' && request.method === 'POST') {
        const input = await body(request) as unknown
        if (!object(input)) return bad('Invalid inquiry.')
        const str = (key: string, max: number) => typeof input[key] === 'string' ? (input[key] as string).trim().slice(0, max) : ''
        const name = str('name', 120), email = str('email', 254), message = str('message', 5000)
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) return bad('Name, email, and message are required.')
        const entry = { id: crypto.randomUUID(), name, email, phone: str('phone', 50), subject: str('subject', 120), message, status: 'new', createdAt: new Date().toISOString() }
        await env.DB.prepare('INSERT INTO inquiries (inquiry_id, data) VALUES (?, ?)').bind(entry.id, JSON.stringify(entry)).run()
        return json({ ok: true }, 201)
      }
      if (path === '/api/newsletter' && request.method === 'POST') {
        const input = await body(request) as unknown
        const email = object(input) && typeof input.email === 'string' ? input.email.trim().toLowerCase().slice(0, 254) : ''
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad('Valid email required.')
        await env.DB.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').bind(email).run()
        return json({ ok: true }, 201)
      }
      if (path === '/api/uploads' && request.method === 'POST') {
        if (!await isAdmin(request, env)) return bad('Sign in required.', 401)
        const mime = request.headers.get('Content-Type') || ''
        const extension = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[mime]
        if (!extension) return bad('Use a JPG, PNG, or WebP image.', 415)
        const file = await request.arrayBuffer()
        if (!file.byteLength || file.byteLength > 8_000_000) return bad('Image must be under 8 MB.', 413)
        const key = `${crypto.randomUUID()}.${extension}`
        await env.MEDIA.put(key, file, { httpMetadata: { contentType: mime } })
        return json({ url: `/uploads/${key}` }, 201)
      }
      if (path.startsWith('/uploads/') && request.method === 'GET') {
        const key = path.slice('/uploads/'.length)
        if (!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(key)) return bad('Not found.', 404)
        const object = await env.MEDIA.get(key)
        if (!object) return bad('Not found.', 404)
        return new Response(object.body, { headers: { 'Content-Type': object.httpMetadata?.contentType || 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable' } })
      }
      return bad('Not found.', 404)
    } catch (error) {
      if (error instanceof SyntaxError) return bad('Invalid JSON')
      if (error instanceof Error && error.message === 'Request too large') return bad(error.message, 413)
      return bad('Service temporarily unavailable.', 500)
    }
  },
}
