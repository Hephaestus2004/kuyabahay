import type { Listing } from "../domain/listings";
import { sampleListings } from "./inMemoryListingRepository";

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
  listings: sampleListings.map((listing) => ({ ...listing, isDemo: true })),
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

let cached = structuredClone(seed);
export function readCms(): CmsData { return cached; }

function cacheCms(data: CmsData) {
  cached = data;
  window.dispatchEvent(new Event(eventName));
}

export async function refreshCms() {
  try {
    const response = await fetch("/api/cms", { cache: "no-store" });
    if (!response.ok) return false;
    const data = (await response.json()) as CmsData;
    cacheCms(data);
    return true;
  } catch {
    /* local preview remains available if the API is offline */
    return false;
  }
}

export async function writeCms(data: CmsData, revision: string) {
  const response = await fetch("/api/cms", {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-CMS-Revision": revision },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(response.status === 409 ? "Content changed" : "Could not save CMS data");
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
    const response = await fetch("/api/cms", { cache: "no-store" });
    if (!response.ok && !(import.meta.env.DEV && response.status === 404)) throw new Error("Could not load CMS data");
    const revision = response.headers.get("X-CMS-Revision") || "1";
    const data = change(response.ok ? (await response.json()) as CmsData : readCms());
    try { await writeCms(data, revision); return data; }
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
