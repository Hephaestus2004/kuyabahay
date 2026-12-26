import { useRef, useState } from "react";
import { formatPeso, matchesListing, type Listing } from "../domain/listings";
import { Icon } from "./Icon";
import { SiteHeader } from "./pages";
import { useCms } from "./PublicCmsPages";
import { toggleComparison, useComparisonIds } from "./comparison";

function Photo({ src, alt, lazy = false }: { src: string; alt: string; lazy?: boolean }) {
  const [failed, setFailed] = useState("");
  return !src || failed === src ? <span className="property-placeholder">Photo unavailable</span> :
    <img src={src} loading={lazy ? "lazy" : "eager"} alt={alt} onError={() => setFailed(src)} />;
}

function Facts({ item }: { item: Listing }) {
  return <>
    <strong className="property-price">{formatPeso(item.price)}{item.transaction === "rent" && " / month"}</strong>
    <p className="property-location">{item.location || item.city}</p>
    <div className="property-facts">
      <span>{item.type === "house" ? "House" : item.type === "lot" ? "Lot" : "Condo"} for {item.transaction}</span>
      {item.type !== "lot" && <>
        <span><Icon name="bed" size={16} />{item.bedrooms} {item.bedrooms === 1 ? "bed" : "beds"}</span>
        <span><Icon name="bath" size={16} />{item.bathrooms} {item.bathrooms === 1 ? "bath" : "baths"}</span>
      </>}
      <span><Icon name="area" size={16} />{item.area.toLocaleString("en-PH")} sqm</span>
    </div>
  </>;
}

function InventoryNotice({ ready, synced, retry }: ReturnType<typeof useCms>) {
  if (!ready) return <p role="status">Loading properties…</p>;
  return <div className="property-notice">
    <p role="status">{synced ? "No properties are listed right now." : "We couldn't load properties."}</p>
    {!synced && <button className="button button-quiet" onClick={() => void retry()}>Retry</button>}
    <a className="text-link" href="/contact">Contact Kuya Bahay</a>
  </div>;
}

export function CmsPropertiesSection({ id, embedded = false }: { id?: string; embedded?: boolean }) {
  const cms = useCms();
  const { listings, synced } = cms;
  const comparison = useComparisonIds(listings, synced);
  const heading = useRef<HTMLHeadingElement>(null);
  const [params, setParams] = useState(() => new URLSearchParams(embedded ? "" : location.search));
  const [more, setMore] = useState(params.has("type") || params.has("transaction"));
  const search = params.get("q") || "";
  const areas = [...new Set(listings.map(item => item.city.trim()).filter(Boolean))].sort();
  const area = params.get("area") || "";
  const type = params.get("type");
  const transaction = params.get("transaction");
  const budget = params.get("budget");
  const sort = params.get("sort");
  const grid = params.get("view") === "grid";
  const size = Number(params.get("size"));
  const pageSize = [20, 50].includes(size) ? size : 30;
  const query = {
    search, maxPrice: null,
    type: type === "house" || type === "condo" || type === "lot" ? type : "all",
    transaction: transaction === "sale" || transaction === "rent" ? transaction : "all",
  } as const;
  const results = embedded ? listings.filter(item => item.featured).slice(0, 3) : listings.filter(item =>
    matchesListing(item, query) && (!area || item.city.trim() === area) &&
    (budget === "5" ? item.price <= 5e6 : budget === "10" ? item.price > 5e6 && item.price <= 1e7 : budget === "10plus" ? item.price > 1e7 : true)
  );
  if (sort === "low" || sort === "high") results.sort((a, b) => sort === "low" ? a.price - b.price : b.price - a.price);
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get("page")) || 1)));
  const Heading = embedded ? "h2" : "h1";
  const CardHeading = embedded ? "h3" : "h2";

  function update(values: Record<string, string>) {
    const url = new URL(location.href);
    if (!("page" in values || "view" in values)) url.searchParams.delete("page");
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(history.state, "", url);
    setParams(url.searchParams);
  }
  function paginate(next: number) {
    update({ page: String(next) });
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }
  const clear = () => update({ q: "", area: "", type: "", transaction: "", budget: "" });
  if (embedded && synced && !results.length) return null;
  return <section id={id} className="kb-catalog">
    <div className="catalog-line">
      <Heading tabIndex={-1} ref={heading}><img src="/favicon.svg" alt="" />{embedded ? "Featured properties" : "Properties"}</Heading>
      {!embedded && synced && <span role="status">{results.length} {results.length === 1 ? "property" : "properties"}</span>}
      {embedded && <a href="/properties" className="text-link">Browse properties</a>}
    </div>
    {!synced || !listings.length ? <InventoryNotice {...cms} /> : <>
      {!embedded && <>
        <div className="catalog-fields">
          <label>Search<input type="search" value={search} placeholder="Property, city or area" onChange={e => update({ q: e.target.value })} /></label>
          <label>Area<select value={area} onChange={e => update({ area: e.target.value })}>
            <option value="">All areas</option>
            {area && !areas.includes(area) && <option value={area}>Unavailable area</option>}
            {areas.map(city => <option key={city}>{city}</option>)}
          </select></label>
          <label>Budget<select value={budget || ""} onChange={e => update({ budget: e.target.value })}>
            <option value="">Any price</option><option value="5">Up to ₱5M</option><option value="10">Over ₱5M to ₱10M</option><option value="10plus">Over ₱10M</option>
          </select></label>
          <button className="catalog-more text-link" aria-expanded={more} aria-controls="other-filters" onClick={() => setMore(!more)}>{more ? "Fewer filters" : "More filters"}</button>
          <div id="other-filters" className={more ? "expanded" : ""}>
            <label>Property type<select value={query.type} onChange={e => update({ type: e.target.value })}>
              <option value="all">All types</option><option value="house">House</option><option value="condo">Condo</option><option value="lot">Lot</option>
            </select></label>
            <label>For sale or rent<select value={query.transaction} onChange={e => update({ transaction: e.target.value })}>
              <option value="all">Both</option><option value="sale">For sale</option><option value="rent">For rent</option>
            </select></label>
          </div>
          <button className="text-link catalog-clear" onClick={clear}>Clear filters</button>
        </div>
        <div className="catalog-line catalog-options">
          <label>Sort<select value={sort || ""} onChange={e => update({ sort: e.target.value })}>
            <option value="">Default order</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select></label>
          <label>Per page<select value={pageSize} onChange={e => update({ size: e.target.value })}><option>20</option><option>30</option><option>50</option></select></label>
          <div className="catalog-modes" role="group" aria-label="Property view">
            <button aria-pressed={!grid} onClick={() => update({ view: "standard" })}><Icon name="list" size={16} />Standard</button>
            <button aria-pressed={grid} onClick={() => update({ view: "grid" })}><Icon name="grid" size={16} />Grid</button>
          </div>
          <a className="text-link" href="/properties/compare">Compare ({comparison.length} of 3)</a>
        </div>
        {comparison.length === 3 && <p role="status">You can compare up to three properties. Remove one to add another.</p>}
      </>}
      {!results.length && <div className="property-notice"><p>No properties match these filters. Try a wider budget or a different area.</p><button className="button button-quiet" onClick={clear}>Clear filters</button><a className="text-link" href="/contact">Contact Kuya Bahay</a></div>}
      <div className={`catalog-cards ${grid ? "dense" : ""}`}>
        {results.slice((page - 1) * pageSize, page * pageSize).map((item, index) => {
          const key = encodeURIComponent(item.id);
          const selected = comparison.includes(item.id);
          return <article key={item.id}>
            <a className="property-cover" href={`/properties/${key}`} aria-label={`View ${item.title}`}><Photo src={item.image} alt={item.imageAlt || item.title} lazy={index > 1} /></a>
            <div className="catalog-body">
              <CardHeading><a href={`/properties/${key}`}>{item.title}</a></CardHeading>
              <Facts item={item} />
              {!grid && item.summary && <p className="property-summary">{item.summary}</p>}
              <div className="catalog-actions">
                <a className="text-link" href={`/properties/${key}`}>View property <Icon name="arrow" size={16} /></a>
                <a className="text-link" href={`/contact?listingId=${key}`}>Ask about this property</a>
                {!embedded && <button aria-pressed={selected} disabled={!selected && comparison.length >= 3} onClick={() => toggleComparison(item.id)}>{selected ? "Remove from comparison" : "Compare"}</button>}
              </div>
            </div>
          </article>;
        })}
      </div>
      {pages > 1 && <nav className="catalog-line catalog-pages" aria-label="Property pages">
        <button className="button button-quiet" disabled={page === 1} onClick={() => paginate(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button className="button button-quiet" disabled={page === pages} onClick={() => paginate(page + 1)}>Next</button>
      </nav>}
    </>}
  </section>;
}

function Gallery({ item }: { item: Listing }) {
  const photos = [...new Set([item.image, ...(item.images || [])].filter(Boolean))];
  const [selected, setSelected] = useState(0);
  const index = photos[selected] ? selected : 0;
  return <section className="property-gallery" aria-label="Property photos">
    <div className="property-cover"><Photo src={photos[index]} alt={index === 0 ? item.imageAlt || item.title : `${item.title}, photo ${index + 1}`} /></div>
    {photos.length > 1 && <>
      <div className="gallery-controls">
        <button className="button button-quiet" onClick={() => setSelected((index + photos.length - 1) % photos.length)}>Previous</button>
        <span role="status">{index + 1} of {photos.length}</span>
        <button className="button button-quiet" onClick={() => setSelected((index + 1) % photos.length)}>Next</button>
      </div>
      <div className="gallery-strip">{photos.map((src, n) => <button key={src} aria-pressed={index === n} aria-label={`Show photo ${n + 1}`} onClick={() => setSelected(n)}><Photo src={src} alt="" lazy /></button>)}</div>
    </>}
  </section>;
}

export function CmsPropertyDetailPage({ id }: { id: string }) {
  const cms = useCms();
  const item = cms.synced && cms.listings.find(listing => listing.id === id);
  const previous = document.referrer && new URL(document.referrer);
  const back = previous && previous.origin === location.origin && previous.pathname === "/properties" ? previous.pathname + previous.search : "/properties";
  return <><SiteHeader /><main className="reference-main kb-detail">
    <a className="text-link" href={back}>Back to properties</a>
    {!cms.synced ? <InventoryNotice {...cms} /> : !item ? <h1>This property is unavailable.</h1> : <article>
      <Gallery key={item.id} item={item} />
      <div>
        <h1>{item.title}</h1>
        <Facts item={item} />
        <p className="property-summary">{item.summary}</p>
        <a className="button button-primary" href={`/contact?listingId=${encodeURIComponent(item.id)}`}>Ask about this property <Icon name="arrow" /></a>
      </div>
    </article>}
  </main></>;
}
