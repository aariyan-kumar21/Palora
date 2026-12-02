import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUI } from '../../context/UIContext';
import { hasWhatsApp, waLink, INSTAGRAM_URL, INSTAGRAM_HANDLE } from '../../data/config';
import { Icon } from '../Icon/Icon';

export const MenuDrawer: React.FC = () => {
  const { activePanel, closePanel } = useUI();
  const isOpen = activePanel === 'drawer';
  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767.98px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const returnFocusToTrigger = () => {
    if (isMobile) {
      const mobileMenuBtn = document.querySelector<HTMLElement>('.mobile-bottom-nav__circle');
      mobileMenuBtn?.focus();
    } else {
      document.getElementById('mobileToggleBtn')?.focus();
    }
  };

  const handleClose = () => {
    closePanel();
    requestAnimationFrame(returnFocusToTrigger);
  };

  // Focus trap & escape handler
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePanel();
        requestAnimationFrame(returnFocusToTrigger);
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closePanel, isMobile]);

  const handleLinkClick = () => {
    closePanel();
  };

  const getActiveDataLink = () => {
    if (location.pathname === '/' || location.pathname === '/index.html') {
      if (location.hash === '#bestsellers') return 'bestsellers';
      return 'home';
    }
    if (location.pathname.startsWith('/collections')) return 'catalogue';
    if (location.pathname.startsWith('/story')) return 'story';
    if (location.pathname.startsWith('/help')) return 'help';
    if (location.pathname.startsWith('/privacy')) return 'privacy';
    return '';
  };

  const activeLink = getActiveDataLink();

  if (isMobile) {
    const mainLinks = [
      { key: 'home', label: 'Home', to: '/' },
      { key: 'catalogue', label: 'Collections', to: '/collections' },
      { key: 'story', label: 'Our Story', to: '/story' },
      { key: 'bestsellers', label: 'Bestsellers', to: '/#bestsellers' }
    ];

    const helpLinks = [
      { label: 'How ordering works', to: '/help#how-to-order' },
      { label: 'Shipping & delivery', to: '/help#shipping' },
      { label: 'Returns & personalized orders', to: '/help#returns' },
      { label: 'FAQs', to: '/help#faqs' },
      { label: 'Contact', to: '/help#contact' }
    ];

    return (
      <aside
        ref={drawerRef}
        className={`mobile-menu-overlay ${isOpen ? 'is-open' : ''}`}
        id="menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!isOpen}
      >
        <div className="mobile-menu__glow" aria-hidden="true" />

        <div className="mobile-menu__inner">
          {/* 1. Header row */}
          <div className="mobile-menu__header">
            <div className="mobile-menu__brand">
              <span className="mobile-menu__logo">PALORA</span>
              <span className="mobile-menu__tagline">HANDMADE GIFTS</span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className="mobile-menu__close"
              id="closeDrawerBtn"
              aria-label="Close menu"
              tabIndex={isOpen ? 0 : -1}
              onClick={handleClose}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FBF1EC"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>

          {/* 2. Main links */}
          <nav className="mobile-menu__main-nav" aria-label="Main navigation">
            {mainLinks.map(item => {
              const isActive = activeLink === item.key;
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  className={`mobile-menu__main-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={handleLinkClick}
                >
                  {isActive && <span className="mobile-menu__active-dot" aria-hidden="true" />}
                  <span className="mobile-menu__main-label">{item.label}</span>
                  <svg
                    className="mobile-menu__arrow"
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 8h11M9 4l4 4-4 4" />
                  </svg>
                </Link>
              );
            })}
          </nav>

          {/* 3. Help section */}
          <nav className="mobile-menu__help-nav" aria-label="Help">
            <div className="mobile-menu__help-label">HELP</div>
            <div className="mobile-menu__help-list">
              {helpLinks.map(item => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="mobile-menu__help-link"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={handleLinkClick}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>

          {/* 4. Bottom area */}
          <div className="mobile-menu__bottom">
            <div className="mobile-menu__actions">
              {hasWhatsApp() && (
                <a
                  className="mobile-menu__wa-btn"
                  href={waLink("Hi Palora! I'd like to discuss a custom gift.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isOpen ? 0 : -1}
                >
                  <Icon name="whatsapp" size={20} strokeWidth={1.8} />
                  <span>Order on WhatsApp</span>
                </a>
              )}
              <a
                className="mobile-menu__ig-btn"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                tabIndex={isOpen ? 0 : -1}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </a>
            </div>

            <div className="mobile-menu__footer">
              <a
                className="mobile-menu__footer-link"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isOpen ? 0 : -1}
              >
                @palora
              </a>
              <Link
                className="mobile-menu__footer-link"
                to="/privacy"
                tabIndex={isOpen ? 0 : -1}
                onClick={handleLinkClick}
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`menu-backdrop mobile-drawer-overlay ${isOpen ? 'is-open' : ''}`}
        id="menu-backdrop"
        aria-hidden={!isOpen}
        hidden={!isOpen}
        onClick={closePanel}
      />

      {/* Drawer Panel (Desktop / Tablet) */}
      <aside
        ref={drawerRef}
        className={`menu-drawer mobile-drawer ${isOpen ? 'is-open' : ''}`}
        id="menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!isOpen}
        hidden={!isOpen}
      >
        {/* Gift line-art illustration */}
        <svg
          className="md-gift"
          viewBox="0 0 120 120"
          fill="none"
          stroke="#FFE3E7"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="14" y="48" width="92" height="18" rx="3" />
          <path d="M20 66v38a4 4 0 0 0 4 4h72a4 4 0 0 0 4-4V66" />
          <path d="M54 48v60M66 48v60" />
          <path d="M60 48C46 48 28 44 28 32 28 22 40 20 47 26 54 36 60 48 60 48zm0 0c14 0 32-4 32-16 0-10-12-12-19-6-7 10-13 22-13 22z" />
        </svg>

        {/* Fixed Header */}
        <div className="md-head">
          <div className="md-wm">Palora</div>
          <div className="md-tag">Handmade Gifts</div>
          <button
            ref={closeBtnRef}
            className="md-close"
            id="closeDrawerBtn"
            aria-label="Close menu"
            onClick={handleClose}
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Scrollable Nav Area */}
        <nav className="md-nav" aria-label="Menu Navigation">
          <div className="md-label">Menu</div>
          <div className="md-menu">
            <Link
              to="/"
              data-drawer-link="home"
              className={activeLink === 'home' ? 'is-active' : ''}
              onClick={handleLinkClick}
            >
              <span className="n">01</span>Home
            </Link>
            <Link
              to="/collections"
              data-drawer-link="catalogue"
              className={activeLink === 'catalogue' ? 'is-active' : ''}
              onClick={handleLinkClick}
            >
              <span className="n">02</span>Collections
            </Link>
            <Link
              to="/story"
              data-drawer-link="story"
              className={activeLink === 'story' ? 'is-active' : ''}
              onClick={handleLinkClick}
            >
              <span className="n">03</span>Our Story
            </Link>
            <Link
              to="/#bestsellers"
              data-drawer-link="bestsellers"
              className={activeLink === 'bestsellers' ? 'is-active' : ''}
              onClick={handleLinkClick}
            >
              <span className="n">04</span>Bestsellers
            </Link>
          </div>

          <hr />

          <div className="md-label md-label--help">Help</div>
          <div className="md-help">
            <Link to="/help#how-to-order" onClick={handleLinkClick}>
              How ordering works
            </Link>
            <Link to="/help#shipping" onClick={handleLinkClick}>
              Shipping &amp; delivery
            </Link>
            <Link to="/help#returns" onClick={handleLinkClick}>
              Returns &amp; personalized orders
            </Link>
          </div>

          <hr className="md-gap" />

          <div className="md-help">
            <Link to="/help#faqs" onClick={handleLinkClick}>
              FAQs
            </Link>
            <Link to="/help#contact" onClick={handleLinkClick}>
              Contact
            </Link>
          </div>

          <div className="md-label md-label--connect">Connect</div>
          {hasWhatsApp() && (
            <a
              className="md-row"
              href={waLink("Hi Palora! I'd like to discuss a custom gift.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="whatsapp" size={32} strokeWidth={1.5} />
              <span>Order on WhatsApp</span>
            </a>
          )}
          <a className="md-row" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span>@{INSTAGRAM_HANDLE}</span>
          </a>
        </nav>

        {/* Fixed Footer Block */}
        <div className="md-foot">
          <hr />
          <Link to="/privacy" onClick={handleLinkClick}>
            Privacy Policy
          </Link>
        </div>
      </aside>
    </>
  );
};

export default MenuDrawer;
