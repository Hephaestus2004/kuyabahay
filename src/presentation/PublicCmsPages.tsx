import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { readCms, refreshCms, subscribeCms } from "../adapters/localCmsStore";
import { useCases } from "../composition/container";
import { Icon } from "./Icon";
import { SiteHeader } from "./pages";
import "./publicCms.css";

export { CmsPropertiesSection, CmsPropertyDetailPage } from "./PropertyCatalog";

// The page and footer share one refresh lifecycle.
let readers = 0;
function refresh() { void refreshCms(); }
function restore(event: PageTransitionEvent) { if (event.persisted) refresh(); }
function watchCms() {
  if (++readers === 1) {
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", restore);
  }
  return () => {
    if (--readers !== 0) return;
    window.removeEventListener("focus", refresh);
    window.removeEventListener("pageshow", restore);
  };
}

export function useCms() {
  const snapshot = useSyncExternalStore(subscribeCms, readCms);
  useEffect(watchCms, []);
  return snapshot;
}

export function CmsJournalPage({ slug }: { slug?: string }) {
  const { articles, ready, synced, retry } = useCms();
  const [category, setCategory] = useState("All posts");
  const published = articles.filter((item) => item.status === "published");
  const categories = [
    "All posts",
    ...new Set(published.map((item) => item.category)),
  ];
  const article = slug
    ? published.find((item) => item.slug === slug)
    : undefined;
  if (!synced)
    return (
      <>
        <SiteHeader />
        <main className="reference-main cms-public-wrap">
          <p role="status">{ready ? "We couldn't load the journal." : "Loading journal..."}</p>
          {ready && <button className="button button-quiet" onClick={() => void retry()}>Retry</button>}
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
              aria-pressed={category === item}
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
                (item) => category === "All posts" || item.category === category,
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
  const { contact, listings, ready, synced, retry } = useCms();
  const id = new URLSearchParams(location.search).get("listingId");
  const item = synced ? listings.find(listing => listing.id === id) : undefined;
  const blocked = id !== null && !item;
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || blocked || sent) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (name: string) => String(fields.get(name) || "").trim();
    const invalid: Record<string, string> = {};
    if (!value("name")) invalid.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) invalid.email = "Enter an email address like juan@example.com.";
    if (value("phone") && !/^\+?[\d ()-]+$/.test(value("phone"))) invalid.phone = "Use digits, spaces, parentheses or hyphens.";
    if (value("phone") && !/^\d{7,15}$/.test(value("phone").replace(/\D/g, ""))) invalid.phone = "Enter a number with 7 to 15 digits or leave it blank.";
    if (!value("message")) invalid.message = "Tell Kuya Bahay what you’d like to know.";
    setErrors(invalid);
    setError("");
    const first = Object.keys(invalid)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: value("name"), email: value("email"), phone: value("phone"),
          subject: item ? "Listing inquiry" : value("subject"),
          listingId: item?.id, message: value("message"),
        }),
      });
      if (response.status !== 201) {
        if (item && response.status === 400) void retry();
        throw new Error();
      }
      setSent(true);
      form.reset();
    } catch {
      setError("We couldn’t confirm your message. Your entries are still here. Try again or contact Kuya Bahay directly.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function attributes(name: string) {
    return { name, "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `${name}-error` : undefined };
  }
  function feedback(name: string) {
    return errors[name] && <span id={`${name}-error`} className="cms-form-error">{errors[name]}</span>;
  }
  return <>
    <SiteHeader />
    <main className="reference-main cms-contact">
      <section className="page-intro">
        <h1>Contact Kuya Bahay</h1>
        <p>Ask about a property, request a viewing or describe the home you’re looking for.</p>
      </section>
      <section className="contact-layout">
        <form className="contact-form" noValidate onSubmit={submit} onInput={event => {
          const field = (event.target as HTMLInputElement).name;
          if (errors[field]) setErrors({ ...errors, [field]: "" });
        }}>
          <h2>{item ? <a href={`/properties/${encodeURIComponent(item.id)}`}>{item.title}</a> : "Send a message"}</h2>
          {sent ? <p role="status" className="cms-form-success">Message received. Kuya Bahay can reply using the contact details you provided.</p> : <>
            {blocked && <div role="status">{!ready ? "Checking this property…" : !synced ? <>We couldn’t load this property. <button type="button" className="text-link" onClick={() => void retry()}>Retry</button></> : <>This property is unavailable. <a className="text-link" href="/properties">Browse properties</a></>} <a className="text-link" href="/contact">Send a general inquiry</a></div>}
            <label>Your name<input {...attributes("name")} required autoComplete="name" maxLength={100} />{feedback("name")}</label>
            <label>Email address<input {...attributes("email")} type="email" required autoComplete="email" maxLength={254} />{feedback("email")}</label>
            <label>Phone number (optional)<input {...attributes("phone")} type="tel" autoComplete="tel" maxLength={30} />{feedback("phone")}</label>
            {id === null && <label>What can we help with?<select name="subject">
              <option>Buying a property</option><option>Renting a property</option><option>General question</option>
            </select></label>}
            <label>Message<textarea {...attributes("message")} required rows={5} maxLength={2000} />{feedback("message")}</label>
            <p>Kuya Bahay receives your message and contact details to follow up on your inquiry. A viewing is not confirmed until you hear back. <a className="text-link" href="/privacy-policy">Privacy</a></p>
            <button className="button button-primary" type="submit" disabled={submitting || blocked}>{submitting ? "Sending…" : "Send message"} <Icon name="arrow" size={16} /></button>
            {error && <p className="cms-form-error" role="alert">{error}</p>}
          </>}
        </form>
        <aside className="contact-aside">
          <h2>Talk directly</h2>
          {!ready ? <p>Loading contact details…</p> : !synced ? <p>Contact details unavailable. <button className="text-link" onClick={() => void retry()}>Retry</button></p> : <>
            {contact.phone && <a className="contact-line" href={`tel:${contact.phone}`}><Icon name="phone" />{contact.phone}</a>}
            {contact.whatsapp && !blocked && <a className="contact-line" href={useCases.messageKuyaBahay(item)} target="_blank" rel="noreferrer"><Icon name="message" />Message on WhatsApp</a>}
            {contact.email && <a className="contact-line" href={`mailto:${contact.email}${item ? `?subject=${encodeURIComponent(`${item.title} (${item.id})`)}` : ""}`}>{contact.email}</a>}
          </>}
        </aside>
      </section>
    </main>
  </>;
}
