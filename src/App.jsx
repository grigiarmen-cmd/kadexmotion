import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  User,
  Heart,
  Plus,
  Minus,
  Trash2,
  Check,
  Sparkles,
  Truck,
  ShieldCheck,
  Zap,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { MAYARI_CATEGORIES, MAYARI_PRODUCTS } from './data';
import './App.css';

function formatEur(amount) {
  return amount.toFixed(2).replace('.', ',') + ' €';
}

function ProductSwipeSlider({ products, renderCard }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (index) => {
    if (!trackRef.current || products.length === 0) return;
    const clamped = (index + products.length) % products.length;
    const slideWidth = trackRef.current.clientWidth;
    trackRef.current.scrollTo({
      left: clamped * slideWidth,
      behavior: 'smooth'
    });
    setActiveIndex(clamped);
  };

  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const [dragging, setDragging] = useState(false);

  const onMouseDown = (e) => {
    if (e.button !== 0 || !trackRef.current) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: trackRef.current.scrollLeft,
      moved: false
    };
    setDragging(true);
  };

  const onMouseMove = (e) => {
    const d = dragRef.current;
    if (!d.active || !trackRef.current) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) d.moved = true;
    trackRef.current.scrollLeft = d.startScroll - dx;
  };

  const endDrag = (e) => {
    const d = dragRef.current;
    if (!d.active || !trackRef.current) return;
    d.active = false;
    setDragging(false);
    const width = trackRef.current.clientWidth;
    const dx = (e?.clientX ?? d.startX) - d.startX;
    const startIdx = Math.round(d.startScroll / width);
    let target = startIdx;
    if (dx < -50) target = startIdx + 1;
    else if (dx > 50) target = startIdx - 1;
    target = Math.max(0, Math.min(products.length - 1, target));
    trackRef.current.scrollTo({ left: target * width, behavior: 'smooth' });
    setActiveIndex(target);
  };

  const onClickCapture = (e) => {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  };

  const handleScroll = () => {
    if (!trackRef.current || products.length === 0) return;
    const { scrollLeft, clientWidth } = trackRef.current;
    if (clientWidth <= 0) return;
    const idx = Math.round(scrollLeft / clientWidth);
    if (idx >= 0 && idx < products.length && idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  return (
    <div className="product-slider-shell">
      <div className="product-slider-stage">
        {products.length > 1 && (
          <button
            type="button"
            className="slider-arrow-btn prev"
            onClick={() => scrollToIndex(activeIndex - 1)}
            aria-label="Vorheriges Produkt"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div
          className={`product-slider-track ${dragging ? 'is-dragging' : ''}`}
          ref={trackRef}
          onScroll={handleScroll}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          onClickCapture={onClickCapture}
          onDragStart={(e) => e.preventDefault()}
        >
          {products.map((product) => (
            <div key={product.id} className="product-slider-slide">
              {renderCard(product, 'slide-')}
            </div>
          ))}
        </div>

        {products.length > 1 && (
          <button
            type="button"
            className="slider-arrow-btn next"
            onClick={() => scrollToIndex(activeIndex + 1)}
            aria-label="Nächstes Produkt"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      {products.length > 1 && (
        <div className="slider-controls-footer">
          <div className="slider-dots" role="tablist" aria-label="Produkt-Folien">
            {products.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`slider-dot ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => scrollToIndex(idx)}
                aria-label={`Produkt ${idx + 1}: ${p.name}`}
              />
            ))}
          </div>
          <span className="slider-counter">
            {activeIndex + 1} / {products.length} • WISCHEN ZUM BLÄTTERN
          </span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMouseOffset({ x, y });
  };

  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    if (catId === 'all') {
      const shopEl = document.getElementById('shop');
      if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const sectionEl = document.getElementById(`section-${catId}`);
    if (sectionEl) {
      sectionEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      const shopEl = document.getElementById('shop');
      if (shopEl) shopEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const addToCart = (product) => {
    setCheckoutDone(false);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleWishlist = (product, e) => {
    if (e) e.stopPropagation();
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) return prev.filter((item) => item.id !== product.id);
      return [...prev, product];
    });
  };

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalPrice = cart.reduce((acc, item) => acc + item.rawPrice * item.qty, 0);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MAYARI_PRODUCTS;
    return MAYARI_PRODUCTS.filter(
      (product) =>
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const renderProductCard = (product, keyPrefix = '') => {
    const isWished = wishlist.some((w) => w.id === product.id);
    return (
      <article key={`${keyPrefix}${product.id}`} className="product-card">
        <div
          className={`product-thumb-wrap ${product.whiteBg ? 'is-light-bg' : ''}`}
          onClick={() => setQuickViewProduct(product)}
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-thumb-img"
            loading="lazy"
          />
          {product.badge && (
            <span className={`product-badge ${product.badgeType || ''}`}>
              {product.badge}
            </span>
          )}
          <button
            className={`card-wish-btn ${isWished ? 'wished' : ''}`}
            onClick={(e) => toggleWishlist(product, e)}
            aria-label="Zur Wunschliste hinzufügen"
          >
            <Heart
              size={17}
              fill={isWished ? '#00c2ff' : 'none'}
              stroke={isWished ? '#00c2ff' : '#ffffff'}
            />
          </button>
          <div className="product-quickview-bar">DETAILS ANSEHEN</div>
        </div>

        <div className="product-card-body">
          <div className="product-meta-row">
            <span className="product-cat-label">{product.categoryLabel}</span>
            <div className="product-price-group">
              {product.oldPrice && (
                <span className="product-old-price">{product.oldPrice}</span>
              )}
              <span className="product-price">{product.price}</span>
            </div>
          </div>

          <h3
            className="product-title"
            onClick={() => setQuickViewProduct(product)}
          >
            {product.name}
          </h3>
          <p className="product-subtitle">{product.subtitle}</p>

          <button
            className="add-to-cart-btn"
            onClick={() => addToCart(product)}
          >
            <ShoppingBag size={15} />
            <span>IN DEN WARENKORB</span>
          </button>
        </div>
      </article>
    );
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MAYARI_PRODUCTS.slice(0, 4);
    return MAYARI_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const mysteryBoxProduct =
    MAYARI_PRODUCTS.find((p) => p.id === 'mayari-collector-mystery-box') || MAYARI_PRODUCTS[0];

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterDone(true);
      setNewsletterEmail('');
    }
  };

  const activeCategoryObj = MAYARI_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="mayari-page">
      {/* Top Fixed Transparent / Glass Header */}
      <header className={`mayari-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="mayari-header-inner">
          <div className="header-left">
            <button
              className="icon-btn hamburger-btn"
              aria-label="Menü öffnen"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={24} strokeWidth={1.8} />
            </button>

            <button
              className="icon-btn mobile-only-btn"
              aria-label="Produkte suchen"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={21} strokeWidth={1.8} />
            </button>

            <a
              href="#top"
              className="brand-logo-link desktop-logo-link"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('all');
                setSearchQuery('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <img
                src="/images/mayari-logo.png"
                alt="MAYARI Trendstore"
                className="mayari-logo-img"
              />
              <span className="logo-subline">
                SQUISHIES <span className="logo-dot">•</span> TOYS <span className="logo-dot">•</span> GADGETS <span className="logo-dot">•</span> MORE
              </span>
            </a>
          </div>

          <a
            href="#top"
            className="brand-logo-link mobile-center-logo"
            onClick={(e) => {
              e.preventDefault();
              setActiveCategory('all');
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <img
              src="/images/mayari-logo.png"
              alt="MAYARI Trendstore"
              className="mayari-logo-img"
            />
            <span className="logo-subline">
              SQUISHIES <span className="logo-dot">•</span> TOYS <span className="logo-dot">•</span> GADGETS <span className="logo-dot">•</span> MORE
            </span>
          </a>

          <div className="header-right">
            <button
              className="header-search-trigger desktop-only-item"
              onClick={() => setSearchOpen(true)}
              aria-label="Produkte suchen"
            >
              <Search size={16} strokeWidth={2} />
              <span>SUCHEN</span>
            </button>

            <button
              className="icon-btn desktop-only-item"
              aria-label="Account"
              onClick={() => setAccountModalOpen(true)}
            >
              <User size={20} strokeWidth={1.7} />
            </button>

            <button
              className="icon-btn badge-btn"
              aria-label="Wunschliste"
              onClick={() => setWishlistOpen(true)}
            >
              <Heart size={21} strokeWidth={1.7} />
              {wishlist.length > 0 && <span className="nav-badge">{wishlist.length}</span>}
            </button>

            <button
              className="icon-btn badge-btn"
              aria-label="Warenkorb"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={21} strokeWidth={1.7} />
              {totalItems > 0 && <span className="nav-badge pink">{totalItems}</span>}
            </button>

            <div className="de-flag desktop-only-item" title="Deutschland (EUR)">
              <svg viewBox="0 0 24 16" width="22" height="15" aria-hidden="true">
                <rect width="24" height="5.33" y="0" fill="#111111" />
                <rect width="24" height="5.33" y="5.33" fill="#DD0000" />
                <rect width="24" height="5.34" y="10.66" fill="#FFCE00" />
              </svg>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section (Exact RYSES-style Neon Pink/Blue Layout) */}
      <section className="mayari-hero" id="top" onMouseMove={handleHeroMouseMove}>
        {/* Background Neon Studio Image with Subtle Mouse Parallax */}
        <div
          className="hero-bg-layer"
          style={{
            transform: `translate3d(${mouseOffset.x * -10}px, ${mouseOffset.y * -6}px, 0) scale(1.03)`
          }}
        >
          <picture>
            <source media="(max-width: 768px)" srcSet="/images/mayari-hero-mobile.jpg" />
            <img
              src="/images/mayari-hero-bg.jpg"
              alt="MAYARI Trendstore Neon Squishies & Toys"
              className="hero-bg-img"
            />
          </picture>
        </div>

        {/* Contrast Vignettes (top for navbar/pills, bottom-center for hero copy) */}
        <div className="hero-vignette-top" />
        <div className="hero-vignette-bottom" />

        {/* Floating Frosted Category Pills Bar */}
        <nav className="category-pills-bar" aria-label="Produktkategorien">
          {MAYARI_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleSelectCategory(cat.id)}
              className={`hero-pill ${cat.highlight ? 'is-hot' : ''} ${
                activeCategory === cat.id ? 'is-selected' : ''
              }`}
            >
              {cat.label}
            </button>
          ))}
        </nav>

        {/* Rectangular CTA Overlay */}
        <div className="hero-center-overlay">
          <a
            href="#shop"
            className="hero-cta-btn"
            onClick={(e) => {
              e.preventDefault();
              handleSelectCategory('all');
            }}
          >
            JETZT ENTDECKEN
          </a>
        </div>
      </section>

      {/* Scrolling Categories Ticker */}
      <div className="neon-ticker" aria-label="Kategorien Schnellauswahl">
        <div className="ticker-track">
          {[0, 1, 2].map((loopIdx) => (
            <React.Fragment key={loopIdx}>
              {MAYARI_CATEGORIES.map((cat, idx) => (
                <React.Fragment key={`${loopIdx}-${cat.id}`}>
                  <button
                    type="button"
                    className={`ticker-cat-btn ${cat.highlight ? 'is-hot' : ''} ${
                      activeCategory === cat.id ? 'is-active' : ''
                    }`}
                    onClick={() => handleSelectCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                  <span className={idx % 2 === 0 ? 'dot-blue' : 'dot-pink'}>•</span>
                </React.Fragment>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main Storefront Organized by Category Sections */}
      <main className="shop-section" id="shop">
        {searchQuery.trim() ? (
          <>
            <div className="active-search-bar">
              <span>
                Suchergebnisse für: <strong>„{searchQuery}“</strong> ({filteredProducts.length})
              </span>
              <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
                Suche zurücksetzen <X size={14} />
              </button>
            </div>
            {filteredProducts.length === 0 ? (
              <div className="empty-shop-state">
                <p>Keine Produkte für „{searchQuery}“ gefunden.</p>
                <button className="hero-cta-btn" onClick={() => setSearchQuery('')}>
                  ALLE KATEGORIEN ANZEIGEN
                </button>
              </div>
            ) : (
              <ProductSwipeSlider
                products={filteredProducts}
                renderCard={renderProductCard}
              />
            )}
          </>
        ) : (
          <div className="category-sections-stack">
            {MAYARI_CATEGORIES.map((cat) => {
              const sectionProducts = MAYARI_PRODUCTS.filter((p) =>
                p.categories.includes(cat.id)
              );

              return (
                <section
                  key={cat.id}
                  id={`section-${cat.id}`}
                  className="category-showcase-block"
                >
                  <div className="category-section-heading-row">
                    <h2 className={`category-section-title ${cat.highlight ? 'is-deal' : ''}`}>
                      {cat.label}
                    </h2>
                    <span className="category-section-line" />
                  </div>

                  {sectionProducts.length > 0 ? (
                    <ProductSwipeSlider
                      products={sectionProducts}
                      renderCard={renderProductCard}
                    />
                  ) : (
                    <div className="category-coming-soon">
                      <span>Neue {cat.label}-Drops folgen in Kürze</span>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Trust / Store USPs */}
      <section className="usp-strip">
        <div className="usp-grid">
          <div className="usp-card">
            <div className="usp-icon pink">
              <Truck size={22} />
            </div>
            <h3>1–3 Tage Blitzversand</h3>
            <p>Direkt aus Deutschland verschickt — versandkostenfrei ab 39 € Bestellwert.</p>
          </div>
          <div className="usp-card">
            <div className="usp-icon blue">
              <ShieldCheck size={22} />
            </div>
            <h3>Geprüfte Soft-Materialien</h3>
            <p>Schadstofffreies Memory-PU und Taba-Silikon für langlebigen Squeeze-Spaß.</p>
          </div>
          <div className="usp-card">
            <div className="usp-icon pink">
              <Zap size={22} />
            </div>
            <h3>Wöchentliche Trend-Drops</h3>
            <p>Die neuesten TikTok-Squishies &amp; Pocket-Gadgets immer zuerst bei MAYARI.</p>
          </div>
        </div>
      </section>

      {/* MAYARI Club Newsletter */}
      <section className="club-newsletter">
        <div className="club-card">
          <div className="club-text">
            <span className="club-label">MAYARI CLUB VIP</span>
            <h2>10% RABATT AUF DEINEN ERSTEN DROP</h2>
            <p>
              Trag dich ein für Early Access zu neuen Squishy-Kollektionen, Restocks und geheimen Flash-Sales.
            </p>
          </div>
          <div className="club-form-wrap">
            {newsletterDone ? (
              <div className="club-success">
                <Check size={18} /> Willkommen im MAYARI Club! Dein 10% Code: <strong>MAYARI10</strong>
              </div>
            ) : (
              <form className="club-form" onSubmit={handleNewsletterSubmit}>
                <input
                  type="email"
                  required
                  placeholder="deine.email@beispiel.de"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit">
                  ANMELDEN <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mayari-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img
              src="/images/mayari-logo.png"
              alt="MAYARI Trendstore"
              className="footer-logo-img"
            />
            <span className="logo-subline footer-subline">
              SQUISHIES <span className="logo-dot">•</span> TOYS <span className="logo-dot">•</span> GADGETS <span className="logo-dot">•</span> MORE
            </span>
            <p>
              Dein Trendstore für hochwertige Slow-Rising Squishies, Plüsch &amp; Figuren, Fidget Toys und angesagte Gadgets.
            </p>
          </div>

          <div className="footer-col">
            <h4>KATEGORIEN</h4>
            {MAYARI_CATEGORIES.map((cat) => (
              <button key={cat.id} onClick={() => handleSelectCategory(cat.id)}>
                {cat.label}
              </button>
            ))}
          </div>

          <div className="footer-col">
            <h4>SERVICE</h4>
            <a href="#shop">Versand &amp; Zahlung</a>
            <a href="#shop">Retourenportal</a>
            <a href="#shop">Produktsicherheit (CE)</a>
            <button onClick={() => setAccountModalOpen(true)}>MAYARI Club</button>
          </div>

          <div className="footer-col">
            <h4>RECHTLICHES</h4>
            <a href="#shop">Impressum</a>
            <a href="#shop">Datenschutz</a>
            <a href="#shop">AGB</a>
            <a href="#shop">Widerruf</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 MAYARI Trendstore. Alle Rechte vorbehalten.</span>
          <span>SQUISHIES • TOYS • GADGETS • MORE</span>
        </div>
      </footer>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="overlay-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="search-modal" onClick={(e) => e.stopPropagation()}>
            <div className="search-input-row">
              <Search size={20} className="search-icon-muted" />
              <input
                type="text"
                autoFocus
                placeholder="Nach Mochi Cat, Donut Squishy, Fidget oder Sets suchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSearchOpen(false);
                    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              />
              <button onClick={() => setSearchOpen(false)} aria-label="Suche schließen">
                <X size={20} />
              </button>
            </div>

            <div className="search-suggestions">
              <span className="search-sugg-label">
                {searchQuery.trim() ? 'PASSENDE PRODUKTE' : 'BELIEBTE PRODUKTE'}
              </span>
              <div className="search-results-list">
                {searchResults.map((p) => (
                  <div
                    key={p.id}
                    className="search-result-item"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuickViewProduct(p);
                    }}
                  >
                    <img src={p.image} alt={p.name} />
                    <div>
                      <h4>{p.name}</h4>
                      <span>
                        {p.categoryLabel} • {p.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Navigation Drawer (Hamburger) */}
      {mobileMenuOpen && (
        <div className="drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div className="nav-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <img
                src="/images/mayari-logo.png"
                alt="MAYARI Trendstore"
                className="drawer-logo-img"
              />
              <button onClick={() => setMobileMenuOpen(false)} aria-label="Menü schließen">
                <X size={22} />
              </button>
            </div>

            <div className="drawer-nav-list">
              <button
                className="drawer-nav-item"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSelectCategory('all');
                }}
              >
                ALLE PRODUKTE
              </button>
              {MAYARI_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  className={`drawer-nav-item ${cat.highlight ? 'hot' : ''}`}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleSelectCategory(cat.id);
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Wishlist Drawer */}
      {wishlistOpen && (
        <div className="drawer-backdrop" onClick={() => setWishlistOpen(false)}>
          <div className="side-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h3>WUNSCHLISTE ({wishlist.length})</h3>
              <button onClick={() => setWishlistOpen(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="drawer-body">
              {wishlist.length === 0 ? (
                <div className="drawer-empty">
                  <Heart size={42} strokeWidth={1.2} />
                  <p>Deine Wunschliste ist noch leer.</p>
                </div>
              ) : (
                <div className="drawer-items">
                  {wishlist.map((item) => (
                    <div key={item.id} className="drawer-item-card">
                      <img src={item.image} alt={item.name} />
                      <div className="drawer-item-info">
                        <h4>{item.name}</h4>
                        <span className="drawer-item-price">{item.price}</span>
                        <div className="drawer-item-actions">
                          <button
                            className="mini-action-btn"
                            onClick={() => {
                              setWishlistOpen(false);
                              addToCart(item);
                            }}
                          >
                            IN WARENKORB
                          </button>
                          <button
                            className="mini-remove-btn"
                            onClick={() => toggleWishlist(item)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shopping Cart Drawer */}
      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <div className="side-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h3>WARENKORB ({totalItems})</h3>
              <button onClick={() => setCartOpen(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="drawer-body">
              {checkoutDone ? (
                <div className="drawer-empty">
                  <Check size={48} className="check-neon" />
                  <h4>Bestellanfrage vorgemerkt!</h4>
                  <p>
                    Vielen Dank für deinen Testkauf im MAYARI Trendstore. Deine Auswahl wurde bestätigt.
                  </p>
                  <button
                    className="neon-primary-btn"
                    onClick={() => {
                      setCart([]);
                      setCheckoutDone(false);
                      setCartOpen(false);
                    }}
                  >
                    WEITER SHOPPEN
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="drawer-empty">
                  <ShoppingBag size={42} strokeWidth={1.2} />
                  <p>Dein Warenkorb ist noch leer.</p>
                  <button
                    className="neon-outline-btn"
                    onClick={() => {
                      setCartOpen(false);
                      handleSelectCategory('angebote');
                    }}
                  >
                    ANGEBOTE ENTDECKEN
                  </button>
                </div>
              ) : (
                <div className="drawer-items">
                  {cart.map((item) => (
                    <div key={item.id} className="drawer-item-card">
                      <img src={item.image} alt={item.name} />
                      <div className="drawer-item-info">
                        <h4>{item.name}</h4>
                        <span className="drawer-item-price">{item.price}</span>
                        <div className="qty-row">
                          <div className="qty-box">
                            <button onClick={() => updateQty(item.id, -1)}>
                              <Minus size={13} />
                            </button>
                            <span>{item.qty}</span>
                            <button onClick={() => updateQty(item.id, 1)}>
                              <Plus size={13} />
                            </button>
                          </div>
                          <button
                            className="mini-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && !checkoutDone && (
              <div className="drawer-footer">
                <div className="cart-total-row">
                  <span>Zwischensumme</span>
                  <strong>{formatEur(totalPrice)}</strong>
                </div>
                <p className="shipping-note">
                  {totalPrice >= 39
                    ? 'Kostenloser Versand freigeschaltet!'
                    : `Noch ${formatEur(39 - totalPrice)} bis zum Gratis-Versand`}
                </p>
                <button
                  className="neon-primary-btn full"
                  onClick={() => setCheckoutDone(true)}
                >
                  ZUR KASSE • {formatEur(totalPrice)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Account / MAYARI Club Modal */}
      {accountModalOpen && (
        <div className="overlay-backdrop" onClick={() => setAccountModalOpen(false)}>
          <div className="club-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setAccountModalOpen(false)}
              aria-label="Schließen"
            >
              <X size={20} />
            </button>
            <img
              src="/images/mayari-logo.png"
              alt="MAYARI Trendstore"
              className="modal-logo-img"
            />
            <h3>MAYARI Club Account</h3>
            <p>
              Sammle Squishy-Points bei jeder Bestellung, speichere deine Favoriten und sichere dir exklusiven Vorabzugang zu limitierten Drops.
            </p>
            <div className="club-perks">
              <div>
                <Check size={16} /> 10% Willkommens-Bonus (Code: MAYARI10)
              </div>
              <div>
                <Check size={16} /> Früher Zugang zu neuen Squishy &amp; Gadget Drops
              </div>
              <div>
                <Check size={16} /> Exklusive VIP Mystery Box Preise
              </div>
            </div>
            <button
              className="neon-primary-btn full"
              onClick={() => {
                setAccountModalOpen(false);
                document.querySelector('.club-newsletter')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              JETZT KOSTENLOS BEITRETEN
            </button>
          </div>
        </div>
      )}

      {/* Product Quick View Modal */}
      {quickViewProduct && (
        <div className="overlay-backdrop" onClick={() => setQuickViewProduct(null)}>
          <div className="quickview-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Schließen"
            >
              <X size={20} />
            </button>

            <div className="qv-grid">
              <div className={`qv-img-box ${quickViewProduct.whiteBg ? 'is-light-bg' : ''}`}>
                <img src={quickViewProduct.image} alt={quickViewProduct.name} />
                {quickViewProduct.badge && (
                  <span className={`product-badge ${quickViewProduct.badgeType || ''}`}>
                    {quickViewProduct.badge}
                  </span>
                )}
              </div>

              <div className="qv-info">
                <span className="shop-kicker">{quickViewProduct.categoryLabel}</span>
                <h2>{quickViewProduct.name}</h2>
                <div className="qv-price-row">
                  <span className="qv-price">{quickViewProduct.price}</span>
                  {quickViewProduct.oldPrice && (
                    <span className="qv-old-price">{quickViewProduct.oldPrice}</span>
                  )}
                </div>
                <p className="qv-desc">{quickViewProduct.description}</p>

                <ul className="qv-specs">
                  {quickViewProduct.specs?.map((spec, idx) => (
                    <li key={idx}>
                      <Check size={14} /> {spec}
                    </li>
                  ))}
                </ul>

                <div className="qv-actions">
                  <button
                    className="neon-primary-btn full"
                    onClick={() => {
                      const prod = quickViewProduct;
                      setQuickViewProduct(null);
                      addToCart(prod);
                    }}
                  >
                    IN DEN WARENKORB • {quickViewProduct.price}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
