import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { invalidPublication, publicListings } from '../src/domain/publication.mjs'
import worker from '../worker/src/index.ts'
import { readCms, refreshCms, writeCms, readAdminCms } from '../src/adapters/localCmsStore.ts'

const home = { id: 'home', status: 'published', title: 'Studio in Makati', summary: 'Near the park',
  location: '', city: 'Makati', type: 'condo', transaction: 'sale', price: 5000000, area: 42.5,
  bedrooms: 0, bathrooms: 1, image: '/uploads/home.jpg', imageAlt: 'Studio', featured: true, reviewed: true }
const draft = { ...home, id: 'draft', status: 'draft', price: -1, bedrooms: 1.5, title: '', reviewed: false }
const demo = { ...home, id: 'demo', isDemo: true }
const data = { listings: [home, draft, demo], articles: [], inquiries: [{ id: 'private', status: 'new' }], subscribers: [],
  contact: { phone: '', email: '', whatsapp: '', about: '' } }
const inquiry = { name: 'Buyer', email: 'buyer@example.org', message: 'Viewing', listingId: home.id }

test('publication guards apply to changes without blocking unrelated drafts or legacy records', () => {
  for (const patch of [{ price: 1e21 }, { price: 0 }, { price: 1.1 }, { price: 1e12 }, { area: Infinity },
    { area: 1e8 }, { area: -1 }, { bedrooms: 1e17 }, { bedrooms: -1 }, { bathrooms: 0.5 }, { bathrooms: 101 },
    { title: 'test property' }, { title: 'testings' }, { city: 'test' }, { isDemo: true }, { reviewed: false },
    { image: 'javascript:alert(1)' }, { image: '//bad.example' }, { type: 'unknown' }, { transaction: 'unknown' }]) {
    const invalid = { ...home, ...patch }
    assert.deepEqual(publicListings([invalid]), [])
    assert.ok(invalidPublication([invalid], []))
    assert.equal(invalidPublication([invalid, draft], [invalid]), null)
  }
  const legacy = { ...home, reviewed: undefined, title: 'Latest homes in Makati' }
  const lot = { ...home, id: 'lot', type: 'lot', bedrooms: undefined, bathrooms: undefined }
  assert.deepEqual(publicListings([legacy, demo, legacy, lot, draft]), [legacy, lot])
  assert.deepEqual(publicListings([{ ...legacy, id: 'kb-001', image: '/images/listing-1.webp' }]), [])
  assert.ok(invalidPublication([legacy], []))
  assert.equal(invalidPublication([legacy, lot], [legacy]), null)
})

test('public store shares reads, fails closed, retries, and ignores responses superseded by saves', async t => {
  globalThis.window = new EventTarget()
  t.after(() => { delete globalThis.window })
  let finish
  const fetch = t.mock.method(globalThis, 'fetch', () => new Promise(resolve => { finish = resolve }))
  assert.deepEqual(readCms().listings, [])
  const first = refreshCms()
  assert.equal(first, refreshCms())
  assert.equal(fetch.mock.callCount(), 1)
  finish(Response.json(data))
  assert.equal(await first, true)
  assert.deepEqual(readCms().listings, [home])
  assert.deepEqual(readCms().inquiries, [])
  const failure = refreshCms()
  assert.equal(readCms().ready, false)
  finish(new Response(null, { status: 500 }))
  assert.equal(await failure, false)
  assert.equal(readCms().status, 'stale')
  assert.deepEqual(readCms().listings, [])
  fetch.mock.mockImplementationOnce(async () => { throw new DOMException('Timeout', 'TimeoutError') })
  assert.equal(await readCms().retry(), false)
  const recovery = readCms().retry()
  finish(Response.json({ ...data, listings: [] }))
  await recovery
  assert.equal(readCms().status, 'empty')
  const late = refreshCms()
  fetch.mock.mockImplementationOnce(async () => Response.json({ ok: true }))
  await writeCms(data, '1')
  finish(Response.json({ ...data, listings: [] }))
  assert.equal(await late, false)
  assert.deepEqual(readCms().listings, [home])
  assert.deepEqual(readAdminCms(), data)
})

test('Worker reads without reseeding, rejects unavailable IDs and persists exact inquiry context', async () => {
  let saved
  const env = { DB: { prepare(sql) {
    if (sql.startsWith('SELECT data, revision')) return { first: () => ({ data: JSON.stringify(data), revision: 1 }) }
    assert.match(sql, /^INSERT INTO inquiries/)
    return { bind: (_, json) => ({ run: () => { saved = JSON.parse(json) } }) }
  } } }
  const get = await worker.fetch(new Request('https://local.test/api/cms'), env)
  assert.deepEqual((await get.json()).listings, [home])
  const post = listingId => worker.fetch(new Request('https://local.test/api/inquiries', {
    method: 'POST', body: JSON.stringify({ ...inquiry, listingId }),
  }), env)
  for (const id of ['draft', 'demo', 'missing', '', null, 42]) assert.equal((await post(id)).status, 400)
  assert.equal(saved, undefined)
  assert.equal((await post('home')).status, 201)
  assert.equal(saved.listingId, 'home')
})

test('authenticated Worker PUT validates publication without blocking drafts alongside existing demo data', async () => {
  let stored = data
  const env = { ADMIN_EMAIL: 'admin@example.org', ADMIN_PASSWORD: 'fixture', SESSION_SECRET: 'test-only', DB: { prepare(sql) {
    if (sql.startsWith('SELECT data, revision')) return { first: () => ({ data: JSON.stringify(stored), revision: 1 }) }
    if (sql.startsWith('UPDATE cms_state')) return { bind: json => ({ run: () => {
      stored = JSON.parse(json)
      return { meta: { changes: 1 } }
    } }) }
    assert.match(sql, /login_attempts/)
    return { bind: () => ({ first: () => null, run: () => {} }) }
  } } }
  const login = await worker.fetch(new Request('https://local.test/api/auth/login', {
    method: 'POST', body: JSON.stringify({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD }),
  }), env)
  assert.equal(login.status, 200)
  const put = item => worker.fetch(new Request('https://local.test/api/cms', {
    method: 'PUT', headers: { Cookie: login.headers.get('set-cookie').split(';')[0], 'X-CMS-Revision': '1' },
    body: JSON.stringify({ ...data, inquiries: [], listings: [home, demo, item] }),
  }), env)
  assert.equal((await put({ ...home, id: 'draft', price: 1e21 })).status, 400)
  assert.equal((await put({ ...home, id: 'draft', reviewed: false })).status, 400)
  assert.equal((await put(draft)).status, 200)
  assert.deepEqual(stored.listings, [home, demo, draft])
})

test('isolated local preview filters inventory and retains simultaneous inquiries in the inbox', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'kb-cms-'))
  const cwd = process.cwd()
  t.after(() => rm(dir, { recursive: true, force: true }))
  process.chdir(dir)
  let api
  try { api = await import('../server/cmsApi.mjs') } finally { process.chdir(cwd) }
  const server = createServer(api.handleCms).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = `http://127.0.0.1:${server.address().port}/api`
  const get = async (headers = {}) => (await fetch(`${base}/cms`, { headers })).json()
  const put = listings => fetch(`${base}/cms`, { method: 'PUT', headers: { 'X-CMS-Revision': '1' }, body: JSON.stringify({ ...data, listings, inquiries: [] }) })
  assert.deepEqual((await get()).listings, [])
  assert.equal((await put([demo])).status, 400)
  assert.equal((await put([home, draft])).status, 200)
  assert.equal((await put([])).status, 409)
  const post = listingId => fetch(`${base}/inquiries`, { method: 'POST', body: JSON.stringify({ ...inquiry, listingId }) })
  assert.equal((await post('draft')).status, 400)
  for (const response of await Promise.all([post('home'), post(undefined)])) assert.equal(response.status, 201)
  const admin = await get({ 'X-CMS-View': 'admin' })
  assert.deepEqual(admin.listings, [home, draft])
  assert.equal(admin.inquiries.length, 2)
  assert.ok(admin.inquiries.some(entry => entry.listingId === 'home'))
  assert.deepEqual((await get()).inquiries, [])
  assert.deepEqual((await get()).listings, [home])
})
