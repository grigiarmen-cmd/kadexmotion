import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, 
  Menu, 
  X, 
  ArrowRight, 
  ArrowUpRight, 
  Plus, 
  Minus, 
  Trash2, 
  Check, 
  Calendar,
  Sparkles
} from 'lucide-react';
import { CLASSES_AND_DROPS } from './data';
import './App.css';

export default function App() {
  const [time, setTime] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Subtle interactive Parallax on the cutout person
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const stageRef = useRef(null);

  useEffect(() => {
    const handleMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setMouseOffset({ x, y });
    };

    const el = stageRef.current;
    if (el) el.addEventListener('mousemove', handleMove);
    return () => {
      if (el) el.removeEventListener('mousemove', handleMove);
    };
  }, []);

  // Live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('de-DE', { hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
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
        .map((item) => {
          if (item.id === id) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.rawPrice * item.qty, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterDone(true);
      setTimeout(() => setNewsletterDone(false), 4000);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="vaer-app">
      {/* Minimal Top Header */}
      <header className="navbar-container">
        <div className="navbar-content">
          <div className="nav-left">
            <a href="#" className="brand-logo">
              KADEX MOTION
            </a>
          </div>

          <div className="nav-right">
            <span className="live-clock">{time}</span>
            
            <button 
              className="nav-action-icon desktop-only" 
              onClick={() => {
                const el = document.getElementById('classes');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-label="Navigation"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="16" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>

            <button 
              className="cart-btn-minimal" 
              onClick={() => setCartOpen(true)}
              aria-label="Studio Bag"
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartItemCount > 0 && (
                <span className="cart-badge-minimal">{cartItemCount}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section: Hyper-realistic 3D Reaching Hand (KADEX MOTION) */}
      <section className="hero-stage" ref={stageRef}>
        {/* Layer 1: Clean Monolithic Background Typography */}
        <div 
          className="hero-giant-typography"
          style={{
            transform: `translate(${mouseOffset.x * -16}px, ${mouseOffset.y * -10}px)`
          }}
        >
          <div className="giant-line">KADEX</div>
          <div className="giant-line sub">MOTION</div>
        </div>

        {/* Ambient Subtle Radial Light */}
        <div 
          className="hero-ambient-glow"
          style={{
            transform: `translate(${mouseOffset.x * 15}px, ${mouseOffset.y * 10}px)`
          }}
        />

        {/* Layer 2: Ultra Crisp Reaching Hand with 3D Pop & Parallax */}
        <div 
          className="hero-reaching-hand-wrap"
          style={{
            transform: `translate(${mouseOffset.x * 24}px, ${mouseOffset.y * 16}px) scale(${1.02 + Math.abs(mouseOffset.x) * 0.02})`
          }}
        >
          <img 
            src="/images/reaching-hand-cutout.png" 
            alt="KADEX MOTION Reaching Hand" 
            className="hero-reaching-hand-img"
          />
        </div>

        {/* Layer 3: Clean Foreground Editorial Content tailored to Dance Studio */}
        <div className="hero-text-container">
          <div className="hero-studio-tag">
            <span className="tag-pulse"></span> CONTEMPORARY &amp; URBAN MOVEMENT STUDIO
          </div>

          <h1 className="hero-h1">
            Reshaping Motion.
            <span>Innovating, Disrupting, Redefining.</span>
          </h1>

          <p className="hero-studio-desc">
            Das zeitgenössische Tanz- &amp; Movement-Studio für urbane Choreografie, Akrobatik und freie Bewegungskunst. Für Tänzer und Visionäre, die über Grenzen hinauswachsen.
          </p>

          <div className="hero-btn-row">
            <a href="#classes" className="btn-primary-capsule">
              CLASSES &amp; DROPS <ArrowDownRight size={15} />
            </a>
            <a href="#philosophy" className="btn-secondary-capsule">
              STUDIO PHILOSOPHIE
            </a>
          </div>
        </div>
      </section>

      {/* Statement Ticker */}
      <div className="statement-ticker">
        <div className="ticker-track">
          <span>KADEX MOTION STUDIO</span>
          <span>•</span>
          <span>URBAN CHOREOGRAPHY</span>
          <span>•</span>
          <span>CONTEMPORARY FLOORWORK</span>
          <span>•</span>
          <span>FREESTYLE &amp; MUSICALITY</span>
          <span>•</span>
          <span>MOVEMENT OVER CONVENTIONS</span>
          <span>•</span>
          <span>PERMANENTE PRÄSENZ</span>
          <span>•</span>
        </div>
      </div>

      {/* Classes & Drops Showcase */}
      <section className="drops-section" id="classes">
        <div className="section-container">
          <div className="section-header">
            <div>
              <span className="section-subtitle">STUDIO PROGRAMM &amp; RELEASES</span>
              <h2 className="section-title">Classes, Passes &amp; Dancewear</h2>
            </div>
            <div className="drop-filter-tabs desktop-only">
              <button 
                className={`filter-tab ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                Alles Anzeigen
              </button>
              {CLASSES_AND_DROPS.map(d => (
                <button 
                  key={d.id}
                  className={`filter-tab ${activeTab === d.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(d.id)}
                >
                  {d.tag.split('//')[1]?.trim() || d.tag}
                </button>
              ))}
            </div>
          </div>

          {CLASSES_AND_DROPS.filter(d => activeTab === 'all' || activeTab === d.id).map((drop) => (
            <div key={drop.id} className="drop-block">
              <div className="drop-banner">
                <span className="drop-tag">{drop.tag}</span>
                <span className="drop-edition">OFFIZIELLES STUDIO LINEUP</span>
              </div>

              <div className="products-grid">
                {drop.products.map((product) => (
                  <div key={product.id} className="product-card">
                    <div 
                      className="product-image-wrap"
                      onClick={() => setQuickViewProduct(product)}
                    >
                      <img 
                        src={product.image} 
                        alt={product.name}
                        loading="lazy"
                        className="product-image"
                      />
                      <span className="product-category-tag">{product.category}</span>
                      <div className="image-hover-overlay">
                        <span>DETAILS ANSEHEN</span>
                      </div>
                    </div>

                    <div className="product-info">
                      <div className="product-header">
                        <h3 className="product-name">{product.name}</h3>
                        <span className="product-price">{product.price}</span>
                      </div>
                      <p className="product-desc">{product.description}</p>

                      <div className="product-actions">
                        <button 
                          className="btn-add-bag"
                          onClick={() => addToCart(product)}
                        >
                          <span>ZUM BAG HINZUFÜGEN</span>
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Split Section 1: DANCE & EVOLUTION */}
      <section className="editorial-section" id="evolution">
        <div className="editorial-grid">
          <div className="editorial-image-column">
            <div className="editorial-image-box">
              <img 
                src="/images/zGc0hDZYTJp8XDkS74qguGuKk.jpeg" 
                alt="Kadex Motion Dance Studio" 
                className="editorial-image"
              />
              <div className="editorial-floating-badge">
                01 // DANCE LAB &amp; PRACTICE
              </div>
            </div>
          </div>

          <div className="editorial-text-column">
            <span className="editorial-label">MOVEMENT CULTURE</span>
            <h2 className="editorial-title">BEYOND MOVEMENT</h2>
            <p className="editorial-paragraph">
              Bei <strong>KADEX MOTION</strong> begreifen wir Tanz nicht als bloße Wiederholung von Schritten, sondern als pure architektonische Kraft. Hier treffen rohe urbane Energie und zeitgenössische Körperbeherrschung aufeinander.
            </p>
            <p className="editorial-paragraph secondary">
              Vom ersten Floorwork-Drop bis zum fortgeschrittenen Choreografie-Intensiv: Wir schaffen den geschützten Raum für authentischen Ausdruck, technische Exzellenz und echte Community.
            </p>
            <div className="editorial-stat-row">
              <div className="stat-item">
                <span className="stat-number">24+</span>
                <span className="stat-desc">Weekly Classes</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">12</span>
                <span className="stat-desc">Master Mentors</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">∞</span>
                <span className="stat-desc">Pure Expression</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Split Section 2: STUDIO PHILOSOPHY */}
      <section className="editorial-section reverse" id="philosophy">
        <div className="editorial-grid">
          <div className="editorial-image-column">
            <div className="editorial-image-box landscape">
              <img 
                src="/images/uBQtOYfQl5KgLKa8PftYGwJwdk.jpeg" 
                alt="Kadex Motion Philosophy" 
                className="editorial-image"
              />
              <div className="editorial-floating-badge">
                02 // DISCIPLINE &amp; FREEDOM
              </div>
            </div>
          </div>

          <div className="editorial-text-column">
            <span className="editorial-label">UNSERE PHILOSOPHIE</span>
            <h2 className="editorial-title">THE ARCHITECTURAL DISCIPLINE</h2>
            <p className="editorial-paragraph">
              Wir reduzieren Bewegung auf ihre kraftvollste Essenz. Kein Posing, keine leeren Gesten. Jede Isolation, jede Dynamik und jeder Rhythmuswechsel ist eine bewusste Entscheidung.
            </p>
            <p className="editorial-paragraph secondary">
              Unser Studio ist die Werkbank für Körper und Geist. Raum für diejenigen, die Bewegung neu definieren und den Puls der Gegenwart spüren wollen.
            </p>
            <a href="#classes" className="editorial-cta-link">
              ALLE CLASSES ENTDECKEN <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* Studio Space & Movement Philosophy - 100% Clean Minimalist Dance Studio Banner */}
      <section className="studio-focus-banner">
        <div className="studio-focus-container">
          <div className="focus-header">
            <span className="focus-badge">KADEX MOVEMENT SANCTUARY</span>
            <h2 className="focus-title">BUILT FOR DANCERS &amp; CREATORS</h2>
            <p className="focus-subtitle">
              Akustisch optimiert, federnder Hochleistungs-Tanzboden und modernstes Lichtdesign. Ein Raum ohne Ablenkung, geschaffen für pure Körperbeherrschung.
            </p>
          </div>

          <div className="focus-stats-row">
            <div className="focus-stat-card">
              <span className="focus-stat-num">350 m²</span>
              <span className="focus-stat-title">SCHWINGBODEN</span>
              <p className="focus-stat-desc">Gelenkschonender Harlequin-Sportboden für Floorwork &amp; Akrobatik.</p>
            </div>

            <div className="focus-stat-card">
              <span className="focus-stat-num">360°</span>
              <span className="focus-stat-title">SURROUND SOUND</span>
              <p className="focus-stat-desc">Präzise Studio-Akustik für tiefste musikalische Frequenz-Wahrnehmung.</p>
            </div>

            <div className="focus-stat-card">
              <span className="focus-stat-num">24 / 7</span>
              <span className="focus-stat-title">CREATIVE ACCESS</span>
              <p className="focus-stat-desc">Open-Practice Slots für Mitglieder &amp; freies Proben abseits der Kurse.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter / Studio Registry */}
      <section className="newsletter-section" id="newsletter">
        <div className="newsletter-box">
          <div className="newsletter-text">
            <span className="newsletter-badge">STUDIO REGISTRY</span>
            <h2 className="newsletter-title">Werde Teil der KADEX Community</h2>
            <p className="newsletter-sub">
              Erhalte exklusive Einladungen zu Gast-Workshops internationaler Tänzer, Probestunden und privaten Jam Sessions.
            </p>
          </div>

          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <div className="input-group">
              <input 
                type="email" 
                required 
                placeholder="deine.email@kadexmotion.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="newsletter-input"
              />
              <button type="submit" className="newsletter-submit">
                {newsletterDone ? <Check size={18} /> : <span>ANMELDEN</span>}
              </button>
            </div>
            {newsletterDone && (
              <p className="success-msg">Willkommen im Studio. Wir haben dich auf die Gästeliste gesetzt.</p>
            )}
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-section">
        <div className="footer-top">
          <div className="footer-brand-col">
            <h3 className="footer-logo">KADEX MOTION</h3>
            <p className="footer-subtext">
              Contemporary &amp; Urban Movement Studio. Redefining dance through discipline, passion, and artistic freedom.
            </p>
          </div>

          <div className="footer-nav-col">
            <span className="footer-col-title">STUDIO</span>
            <a href="#classes">Kursplan &amp; Drop-ins</a>
            <a href="#philosophy">Studio Philosophie</a>
            <a href="#evolution">Movement Culture</a>
          </div>

          <div className="footer-nav-col">
            <span className="footer-col-title">SERVICE</span>
            <a href="#">Preise &amp; Mitgliedschaften</a>
            <a href="#">Studio Rental / Vermietung</a>
            <a href="#">Hausordnung</a>
            <a href="#">Impressum &amp; Datenschutz</a>
          </div>

          <div className="footer-nav-col">
            <span className="footer-col-title">LOCATION</span>
            <p className="footer-text-muted">Studio Center Berlin / Zurich</p>
            <p className="footer-text-muted">info@kadexmotion.com</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 KADEX MOTION DANCE STUDIO. Alle Rechte vorbehalten.</p>
          <div className="footer-extra">
            <span>OFFICIAL STUDIO ARCHIVE</span>
            <span>•</span>
            <a href="#">
              KADEX MOVEMENT LAB
            </a>
          </div>
        </div>
      </footer>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="modal-backdrop" onClick={() => setQuickViewProduct(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close" 
              onClick={() => setQuickViewProduct(null)}
            >
              <X size={20} />
            </button>
            <div className="modal-grid">
              <div className="modal-img-wrap">
                <img src={quickViewProduct.image} alt={quickViewProduct.name} />
              </div>
              <div className="modal-details">
                <span className="modal-category">{quickViewProduct.category}</span>
                <h3 className="modal-title">{quickViewProduct.name}</h3>
                <p className="modal-price">{quickViewProduct.price}</p>
                <p className="modal-desc">{quickViewProduct.description}</p>
                
                <div className="modal-feature-list">
                  <div>• Exklusiver Zugang im KADEX Movement Studio</div>
                  <div>• Betreuung durch erfahrene Dozenten &amp; Performer</div>
                  <div>• Maximale Gruppengröße für intensive Förderung</div>
                </div>

                <button 
                  className="btn-primary full-width"
                  onClick={() => {
                    addToCart(quickViewProduct);
                    setQuickViewProduct(null);
                  }}
                >
                  ZUM BAG HINZUFÜGEN — {quickViewProduct.price}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Cart */}
      {cartOpen && (
        <div className="cart-drawer-overlay" onClick={() => setCartOpen(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <div className="cart-header-title">
                <h3>STUDIO BAG</h3>
                <span className="cart-header-count">({cartItemCount})</span>
              </div>
              <button 
                className="cart-close-btn" 
                onClick={() => setCartOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="cart-body">
              {cart.length === 0 ? (
                <div className="empty-cart-state">
                  <ShoppingBag size={48} strokeWidth={1} />
                  <p className="empty-cart-title">Dein Bag ist noch leer</p>
                  <p className="empty-cart-desc">Wähle Masterclasses, Pässe oder Studio-Dancewear.</p>
                  <button 
                    className="btn-primary" 
                    onClick={() => setCartOpen(false)}
                  >
                    PROGRAMM DURCHSUCHEN
                  </button>
                </div>
              ) : (
                <div className="cart-items-list">
                  {cart.map((item) => (
                    <div key={item.id} className="cart-item">
                      <img src={item.image} alt={item.name} className="cart-item-img" />
                      <div className="cart-item-details">
                        <div className="cart-item-top">
                          <h4 className="cart-item-name">{item.name}</h4>
                          <span className="cart-item-price">{item.price}</span>
                        </div>
                        <span className="cart-item-category">{item.category}</span>
                        <div className="cart-item-controls">
                          <div className="qty-picker">
                            <button onClick={() => updateQty(item.id, -1)}>
                              <Minus size={12} />
                            </button>
                            <span>{item.qty}</span>
                            <button onClick={() => updateQty(item.id, 1)}>
                              <Plus size={12} />
                            </button>
                          </div>
                          <button 
                            className="remove-item-btn" 
                            onClick={() => updateQty(item.id, -item.qty)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-summary-line">
                  <span>Buchung &amp; Bestätigung</span>
                  <span className="free-tag">SOFORTIGE FREISCHALTUNG</span>
                </div>
                <div className="cart-total-line">
                  <span>Gesamtbetrag</span>
                  <span className="cart-total-amount">${cartTotal.toFixed(2)}</span>
                </div>
                <button 
                  className="btn-checkout" 
                  onClick={() => alert(`Weiterleitung zur Studio-Buchung für $${cartTotal.toFixed(2)} USD`)}
                >
                  BUCHUNG ABSCHLIESSEN // ${cartTotal.toFixed(2)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Helper arrow icon
function ArrowDownRight(props) {
  return (
    <svg 
      width={props.size || 16} 
      height={props.size || 16} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <line x1="7" y1="7" x2="17" y2="17" />
      <polyline points="17 7 17 17 7 17" />
    </svg>
  );
}
