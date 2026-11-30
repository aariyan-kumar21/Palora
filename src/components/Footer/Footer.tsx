import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../data/categories';
import { hasWhatsApp, waLink, INSTAGRAM_URL, INSTAGRAM_HANDLE, EMAIL } from '../../data/config';
import { AnimatedContent } from '../AnimatedContent/AnimatedContent';
import { Icon } from '../Icon/Icon';

export const Footer: React.FC = () => {
  const half = Math.ceil(CATEGORIES.length / 2);
  const col1 = CATEGORIES.slice(0, half);
  const col2 = CATEGORIES.slice(half);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (key: string) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const waOrderHref =
    waLink("Hi Palora! I'd like to order a handmade gift.") || 'https://wa.me/';

  return (
    <footer className="site-footer" id="site-footer">
      {/* 5 Columns Grid */}
      <div className="container footer-main-container">
        <AnimatedContent className="footer-grid" distance={60} duration={0.8} stagger={0.07} threshold={0.05} once={false}>
          {/* Column 1: Brand */}
          <div className="footer-col footer-col--brand">
            <div className="footer-brand-title">PALORA</div>
            <div className="footer-brand-sub">HANDMADE GIFTS</div>
            <p className="footer-brand-tagline">
              Thoughtful, personalized handmade gifts turning simple moments into lasting memories.
            </p>
            <a
              href={waOrderHref}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-mobile-wa-cta"
            >
              <Icon name="whatsapp" size={20} strokeWidth={1.6} />
              <span>Order on WhatsApp</span>
            </a>
            <div className="footer-social-row">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="Instagram"
              >
                <Icon name="instagram" size={22} strokeWidth={1.5} />
              </a>
              <a
                href={waLink("Hi Palora! I'd like to inquire about your gifts.") || "https://wa.me/"}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="WhatsApp"
              >
                <Icon name="whatsapp" size={22} strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* Column 2: Shop by category */}
          <div className="footer-col footer-col--cats">
            <h3 className="footer-col-heading">Shop by category</h3>
            <button
              type="button"
              className="footer-accordion-btn"
              aria-expanded={!!openSections.cats}
              aria-controls="footer-panel-cats"
              onClick={() => toggleSection('cats')}
            >
              <span>Shop by category</span>
              <svg
                className={`footer-accordion-chevron${openSections.cats ? ' is-open' : ''}`}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div
              id="footer-panel-cats"
              className={`footer-accordion-panel${openSections.cats ? ' is-open' : ''}`}
            >
              <div className="footer-accordion-inner">
                <ul className="footer-cats-all">
                  <li>
                    <Link to="/collections" className="footer-link footer-link--all">
                      All products
                    </Link>
                  </li>
                </ul>
                <div className="footer-cats-subgrid">
                  <ul className="footer-cats-col">
                    {col1.map(cat => (
                      <li key={cat.slug}>
                        <Link to={`/collections?category=${cat.slug}`} className="footer-link">
                          {cat.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <ul className="footer-cats-col">
                    {col2.map(cat => (
                      <li key={cat.slug}>
                        <Link to={`/collections?category=${cat.slug}`} className="footer-link">
                          {cat.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Help */}
          <div className="footer-col footer-col--help">
            <h3 className="footer-col-heading">Help</h3>
            <button
              type="button"
              className="footer-accordion-btn"
              aria-expanded={!!openSections.help}
              aria-controls="footer-panel-help"
              onClick={() => toggleSection('help')}
            >
              <span>Help</span>
              <svg
                className={`footer-accordion-chevron${openSections.help ? ' is-open' : ''}`}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div
              id="footer-panel-help"
              className={`footer-accordion-panel${openSections.help ? ' is-open' : ''}`}
            >
              <div className="footer-accordion-inner">
                <ul className="footer-link-list">
                  <li>
                    <Link to="/help#how-to-order" className="footer-link">
                      How ordering works
                    </Link>
                  </li>
                  <li>
                    <Link to="/help#shipping" className="footer-link">
                      Shipping &amp; delivery
                    </Link>
                  </li>
                  <li>
                    <Link to="/help#returns" className="footer-link">
                      Returns &amp; personalized orders
                    </Link>
                  </li>
                  <li>
                    <Link to="/help#faqs" className="footer-link">
                      FAQs
                    </Link>
                  </li>
                  <li>
                    <Link to="/help#contact" className="footer-link">
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Column 4: Company */}
          <div className="footer-col footer-col--company">
            <h3 className="footer-col-heading">Company</h3>
            <button
              type="button"
              className="footer-accordion-btn"
              aria-expanded={!!openSections.company}
              aria-controls="footer-panel-company"
              onClick={() => toggleSection('company')}
            >
              <span>Company</span>
              <svg
                className={`footer-accordion-chevron${openSections.company ? ' is-open' : ''}`}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div
              id="footer-panel-company"
              className={`footer-accordion-panel${openSections.company ? ' is-open' : ''}`}
            >
              <div className="footer-accordion-inner">
                <ul className="footer-link-list">
                  <li>
                    <Link to="/story" className="footer-link">
                      Our Story
                    </Link>
                  </li>
                  <li>
                    <Link to="/#bestsellers" className="footer-link">
                      Bestsellers
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy" className="footer-link">
                      Privacy Policy
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Column 5: Get in touch */}
          <div className="footer-col footer-col--contact">
            <h3 className="footer-col-heading">Get in touch</h3>
            <div className="footer-contact-items">
              <a
                href={waOrderHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`footer-contact-link${hasWhatsApp() ? '' : ' footer-contact-link--mobile-only'}`}
              >
                <Icon name="whatsapp" size={18} strokeWidth={1.5} />
                <span>Order on WhatsApp</span>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <Icon name="instagram" size={18} strokeWidth={1.5} />
                <span>@{INSTAGRAM_HANDLE}</span>
              </a>
              {EMAIL && (
                <a href={`mailto:${EMAIL}`} className="footer-contact-link">
                  <Icon name="mail" size={18} strokeWidth={1.5} />
                  <span>{EMAIL}</span>
                </a>
              )}
              <div className="footer-delivering-line">
                <Icon name="truck" size={18} strokeWidth={1.5} />
                <span>Delivering across India</span>
              </div>
            </div>
            <p className="footer-delivery-note">
              Every piece is made to order. Delivery timing is confirmed on WhatsApp when you place your order.
            </p>
          </div>
        </AnimatedContent>
      </div>

      {/* Faint Giant Watermark */}
      <div className="footer-watermark" aria-hidden="true">
        PALORA
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom-bar">
        <div className="container footer-bottom-inner">
          <div className="footer-bottom-copy">
            &copy; {new Date().getFullYear()} Palora<span className="footer-bottom-rights">. All rights reserved.</span>
          </div>
          <div className="footer-bottom-links">
            <Link to="/privacy" className="footer-bottom-link">
              <span className="footer-privacy-desktop">Privacy Policy</span>
              <span className="footer-privacy-mobile">Privacy</span>
            </Link>
            <span className="footer-bottom-sep" aria-hidden="true">&middot;</span>
            <a
              href="#site-header"
              className="footer-bottom-link footer-back-to-top"
              id="backToTopBtn"
              onClick={scrollToTop}
            >
              Back to top &uarr;
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
