import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  type CmsData,
  readCms,
  refreshCms,
  subscribeCms,
  updateCms,
} from "../adapters/localCmsStore";
import { formatPeso } from "../domain/listings";
import { useCases } from "../composition/container";
import { Icon } from "./Icon";
import { SiteHeader } from "./pages";
import { toggleComparison, useComparisonIds } from "./comparison";
import "./publicCms.css";

export function useCms() {
  const [data, setData] = useState<CmsData>(readCms);
  const [ready, setReady] = useState(false);
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    void refreshCms().then((success) => {
      if (success) setSynced(true);
      setReady(true);
    });
    const onFocus = () => {
      void refreshCms().then((success) => { if (success) setSynced(true); });
    };
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeCms(() => setData(readCms()));
    return () => {
      window.removeEventListener("focus", onFocus);
      unsubscribe();
    };
  }, []);
  return { ...data, ready, synced };
}

export function CmsPropertiesSection({
  id,
  embedded = false,
}: {
  id?: string;
  embedded?: boolean;
}) {
  const { listings, ready, synced } = useCms();
  const comparisonIds = useComparisonIds(listings, synced);
  const [region, setRegion] = useState("all");
  const [type, setType] = useState("all");
  const [price, setPrice] = useState("all");
  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(30);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'standard' | 'grid'>('standard');
  const areas = useMemo(
    () => [...new Set(listings.filter((item) => item.status === "published").map((item) => item.city.trim()).filter(Boolean))].sort(),
    [listings],
  );
  const visible = useMemo(
    () =>
      listings
        .filter(
          (item) =>
            item.status === "published" &&
             (!embedded || Boolean(item.image)) &&
             (!search || `${item.title} ${item.location} ${item.city} ${item.type}`.toLowerCase().includes(search.trim().toLowerCase())) &&
             (region === "all" || item.city.trim() === region) &&
             (type === "all" || item.type === type) &&
            (price === "all" ||
              (price === "5" && item.price <= 5000000) ||
              (price === "10" &&
                item.price > 5000000 &&
                item.price <= 10000000) ||
              (price === "10plus" && item.price > 10000000)),
        )
        .sort((a, b) =>
          sort === "low"
            ? a.price - b.price
            : sort === "high"
              ? b.price - a.price
              : 0,
        ),
    [listings, embedded, search, region, type, price, sort],
  );
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const pageListings = visible.slice((page - 1) * pageSize, page * pageSize);
  const catalogRef = useRef<HTMLElement>(null);
  useEffect(() => { setPage(1); }, [search, region, type, price, sort, pageSize, embedded]);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const changePage = (nextPage: number) => {
    setPage(nextPage);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const Heading = embedded ? "h2" : "h1";
  const featured = embedded && synced
    ? listings.filter((item) => item.status === "published" && item.featured && !item.isDemo && item.image).slice(0, 3)
    : [];
  return (
    <div id={id} className={embedded ? "embedded-properties" : undefined}>
      <section className="page-intro">
        <Heading>Find your perfect home</Heading>
        <p>
          Explore Kuya Bahay’s curated property inventory across the
          Philippines.
        </p>
      </section>
      {featured.length > 0 && <section className="intro-mobile-featured" aria-labelledby="intro-featured-title">
        <h2 id="intro-featured-title">Places to explore</h2>
        <div className="intro-mobile-featured-grid">
          {featured.map((item) => <article className="intro-mobile-feature" key={item.id}>
            <img src={item.image} alt={item.imageAlt || item.title} loading="lazy" />
            <div className="intro-mobile-feature-info">
              <p>{item.location}</p>
              <h3>{item.title}</h3>
              <strong>{formatPeso(item.price)}</strong>
              <p>{item.bedrooms > 0 ? `${item.bedrooms} bed` : 'Lot'}{item.bathrooms > 0 ? ` · ${item.bathrooms} bath` : ''}</p>
              <a href={useCases.messageKuyaBahay(item)} target="_blank" rel="noreferrer">Ask about this place</a>
            </div>
          </article>)}
        </div>
      </section>}
      {embedded && ready && featured.length === 0 && <p className="intro-mobile-featured-empty">Featured listings will appear here when verified properties are published.</p>}
      <div className="catalog-reveal">
        <section ref={catalogRef} className="catalog-toolbar">
          <div className="catalog-search-row"><div className="catalog-heading"><img src="/favicon.svg" alt="" /><div><span className="catalog-kicker">Property catalog</span><strong>Find a place that fits</strong></div></div><div className="catalog-view-toggle" role="group" aria-label="Property view"><button type="button" aria-pressed={viewMode === 'standard'} onClick={() => setViewMode('standard')}><Icon name="list" size={16} /> Standard</button><button type="button" aria-pressed={viewMode === 'grid'} onClick={() => setViewMode('grid')}><Icon name="grid" size={16} /> Grid</button></div></div>
+          <div className="catalog-selects">
            <label className="catalog-search-inline"><span>Search</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Property, city, or area" /></label>
            <label>
              Area
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                <option value="all">All areas</option>
                {areas.map((area) => <option key={area} value={area}>{area}</option>)}
              </select>
            </label>
            <label>
              Property type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="all">All types</option>
                <option value="house">Residential</option>
                <option value="condo">Condo</option>
                <option value="lot">Land</option>
              </select>
            </label>
            <label>
              Price
              <select value={price} onChange={(e) => setPrice(e.target.value)}>
                <option value="all">Any price</option>
                <option value="5">Up to ₱5M</option>
                <option value="10">₱5M–₱10M</option>
                <option value="10plus">₱10M+</option>
              </select>
            </label>
            <label>
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="newest">Newest</option>
                <option value="low">Price low to high</option>
                <option value="high">Price high to low</option>
              </select>
            </label>
          </div>
          <div className="catalog-summary">
            <strong>{visible.length}</strong>
            <span>properties</span>
            <label>Per page<select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}><option value="20">20</option><option value="30">30</option><option value="50">50</option></select></label>
          </div>
        </section>
        <section className="catalog-results">
          <div className="section-heading">
            <h2>Places worth a closer look.</h2>
            <a className="text-link" href="/properties/compare">Compare selected ({comparisonIds.length})</a>
          </div>
          {visible.length ? (
            <div className={`mini-grid mini-grid-${viewMode}`}>
              {pageListings.map((item) => (
                <article className="mini-listing" key={item.id}>
                  <div className="cms-public-photo">
                    <img src={item.image} alt={item.imageAlt} loading="lazy" />
                    <span className="listing-photo-label">Property photo</span>
                    {item.isDemo && <span className="listing-status-label">Sample listing</span>}
                  </div>
                  <div className="mini-listing-body">
                    <p className="listing-location">{item.location}</p>
                    <h3>{item.title}</h3>
                    <strong className="mini-listing-price">{formatPeso(item.price)}</strong>
                    <div className="mini-listing-meta" aria-label="Property details">
                      {item.type !== 'lot' && <span><Icon name="bed" size={15} /> {item.bedrooms} beds</span>}
                      {item.type !== 'lot' && <span><Icon name="bath" size={15} /> {item.bathrooms} baths</span>}
                      <span><Icon name="area" size={15} /> {item.area} sqm</span>
                    </div>
                    <p className="mini-listing-summary">{item.summary}</p>
                    <div className="mini-listing-actions">
                      <a
                        className="text-link listing-inquiry"
                        href={useCases.messageKuyaBahay(item)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Ask about this place <Icon name="arrow" size={15} />
                      </a>
                      <button
                        className="compare-toggle"
                        type="button"
                        aria-pressed={comparisonIds.includes(item.id)}
                        disabled={!comparisonIds.includes(item.id) && comparisonIds.length >= 3}
                        onClick={() => toggleComparison(item.id)}
                      >
                        {comparisonIds.includes(item.id) ? '− Compare' : '+ Compare'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No properties found</h3>
              <p>
                Try adjusting your filters or contact Kuya Bahay for a tailored
                search.
              </p>
            </div>
          )}
          {totalPages > 1 && <nav className="catalog-pagination" aria-label="Property pages"><button type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" disabled={page === totalPages} onClick={() => changePage(page + 1)}>Next</button></nav>}
        </section>
      </div>
    </div>
  );
}

export function CmsJournalPage({ slug }: { slug?: string }) {
  const { articles, ready } = useCms();
  const [category, setCategory] = useState("All posts");
  const published = articles.filter((item) => item.status === "published");
  const categories = [
    "All posts",
    ...new Set(published.map((item) => item.category)),
  ];
  const article = slug
    ? published.find((item) => item.slug === slug)
    : undefined;
  if (slug && !ready)
    return (
      <>
        <SiteHeader />
        <main className="reference-main cms-public-wrap">
          <p>Loading article…</p>
        </main>
      </>
    );
  if (slug && !article)
    return (
      <>
        <SiteHeader />
        <main className="reference-main cms-public-wrap">
          <h1>Article not found</h1>
          <a href="/blog">Back to journal</a>
        </main>
      </>
    );
  if (article)
    return (
      <>
        <SiteHeader />
        <main className="reference-main">
          <article className="cms-public-article">
            <a href="/blog">← Back to journal</a>
            <p>{article.category}</p>
            <h1>{article.title}</h1>
            <p className="cms-public-excerpt">{article.excerpt}</p>
            <div className="cms-article-body">
              {article.body.split(/\n\s*\n/).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </article>
        </main>
      </>
    );
  return (
    <>
      <SiteHeader />
      <main className="reference-main">
        <section className="page-intro">
          <h1>Insights for the move ahead</h1>
          <p>
            Buying guides, neighborhood notes, and practical property context
            for Filipino buyers.
          </p>
        </section>
        <section className="category-row" aria-label="Article categories">
          {categories.map((item) => (
            <button
              className={category === item ? "category active" : "category"}
              key={item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </section>
        <section className="cms-journal-list">
          {published.filter(
            (item) => category === "All posts" || item.category === category,
          ).length ? (
            published
              .filter(
                (item) =>
                  category === "All posts" || item.category === category,
              )
              .map((item) => (
                <a
                  className="cms-journal-card"
                  href={`/blog/${item.slug}`}
                  key={item.id}
                >
                  <span>{item.category}</span>
                  <h2>{item.title}</h2>
                  <p>{item.excerpt}</p>
                  <strong>Read article →</strong>
                </a>
              ))
          ) : (
            <div className="empty-state centered">
              <h3>No articles yet.</h3>
              <p>
                We’ll publish useful guides and local notes here as the Kuya
                Bahay library grows.
              </p>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export function CmsContactPage() {
  const { contact } = useCms();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSent(false);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      if (import.meta.env.DEV) {
        await updateCms((data) => ({ ...data, inquiries: [{ id: crypto.randomUUID(), name: `${form.get('firstName')} ${form.get('lastName')}`, email: String(form.get('email') || ''), phone: String(form.get('phone') || ''), subject: String(form.get('subject') || ''), message: String(form.get('message') || ''), status: 'new', createdAt: new Date().toISOString() }, ...data.inquiries] }));
      } else {
      const response = await fetch('/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        name: `${form.get("firstName")} ${form.get("lastName")}`,
        email: String(form.get("email") || ""), phone: String(form.get("phone") || ""),
        subject: String(form.get("subject") || ""), message: String(form.get("message") || ""),
      }) });
      if (!response.ok) throw new Error('Could not save inquiry');
      }
      setSent(true);
      setError("");
      formElement.reset();
    } catch {
      setError(
        "Your message could not be saved. Please call or email us instead.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };
  return (
    <>
      <SiteHeader />
      <main className="reference-main">
        <section className="page-intro">
          <h1>Contact Kuya Bahay</h1>
          <p>
            Ask about a listing, request a viewing, or tell us what kind of
            place you’re looking for.
          </p>
        </section>
        <section className="contact-layout">
          <form className="contact-form" onSubmit={submit}>
            <h2>Send a message</h2>
            <div className="field-row">
              <label>
                First name
                <input name="firstName" required placeholder="Juan" />
              </label>
              <label>
                Last name
                <input name="lastName" required placeholder="Dela Cruz" />
              </label>
            </div>
            <label>
              Email address
              <input
                name="email"
                type="email"
                required
                placeholder="juan@example.com"
              />
            </label>
            <label>
              Phone number
              <input name="phone" placeholder="+63 9XX XXX XXXX" />
            </label>
            <label>
              What can we help with?
              <select name="subject">
                <option>Buying a property</option>
                <option>Renting a property</option>
                <option>Listing inquiry</option>
                <option>General question</option>
              </select>
            </label>
            <label>
              Message
              <textarea
                name="message"
                required
                rows={5}
                placeholder="How can we help you?"
              />
            </label>
            <button className="button button-primary" type="submit" disabled={submitting}>
              {submitting ? "Sending…" : "Send message"} <Icon name="arrow" size={16} />
            </button>
            {sent && (
              <p className="cms-form-success" role="status">
                Message saved. Kuya Bahay can review it in the admin inbox.
              </p>
            )}
            {error && (
              <p className="cms-form-error" role="alert">
                {error}
              </p>
            )}
          </form>
          <aside className="contact-aside">
            <h2>Talk directly</h2>
            <p>
              Prefer a quicker conversation? Call or message Kuya Bahay
              directly.
            </p>
            <a className="contact-line" href={`tel:${contact.phone}`}>
              <Icon name="phone" />
              {contact.phone}
            </a>
            <a
              className="contact-line"
              href={useCases.messageKuyaBahay()}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="message" />
              Message on WhatsApp
            </a>
            <a className="contact-line" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </aside>
        </section>
      </main>
    </>
  );
}
