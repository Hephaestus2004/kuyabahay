import type { Listing } from "../domain/listings";
import { publicListings } from "../domain/publication.mjs";

export type Article = {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string;
  status: "draft" | "published";
  updatedAt: string;
};
export type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  listingId?: string;
  createdAt: string;
  status: "new" | "read";
};
export type ContactProfile = {
  phone: string;
  email: string;
  whatsapp: string;
  about: string;
};
export type CmsData = {
  listings: Listing[];
  articles: Article[];
  inquiries: Inquiry[];
  contact: ContactProfile;
  subscribers: string[];
};

const eventName = "kuya-bahay-cms-change";
const seed: CmsData = {
  listings: [],
  articles: [],
  inquiries: [],
  subscribers: [],
  contact: {
    phone: "+639171234567",
    email: "hello@kuyabahay.com",
    whatsapp: "+639171234567",
    about:
      "Kuya Bahay is here to make the search less overwhelming: clearer listings, honest context, and a direct line to someone who can help you think through the next step.",
  },
};

type Status = 'loading' | 'success' | 'empty' | 'error' | 'stale';
function snapshot(data: CmsData, status: Status) {
  return { ...data, status, ready: status !== 'loading', synced: status === 'success' || status === 'empty', retry: refreshCms };
}
let cached = snapshot(seed, 'loading');
let admin = seed;
export function readCms() { return cached; }
export function readAdminCms() { return admin; }

function emit() {
  window.dispatchEvent(new Event(eventName));
}

function cacheCms(data: CmsData) {
  const listings = publicListings(data.listings);
  const articles = data.articles.filter(item => item.status === 'published');
  cached = snapshot({ ...seed, listings, articles, contact: data.contact }, listings.length ? 'success' : 'empty');
  emit();
}

async function loadCms(privateView: boolean) {
  const response = await fetch('/api/cms', {
    cache: 'no-store', signal: AbortSignal.timeout(12000),
    credentials: privateView ? 'same-origin' : 'omit',
    headers: privateView ? { 'X-CMS-View': 'admin' } : {},
  });
  const revision = response.headers.get('X-CMS-Revision');
  if (!response.ok || (privateView && !revision)) throw new Error('Could not load CMS data');
  const data: CmsData = await response.json();
  if (!Array.isArray(data.listings) || !Array.isArray(data.articles) ||
      !data.contact || !['email', 'phone', 'whatsapp', 'about'].every(key => typeof data.contact[key as keyof ContactProfile] === 'string') ||
      (privateView && (!Array.isArray(data.inquiries) || !Array.isArray(data.subscribers)))) throw new Error('Invalid CMS data');
  return { data, revision };
}

let pending: Promise<boolean> | undefined;
export function refreshCms(): Promise<boolean> {
  if (pending) return pending;
  const stale = cached.synced || cached.status === 'stale';
  const request = loadCms(false).then(({ data }) => {
    if (pending !== request) return false;
    cacheCms(data);
    return true;
  }).catch(() => {
    if (pending === request) {
      cached = snapshot(seed, stale ? 'stale' : 'error');
      emit();
    }
    return false;
  }).finally(() => { if (pending === request) pending = undefined; });
  pending = request;
  cached = snapshot(seed, 'loading');
  emit();
  return request;
}

let adminRequest: Promise<boolean> | undefined;
export function refreshAdminCms(): Promise<boolean> {
  if (adminRequest) return adminRequest;
  const request = loadCms(true).then(({ data }) => {
    if (adminRequest !== request) return false;
    admin = data;
    emit();
    return true;
  }).catch(() => false).finally(() => { if (adminRequest === request) adminRequest = undefined; });
  adminRequest = request;
  return request;
}

export function clearAdminCms() {
  adminRequest = undefined;
  admin = seed;
  emit();
}

export async function writeCms(data: CmsData, revision: string) {
  const response = await fetch("/api/cms", {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-CMS-Revision": revision },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(response.status === 409 ? "Content changed" : "Could not save CMS data");
  pending = adminRequest = undefined;
  admin = data;
  cacheCms(data);
}

export function subscribeCms(callback: () => void) {
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener(eventName, callback);
  };
}

export async function updateCms(change: (data: CmsData) => CmsData) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data: current, revision } = await loadCms(true);
    const data = change(current);
    try { await writeCms(data, revision!); return data; }
    catch (error) { if (attempt || !(error instanceof Error && error.message === "Content changed")) throw error; }
  }
  throw new Error("Could not save CMS data");
}
export function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `kb-${Date.now()}`;
}
export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
