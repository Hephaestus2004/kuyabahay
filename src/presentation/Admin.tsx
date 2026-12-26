import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Listing } from "../domain/listings";
import { formatPeso } from "../domain/listings";
import { publicationError } from "../domain/publication.mjs";
import {
  type Article,
  type CmsData,
  newId,
  readAdminCms,
  refreshAdminCms,
  clearAdminCms,
  slugify,
  subscribeCms,
  updateCms,
} from "../adapters/localCmsStore";
import { Logo } from "./Logo";
import "./admin.css";

type Section = "overview" | "listings" | "journal" | "inquiries" | "settings";
const sections: { id: Section; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "listings", label: "Properties" },
  { id: "journal", label: "Journal" },
  { id: "inquiries", label: "Inquiries" },
  { id: "settings", label: "Settings" },
];
const blankListing = (): Listing => ({
  id: newId(),
  title: "",
  location: "",
  city: "",
  type: "house",
  transaction: "sale",
  price: 0,
  bedrooms: 0,
  bathrooms: 0,
  area: 0,
  image: "",
  imageAlt: "",
  images: [],
  featured: false,
  status: "draft",
  summary: "",
});
const blankArticle = (): Article => ({
  id: newId(),
  title: "",
  slug: "",
  category: "Guides",
  excerpt: "",
  body: "",
  status: "draft",
  updatedAt: new Date().toISOString(),
});

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [section, setSection] = useState<Section>("overview");
  const [data, setData] = useState<CmsData>(readAdminCms);
  const [listing, setListing] = useState<Listing | null>(null);
  const [article, setArticle] = useState<Article | null>(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [mobileNav, setMobileNav] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingListing, setSavingListing] = useState(false);
  const uploadRef = useRef(false);
  const listingRef = useRef<Listing | null>(null);
  listingRef.current = listing;
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeMenuRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const restoreMenuFocus = useRef(false);

  const closeMobileNav = () => {
    restoreMenuFocus.current = true;
    setMobileNav(false);
  };

  useEffect(() => {
    if (!mobileNav && restoreMenuFocus.current) {
      restoreMenuFocus.current = false;
      menuRef.current?.focus();
    }
  }, [mobileNav]);

  useEffect(() => {
    if (!loggedIn) return;
    const mobile = window.matchMedia("(max-width: 760px)");
    const onBreakpointChange = () => {
      if (mobile.matches) {
        if (sidebarRef.current?.contains(document.activeElement)) menuRef.current?.focus();
      } else {
        if (document.activeElement === menuRef.current || document.activeElement === closeMenuRef.current) {
          sidebarRef.current?.querySelector<HTMLButtonElement>("nav button.active")?.focus();
        }
        setMobileNav(false);
      }
    };
    mobile.addEventListener("change", onBreakpointChange);
    return () => mobile.removeEventListener("change", onBreakpointChange);
  }, [loggedIn]);

  useEffect(() => {
    if (!mobileNav || !loggedIn) return;
    closeMenuRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileNav();
      }
      if (event.key === "Tab" && sidebarRef.current) {
        const items = Array.from(sidebarRef.current.querySelectorAll<HTMLElement>("a, button"))
          .filter((item) => item.getClientRects().length > 0);
        if (event.shiftKey && document.activeElement === items[0]) {
          event.preventDefault();
          items[items.length - 1]?.focus();
        } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
          event.preventDefault();
          items[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNav, loggedIn]);

  useEffect(() => {
    let active = true;
    if (import.meta.env.DEV) {
      setLoggedIn(window.sessionStorage.getItem('kb-admin-demo') === 'yes');
      setCheckingSession(false);
    } else {
      void fetch('/api/auth/session', { cache: 'no-store' })
        .then((response) => response.ok ? response.json() as Promise<{ authenticated: boolean }> : { authenticated: false })
        .then((session) => { if (active) setLoggedIn(session.authenticated); })
        .catch(() => { if (active) setLoggedIn(false); })
        .finally(() => { if (active) setCheckingSession(false); });
    }
    const onFocus = () => {
      if (loggedIn) void refreshAdminCms().then(ok => { if (active && !ok) setNotice('Could not refresh CMS. Refocus to retry.'); });
    };
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeCms(() => setData(readAdminCms()));
    onFocus();
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      unsubscribe();
    };
  }, [loggedIn]);
  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4000);
  };
  const login = async (event: FormEvent) => {
    event.preventDefault();
    if (import.meta.env.DEV) {
      if (email.trim().toLowerCase() === '123@123.com' && password === '123') {
        window.sessionStorage.setItem('kb-admin-demo', 'yes');
        setLoggedIn(true); setLoginError(''); setPassword('');
      } else setLoginError('Incorrect email or password.');
      return;
    }
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setLoginError(result.error || 'Could not sign in.');
        return;
      }
      setLoggedIn(true); setLoginError(''); setPassword('');
    } catch { setLoginError('Could not connect. Try again.'); }
  };
  const saveListing = async (event: FormEvent) => {
    event.preventDefault();
    if (!listing || uploadRef.current || savingListing) return;
    const clean = {
      ...listing,
      reviewed: listing.reviewed === true,
      featured: listing.status === "published" && listing.featured,
      title: listing.title.trim(),
      location: listing.location.trim(),
      city: listing.city.trim(),
      summary: listing.summary.trim(),
      image: listing.image.trim(),
      imageAlt: listing.imageAlt.trim(),
      images: Array.from(new Set([...(listing.images || []), listing.image].map((image) => image.trim()).filter(Boolean))),
    };
    const error = clean.status === 'published' && publicationError(clean);
    if (error) {
      notify(error);
      return;
    }
    try {
      setSavingListing(true);
      await updateCms((current) => ({
        ...current,
        listings: [
          clean,
          ...current.listings.filter((item) => item.id !== clean.id),
        ],
      }));
      setListing(null);
      notify(clean.status === "draft" ? "Draft saved. It is hidden from visitors." : "Property saved.");
    } catch {
      notify("Could not save the property. Try again.");
    } finally {
      setSavingListing(false);
    }
  };
  const uploadImages = async (files: FileList | null) => {
    if (!files?.length || !listing || uploadRef.current) return;
    const selected = Array.from(files);
    const listingId = listing.id;
    const existingPhotos = new Set([...(listing.images || []), listing.image].filter(Boolean));
    if (existingPhotos.size + selected.length > 30) {
      notify("A property can have up to 30 photos.");
      return;
    }
    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8_000_000)) {
      notify("Choose JPG, PNG, or WebP images under 8 MB each.");
      return;
    }
    uploadRef.current = true;
    setUploading(true);
    let uploaded = 0;
    try {
      for (const file of selected) {
        const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) { bitmap.close(); throw new Error("Image conversion unavailable"); }
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        const webp = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob((blob) => blob?.type === "image/webp" ? resolve(blob) : reject(new Error("WebP conversion unavailable")), "image/webp", 0.82),
        );
        if (webp.size > 8_000_000) throw new Error("Converted image exceeds 8 MB");
        const response = await fetch("/api/uploads", {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: webp,
        });
        if (!response.ok) throw new Error("Upload failed");
        const result = (await response.json()) as { url: string };
        if (listingRef.current?.id !== listingId) break;
        setListing((current) => current?.id === listingId ? {
          ...current,
          image: current.image || result.url,
          imageAlt: current.imageAlt || current.title,
          images: Array.from(new Set([...(current.images || (current.image ? [current.image] : [])), result.url])),
        } : current);
        uploaded++;
      }
      notify(`${uploaded} ${uploaded === 1 ? "photo" : "photos"} uploaded as WebP. Save the property to keep them.`);
    } catch {
      notify(`${uploaded} of ${selected.length} photos uploaded. Check your selection and retry the remaining files.`);
    } finally {
      uploadRef.current = false;
      setUploading(false);
    }
  };
  const saveArticle = async (event: FormEvent) => {
    event.preventDefault();
    if (!article) return;
    const clean = {
      ...article,
      slug: slugify(article.slug || article.title),
      updatedAt: new Date().toISOString(),
    };
    if (
      !clean.title.trim() ||
      !clean.slug ||
      (clean.status === "published" && !clean.body.trim())
    ) {
      notify("Add a title and body before publishing.");
      return;
    }
    if (
      data.articles.some(
        (item) => item.id !== clean.id && item.slug === clean.slug,
      )
    ) {
      notify("Another article uses that URL slug.");
      return;
    }
    try {
      await updateCms((current) => ({
        ...current,
        articles: [
          clean,
          ...current.articles.filter((item) => item.id !== clean.id),
        ],
      }));
      setArticle(null);
      notify("Article saved.");
    } catch {
      notify("Could not save the article. Try again.");
    }
  };
  const removeListing = async (item: Listing) => {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`))
      return;
    try {
      await updateCms((current) => ({
        ...current,
        listings: current.listings.filter((entry) => entry.id !== item.id),
      }));
      notify("Property deleted.");
    } catch {
      notify("Could not delete the property.");
    }
  };
  const removeArticle = async (item: Article) => {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`))
      return;
    try {
      await updateCms((current) => ({
        ...current,
        articles: current.articles.filter((entry) => entry.id !== item.id),
      }));
      notify("Article deleted.");
    } catch {
      notify("Could not delete the article.");
    }
  };
  const toggleInquiry = async (item: CmsData["inquiries"][number]) => {
    const status = item.status === "new" ? "read" : "new";
    try {
      if (import.meta.env.DEV) {
        await updateCms((current) => ({
          ...current,
          inquiries: current.inquiries.map((entry) =>
            entry.id === item.id ? { ...entry, status } : entry,
          ),
        }));
      } else {
        const response = await fetch(`/api/inquiries/${encodeURIComponent(item.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        if (!response.ok) throw new Error("Could not update inquiry");
        if (!await refreshAdminCms()) throw new Error("Could not refresh inquiries");
      }
    } catch {
      notify("Could not update the inquiry. Refresh and try again.");
    }
  };
  const selectSection = (next: Section) => {
    setSection(next);
    setListing(null);
    setArticle(null);
    if (mobileNav) closeMobileNav();
  };
  const filteredListings = data.listings.filter(
    (item) =>
      (statusFilter === "all" || item.status === statusFilter) &&
      `${item.title} ${item.location}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  if (checkingSession) return <main className="cms-login-wrap"><p>Checking admin access…</p></main>;
  if (!loggedIn)
    return (
      <main className="cms-login-wrap">
        <div className="cms-login-brand">
          <a href="/">
            <Logo />
          </a>
          <span>Admin workspace</span>
        </div>
        <form className="cms-login" onSubmit={login}>
          <h1>Welcome back.</h1>
          <p>Manage properties, stories, and conversations in one place.</p>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
              placeholder={import.meta.env.DEV ? "123@123.com" : "admin@kuyabahay.com"}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
            />
          </label>
          {loginError && (
            <p className="cms-error" role="alert">
              {loginError}
            </p>
          )}
          <button className="cms-primary" type="submit">
            Sign in
          </button>
          {import.meta.env.DEV && <small>Local preview access: 123@123.com / 123.</small>}
        </form>
        <a className="cms-back" href="/">
          ← Back to website
        </a>
      </main>
    );

  return (
    <div className="cms-shell">
      <aside
        ref={sidebarRef}
        id="cms-sidebar"
        className={`cms-sidebar ${mobileNav ? "is-open" : ""}`}
        role={mobileNav ? "dialog" : undefined}
        aria-modal={mobileNav || undefined}
        aria-label={mobileNav ? "Admin menu" : undefined}
      >
        <div className="cms-side-head">
          <a href="/" aria-label="Kuya Bahay website">
            <Logo />
          </a>
          <span>Workspace</span>
          <button
            ref={closeMenuRef}
            className="cms-menu-close"
            type="button"
            aria-label="Close admin menu"
            onClick={closeMobileNav}
          >
            ×
          </button>
        </div>
        <nav aria-label="CMS sections">
          {sections.map((item) => (
            <button
              key={item.id}
              type="button"
              className={section === item.id ? "active" : ""}
              onClick={() => selectSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="cms-side-bottom">
          <a href="/" target="_blank" rel="noreferrer">
            View website ↗
          </a>
          <button
            type="button"
            onClick={async () => {
              if (import.meta.env.DEV) window.sessionStorage.removeItem('kb-admin-demo');
              else await fetch('/api/auth/logout', { method: 'POST' });
              setLoggedIn(false);
              clearAdminCms();
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <div className="cms-main" inert={mobileNav}>
        <header className="cms-topbar">
          <button
            ref={menuRef}
            className="cms-menu"
            type="button"
            onClick={() => setMobileNav(true)}
            aria-expanded={mobileNav}
            aria-controls="cms-sidebar"
            aria-label="Toggle admin menu"
          >
            ☰
          </button>
          <span>
            Kuya Bahay{" "}
            <b>/ {sections.find((item) => item.id === section)?.label}</b>
          </span>
          <span className="cms-preview-pill">{import.meta.env.DEV ? "Local preview - saved here" : "Changes save to the website"}</span>
        </header>
        <main className="cms-content">
          {notice && (
            <div className="cms-notice" role="status">
              {notice}
            </div>
          )}
          {section === "overview" && (
            <>
              <div className="cms-page-heading">
                <div>
                  <h1>Good to have you here.</h1>
                  <p>
                    Keep the property journey current, from listings to
                    inquiries.
                  </p>
                </div>
                <button
                  className="cms-primary"
                  onClick={() => {
                    setSection("listings");
                    setListing(blankListing());
                  }}
                >
                  Add property
                </button>
              </div>
              <div className="cms-stats">
                <div>
                  <strong>
                    {
                      data.listings.filter(
                        (item) => item.status === "published",
                      ).length
                    }
                  </strong>
                  <span>Published properties</span>
                </div>
                <div>
                  <strong>
                    {
                      data.listings.filter((item) => item.status === "draft")
                        .length
                    }
                  </strong>
                  <span>Draft properties</span>
                </div>
                <div>
                  <strong>
                    {
                      data.inquiries.filter((item) => item.status === "new")
                        .length
                    }
                  </strong>
                  <span>{!import.meta.env.DEV ? "New inquiries (latest 50)" : "New inquiries"}</span>
                </div>
                <div>
                  <strong>
                    {
                      data.articles.filter(
                        (item) => item.status === "published",
                      ).length
                    }
                  </strong>
                  <span>Published articles</span>
                </div>
              </div>
              <div className="cms-panel">
                <div className="cms-panel-title">
                  <h2>Recent properties</h2>
                  <button onClick={() => selectSection("listings")}>
                    View all →
                  </button>
                </div>
                {data.listings.slice(0, 4).map((item) => (
                  <div className="cms-recent" key={item.id}>
                    <span>
                      {item.title || "Untitled property"}
                      <small>{item.location || "Location needed"}</small>
                    </span>
                    <span className={`cms-status status-${item.status}`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
          {section === "listings" &&
            (listing ? (
              <>
                <div className="cms-page-heading">
                  <div>
                    <button
                      className="cms-text-button"
                      onClick={() => setListing(null)}
                    >
                      ← Properties
                    </button>
                    <h1>
                      {data.listings.some((item) => item.id === listing.id)
                        ? "Edit property"
                        : "New property"}
                    </h1>
                  </div>
                </div>
                <form className="cms-editor" noValidate onSubmit={saveListing}>
                  <div className="cms-fields">
                    <label className="wide">
                      Property title
                      <input
                        value={listing.title}
                        onChange={(e) =>
                          setListing({ ...listing, title: e.target.value })
                        }
                        placeholder="A warm family home in…"
                      />
                    </label>
                    <label>
                      Location
                      <input
                        value={listing.location}
                        onChange={(e) =>
                          setListing({ ...listing, location: e.target.value })
                        }
                        placeholder="Neighborhood, city"
                      />
                    </label>
                    <label>
                      City / province
                      <input
                        value={listing.city}
                        onChange={(e) =>
                          setListing({ ...listing, city: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Price (PHP)
                      <input
                        type="number"
                        min="0"
                        value={listing.price}
                        onChange={(e) =>
                          setListing({
                            ...listing,
                            price: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label>
                      Area (sqm)
                      <input
                        type="number"
                        min="0"
                        value={listing.area}
                        onChange={(e) =>
                          setListing({
                            ...listing,
                            area: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label>
                      Bedrooms
                      <input
                        type="number"
                        min="0"
                        value={listing.bedrooms}
                        onChange={(e) =>
                          setListing({
                            ...listing,
                            bedrooms: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label>
                      Bathrooms
                      <input
                        type="number"
                        min="0"
                        value={listing.bathrooms}
                        onChange={(e) =>
                          setListing({
                            ...listing,
                            bathrooms: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label>
                      Property type
                      <select
                        value={listing.type}
                        onChange={(e) =>
                          setListing({
                            ...listing,
                            type: e.target.value as Listing["type"],
                          })
                        }
                      >
                        <option value="house">House</option>
                        <option value="condo">Condo</option>
                        <option value="lot">Lot</option>
                      </select>
                    </label>
                    <label>
                      Transaction
                      <select
                        value={listing.transaction}
                        onChange={(e) =>
                          setListing({
                            ...listing,
                            transaction: e.target
                              .value as Listing["transaction"],
                          })
                        }
                      >
                        <option value="sale">For sale</option>
                        <option value="rent">For rent</option>
                      </select>
                    </label>
                    <label className="wide">
                      Summary
                      <textarea
                        rows={4}
                        value={listing.summary}
                        onChange={(e) =>
                          setListing({ ...listing, summary: e.target.value })
                        }
                        placeholder="What makes this property worth considering?"
                      />
                    </label>
                    <label className="wide">
                      Property photos (up to 30, JPG/PNG/WebP)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={uploading || savingListing}
                        onChange={(e) => {
                          void uploadImages(e.target.files);
                          e.target.value = "";
                        }}
                      />
                      <small>{uploading ? "Converting and uploading photos..." : "Photos are converted to WebP before upload. Choose a cover photo below, then save."}</small>
                    </label>
                    <label className="wide">
                      Cover image URL
                      <input
                        value={listing.image}
                        onChange={(e) => setListing({ ...listing, image: e.target.value })}
                        placeholder="https://… or /images/…"
                      />
                    </label>
                    {(listing.images?.length || Boolean(listing.image)) && (
                      <div className="cms-photo-gallery wide" role="group" aria-label="Property photo gallery">
                        <strong>Property photos</strong>
                        <p>Choose the cover image shown in listings. Other photos stay with this property.</p>
                        <div className="cms-photo-grid">
                          {Array.from(new Set([...(listing.images || []), listing.image].filter(Boolean))).map((url, index) => (
                            <div className="cms-photo" key={url}>
                              <img src={url} alt={`Property photo ${index + 1}`} loading="lazy" />
                              <button type="button" className={listing.image === url ? "cms-primary" : "cms-secondary"}
                                aria-pressed={listing.image === url} onClick={() => setListing({ ...listing, image: url })}>
                                {listing.image === url ? "Cover photo" : "Set as cover"}
                              </button>
                              <button type="button" className="cms-text-button" aria-label={`Remove property photo ${index + 1}`}
                                onClick={() => {
                                  const images = Array.from(new Set([...(listing.images || []), listing.image].filter(Boolean))).filter((image) => image !== url);
                                  setListing({ ...listing, images, image: listing.image === url ? images[0] || "" : listing.image });
                                }}>Remove</button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <label className="wide">
                      Image alt text
                      <input
                        value={listing.imageAlt}
                        onChange={(e) =>
                          setListing({ ...listing, imageAlt: e.target.value })
                        }
                        placeholder="Describe the image"
                      />
                    </label>
                    <label>
                      Status
                      <select
                        value={listing.status}
                        onChange={(e) =>
                          setListing({
                            ...listing,
                            status: e.target.value as Listing["status"],
                          })
                        }
                      >
                        {[
                          "draft",
                          "published",
                          "reserved",
                          "sold",
                          "archived",
                        ].map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </label>
                    <label className="cms-check">
                      <input
                        type="checkbox"
                        checked={listing.reviewed === true}
                        onChange={(e) => setListing({ ...listing, reviewed: e.target.checked })}
                      />{" "}
                      Reviewed for publication
                    </label>
                    <label className="cms-check">
                      <input
                        type="checkbox"
                        checked={Boolean(listing.isDemo)}
                        onChange={(e) =>
                          setListing({ ...listing, isDemo: e.target.checked })
                        }
                      />{" "}
                      Label as sample listing
                    </label>
                    <label className="cms-check">
                      <input
                        type="checkbox"
                        checked={listing.featured}
                        onChange={(e) =>
                          setListing({ ...listing, featured: e.target.checked })
                        }
                      />{" "}
                      Feature this property
                    </label>
                  </div>
                  <aside className="cms-editor-side">
                    <h2>Cover preview</h2>
                    {listing.image ? (
                      <img
                        src={listing.image}
                        alt={listing.imageAlt || "Property preview"}
                      />
                    ) : (
                      <div className="cms-image-empty">
                        Add a photo to preview
                      </div>
                    )}
                    <strong>{listing.title || "Untitled property"}</strong>
                    <span>
                      {listing.location || "Location"} ·{" "}
                      {formatPeso(listing.price)}
                    </span>
                    <p>Choose Draft to save an unfinished property privately. Published properties appear on the website after saving.</p>
                    <button className="cms-primary" type="submit" disabled={uploading || savingListing}>
                      {savingListing ? "Saving..." : listing.status === "draft" ? "Save draft" : listing.status === "published" ? "Publish property" : "Save property"}
                    </button>
                    <button
                      className="cms-secondary"
                      type="button"
                      onClick={() => setListing(null)}
                    >
                      Cancel
                    </button>
                  </aside>
                </form>
              </>
            ) : (
              <>
                <div className="cms-page-heading">
                  <div>
                    <h1>Properties</h1>
                    <p>
                      Edit the homes visitors see and manage their availability.
                    </p>
                  </div>
                  <button
                    className="cms-primary"
                    onClick={() => setListing(blankListing())}
                  >
                    Add property
                  </button>
                </div>
                <div className="cms-filters">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search properties"
                    aria-label="Search properties"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                  >
                    <option value="all">All statuses</option>
                    {["draft", "published", "reserved", "sold", "archived"].map(
                      (status) => (
                        <option key={status}>{status}</option>
                      ),
                    )}
                  </select>
                </div>
                <div className="cms-list">
                  {filteredListings.length ? (
                    filteredListings.map((item) => (
                      <div className="cms-row" key={item.id}>
                        <img
                          src={item.image || "/images/listing-1.webp"}
                          alt=""
                        />
                        <div className="cms-row-info">
                          <strong>{item.title || "Untitled property"}</strong>
                          <span>
                            {item.location || "Location needed"} ·{" "}
                            {formatPeso(item.price)}
                          </span>
                          {item.isDemo && <small>Sample data</small>}
                          {item.status === 'published' && publicationError(item) && <small>Hidden: {publicationError(item)}</small>}
                        </div>
                        <span className={`cms-status status-${item.status}`}>
                          {item.status}
                        </span>
                        <div className="cms-row-actions">
                          <button onClick={() => setListing(item)}>Edit</button>
                          <button onClick={() => removeListing(item)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="cms-empty">
                      No properties match this view.
                    </div>
                  )}
                </div>
              </>
            ))}
          {section === "journal" &&
            (article ? (
              <>
                <div className="cms-page-heading">
                  <div>
                    <button
                      className="cms-text-button"
                      onClick={() => setArticle(null)}
                    >
                      ← Journal
                    </button>
                    <h1>
                      {data.articles.some((item) => item.id === article.id)
                        ? "Edit article"
                        : "New article"}
                    </h1>
                  </div>
                </div>
                <form className="cms-editor" onSubmit={saveArticle}>
                  <div className="cms-fields">
                    <label className="wide">
                      Title
                      <input
                        required
                        value={article.title}
                        onChange={(e) =>
                          setArticle({ ...article, title: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      URL slug
                      <input
                        value={article.slug}
                        onChange={(e) =>
                          setArticle({ ...article, slug: e.target.value })
                        }
                        placeholder="Created from title if blank"
                      />
                    </label>
                    <label>
                      Category
                      <input
                        value={article.category}
                        onChange={(e) =>
                          setArticle({ ...article, category: e.target.value })
                        }
                      />
                    </label>
                    <label className="wide">
                      Excerpt
                      <textarea
                        rows={3}
                        value={article.excerpt}
                        onChange={(e) =>
                          setArticle({ ...article, excerpt: e.target.value })
                        }
                      />
                    </label>
                    <label className="wide">
                      Article body
                      <textarea
                        rows={14}
                        value={article.body}
                        onChange={(e) =>
                          setArticle({ ...article, body: e.target.value })
                        }
                        placeholder="Write the article here…"
                      />
                    </label>
                    <label>
                      Status
                      <select
                        value={article.status}
                        onChange={(e) =>
                          setArticle({
                            ...article,
                            status: e.target.value as Article["status"],
                          })
                        }
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </label>
                  </div>
                  <aside className="cms-editor-side">
                    <h2>Publishing</h2>
                    <p>
                      Published articles appear in the journal. Use short
                      paragraphs for easier reading on mobile.
                    </p>
                    <button className="cms-primary" type="submit">
                      Save article
                    </button>
                    <button
                      className="cms-secondary"
                      type="button"
                      onClick={() => setArticle(null)}
                    >
                      Cancel
                    </button>
                  </aside>
                </form>
              </>
            ) : (
              <>
                <div className="cms-page-heading">
                  <div>
                    <h1>Journal</h1>
                    <p>Publish useful property guides and local notes.</p>
                  </div>
                  <button
                    className="cms-primary"
                    onClick={() => setArticle(blankArticle())}
                  >
                    Write article
                  </button>
                </div>
                <div className="cms-list">
                  {data.articles.length ? (
                    data.articles.map((item) => (
                      <div className="cms-row cms-article-row" key={item.id}>
                        <div className="cms-row-info">
                          <strong>{item.title}</strong>
                          <span>
                            {item.category} · Updated{" "}
                            {new Date(item.updatedAt).toLocaleDateString(
                              "en-PH",
                            )}
                          </span>
                        </div>
                        <span className={`cms-status status-${item.status}`}>
                          {item.status}
                        </span>
                        <div className="cms-row-actions">
                          <button onClick={() => setArticle(item)}>Edit</button>
                          <button onClick={() => removeArticle(item)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="cms-empty">
                      No articles yet. Start with a buying guide or neighborhood
                      story.
                    </div>
                  )}
                </div>
              </>
            ))}
          {section === "inquiries" && (
            <>
              <div className="cms-page-heading">
                <div>
                  <h1>Inquiries</h1>
                  <p>
                    {import.meta.env.DEV
                      ? "Messages submitted through the contact form appear here."
                      : "Showing up to 50 most recent inquiries. Older messages are not shown in this view."}
                  </p>
                </div>
              </div>
              <div className="cms-list">
                {data.inquiries.length ? (
                  data.inquiries.map((item) => (
                    <article className="cms-inquiry" key={item.id}>
                      <div>
                        <h2>{item.name}</h2>
                        <p>
                          {item.subject} ·{" "}
                          {new Date(item.createdAt).toLocaleString("en-PH")}
                        </p>
                        {item.listingId && <p>Property ID: {item.listingId}</p>}
                        <p>{item.message}</p>
                        <div className="cms-inquiry-links">
                          <a href={`mailto:${item.email}`}>{item.email}</a>
                          {item.phone && (
                            <a href={`tel:${item.phone}`}>{item.phone}</a>
                          )}
                        </div>
                      </div>
                      <button
                        className="cms-secondary"
                        onClick={() => { void toggleInquiry(item); }}
                      >
                        {item.status === "new" ? "Mark read" : "Mark unread"}
                      </button>
                    </article>
                  ))
                ) : (
                  <div className="cms-empty">
                    No inquiries yet. New contact-form messages will appear
                    here.
                  </div>
                )}
              </div>
            </>
          )}
          {section === "settings" && (
            <>
              <div className="cms-page-heading">
                <div>
                  <h1>Public details</h1>
                  <p>
                    Update the contact information shown across the website.
                  </p>
                </div>
              </div>
              <form
                className="cms-settings cms-fields"
                onSubmit={(e) => {
                  e.preventDefault();
                  void updateCms((current) => ({
                    ...current,
                    contact: data.contact,
                  }))
                    .then(() => notify("Public details saved."))
                    .catch(() => notify("Could not save public details."));
                }}
              >
                <label>
                  Phone number
                  <input
                    value={data.contact.phone}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, phone: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  WhatsApp number
                  <input
                    value={data.contact.whatsapp}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, whatsapp: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="wide">
                  Email address
                  <input
                    type="email"
                    value={data.contact.email}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, email: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="wide">
                  About introduction
                  <textarea
                    rows={5}
                    value={data.contact.about}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, about: e.target.value },
                      })
                    }
                  />
                </label>
                <button className="cms-primary" type="submit">
                  Save details
                </button>
              </form>
              <div className="cms-settings-note">
                Changes are saved to the CMS and reflected on the public site.
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
