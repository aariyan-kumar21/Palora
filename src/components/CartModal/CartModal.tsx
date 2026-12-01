import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUI } from '../../context/UIContext';
import { useCart } from '../../context/CartContext';
import { useSaved } from '../../context/SavedContext';
import { PRODUCTS } from '../../data/products';
import { waLink, hasWhatsApp } from '../../data/config';
import { BottomSheet, BottomSheetHandle, isMobileViewport } from '../BottomSheet/BottomSheet';
import CheckoutAction from './CheckoutAction';

const inrFormatter = new Intl.NumberFormat('en-IN');

const GIFT_WATERMARK_SVG = (
  <>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13" />
    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 4.8 0 0 1 12 8a4.8 4.8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
  </>
);

export const CartModal: React.FC = () => {
  const navigate = useNavigate();
  const { activePanel, closePanel, openPanel } = useUI();
  const { cart, removeItem, updateQuantity, updateNote, totalCount, totalAmount } = useCart();
  const { savedCount } = useSaved();
  const isOpen = activePanel === 'cart';

  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [isMobile, setIsMobile] = useState<boolean>(() => isMobileViewport());
  const modalRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<BottomSheetHandle>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement>(null);
  const desktopCloseBtnRef = useRef<HTMLButtonElement>(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767.98px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const returnFocusToTrigger = () => {
    if (isMobileViewport()) {
      const mobileBtn = document.querySelector<HTMLElement>(
        '.mobile-bottom-nav__item[aria-label="Open cart"]'
      );
      mobileBtn?.focus();
    } else {
      document.getElementById('cartBtn')?.focus();
    }
  };

  const handleCloseComplete = () => {
    closePanel();
    returnFocusToTrigger();
  };

  const requestClose = () => {
    sheetRef.current?.animateClose();
  };

  // Focus into sheet on open
  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      const timer = setTimeout(() => {
        if (isMobileViewport()) {
          modalRef.current?.focus();
        } else {
          desktopCloseBtnRef.current?.focus();
        }
      }, 60);
      prevOpenRef.current = true;
      return () => clearTimeout(timer);
    }
    if (!isOpen) {
      prevOpenRef.current = false;
    }
  }, [isOpen]);

  // Esc handling
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleCheckout = () => {
    if (cart.length === 0 || !hasWhatsApp()) return;

    const cName = customerName.trim() || 'Gifting Guest';
    const cAddress = customerAddress.trim() || 'Not specified';
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    let grandTotal = 0;
    const messageLines = [
      `_Hello Palora! I would like to place this handmade order. Please confirm availability and share payment details._`,
      ``,
      `*NEW ORDER INQUIRY - PALORA HANDMADE*`,
      `--------------------------------------`,
      `*Customer:* ${cName}`,
      `*Delivery Address:* ${cAddress}`,
      `*Date:* ${today}`,
      `--------------------------------------`,
      `*ORDER ITEMS:*`
    ];

    cart.forEach((item, index) => {
      const lineTotal = item.price * item.quantity;
      grandTotal += lineTotal;
      const hasCustomNote =
        item.note && item.note !== 'Standard (No custom text requested)' && item.note.trim() !== '';
      const noteText = hasCustomNote ? item.note : 'No customizations needed';
      messageLines.push(
        `\n*${index + 1}. ${item.name}*`,
        `• Qty: ${item.quantity} × ₹${item.price.toLocaleString('en-IN')} = ₹${lineTotal.toLocaleString('en-IN')}`,
        `• *Personalization:* "${noteText}"`
      );
    });

    messageLines.push(
      `--------------------------------------`,
      `*ESTIMATED TOTAL: ₹${grandTotal.toLocaleString('en-IN')}*`,
      `_(Excluding shipping; verified via chat)_`
    );

    const fullMessage = messageLines.join('\n');
    const targetUrl = waLink(fullMessage);
    if (targetUrl) {
      window.open(targetUrl, '_blank');
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`cart-overlay ${isOpen ? 'open is-open' : ''}`}
        id="cartOverlay"
        aria-hidden={!isOpen}
        hidden={!isOpen}
        onClick={requestClose}
      />

      {/* Cart Modal Panel */}
      <aside
        ref={modalRef}
        className={`cart-modal ${isOpen ? 'open is-open' : ''}`}
        id="cartModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cartHeading"
        aria-hidden={!isOpen}
        hidden={!isOpen}
        tabIndex={-1}
      >
        <BottomSheet
          ref={sheetRef}
          isOpen={isOpen}
          onClose={handleCloseComplete}
          scrollRef={scrollRef}
          sheetClassName="cart-sheet"
          backdropClassName="cart-sheet-backdrop"
          dragZoneSelector=".bottom-sheet__handle, .cart-mobile-header"
        >
          <div className="cart-mobile-header">
            <div className="cart-mobile-header-left">
              <h2 className="cart-mobile-heading" id={isMobile ? 'cartHeading' : undefined}>
                Your cart
              </h2>
              {cart.length > 0 && (
                <span className="cart-count-chip">
                  {totalCount} {totalCount === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
            <button
              ref={mobileCloseBtnRef}
              type="button"
              className="cart-mobile-close-btn"
              id="cartMobileCloseBtn"
              aria-label="Close cart"
              onClick={requestClose}
            >
              &times;
            </button>
          </div>

          <div className="cart-inner" ref={scrollRef}>
            <button
              ref={desktopCloseBtnRef}
              type="button"
              className="cart-close-btn"
              id="cartCloseBtn"
              aria-label="Close cart"
              onClick={requestClose}
            >
              &times;
            </button>

            {cart.length === 0 ? (
              /* Empty State */
              <div className="cart-empty" id="cartEmpty">
                <div className="cart-empty-art" aria-hidden="true">🌸</div>
                <h2 className="cart-empty-title" id={!isMobile ? 'cartHeading' : undefined}>
                  Your Cart is Empty
                </h2>
                <p className="cart-empty-text">Add a personalized handmade keepsake to brighten someone&apos;s day.</p>
                <Link
                  to="/collections"
                  className="cart-action-btn cart-empty-btn"
                  id="shopNowEmptyBtn"
                  onClick={handleCloseComplete}
                >
                  Explore Collections
                </Link>

                {/* Mobile Empty State */}
                <div className="cart-empty-mobile">
                  <svg
                    className="empty-cart-art"
                    width="132"
                    height="110"
                    viewBox="0 0 120 100"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 18h12l12 50h56l10-36H25"
                      stroke="#7A2436"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="42" cy="80" r="5" stroke="#7A2436" strokeWidth="1.5" />
                    <circle cx="82" cy="80" r="5" stroke="#7A2436" strokeWidth="1.5" />
                    <line
                      x1="28"
                      y1="93"
                      x2="96"
                      y2="93"
                      stroke="#7A2436"
                      strokeOpacity="0.25"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeDasharray="1 5"
                    />
                    <text
                      className="empty-cart-q"
                      x="62"
                      y="62"
                      textAnchor="middle"
                      fill="#7A2436"
                      fontSize="34"
                      fontStyle="italic"
                      fontFamily="'Cormorant Garamond', Georgia, serif"
                    >
                      ?
                    </text>
                  </svg>

                  <h3 className="cart-empty-m-title">Your cart is empty</h3>
                  <p className="cart-empty-m-text">
                    Looks like you haven&apos;t added anything yet. Find a handmade gift to make someone&apos;s day.
                  </p>
                  <button
                    type="button"
                    className="cart-empty-m-btn"
                    onClick={() => {
                      handleCloseComplete();
                      navigate('/collections');
                    }}
                  >
                    Explore collections
                  </button>
                  {savedCount > 0 && (
                    <button
                      type="button"
                      className="cart-empty-saved-link"
                      onClick={() => openPanel('saved')}
                    >
                      View saved items &rarr;
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Filled Cart Content */
              <div id="cartFilledContent" style={{ display: 'block' }}>
                {/* Header */}
                <div className="cart-header-row">
                  <h2 className="cart-heading" id={!isMobile ? 'cartHeading' : undefined}>
                    Your Cart
                  </h2>
                  <span className="cart-count-chip" id="cartHeaderCount">
                    {totalCount} {totalCount === 1 ? 'item' : 'items'}
                  </span>
                </div>

                {/* 1. Products List */}
                <div className="cart-products-list" id="cartProductsList">
                  {cart.map(item => {
                    const product = PRODUCTS.find(p => p.id === item.id);
                    const badgeText = product?.badge || 'Handmade';
                    const toneNum = ((PRODUCTS.findIndex(p => p.id === item.id) % 4) + 1) || 1;
                    const hasCustomNote = item.note && item.note !== 'Standard (No custom text requested)' && item.note.trim() !== '';
                    const displayNote = hasCustomNote ? item.note : '';

                    return (
                      <div key={item.cartItemId} className="cart-product-item" data-cart-item-id={item.cartItemId}>
                        {/* Left: Media Box */}
                        <div className={`cart-item-media cart-item-media--tone-${toneNum}`}>
                          <span className="cart-badge-pill">{badgeText}</span>
                          <svg
                            className="cart-watermark"
                            width="64"
                            height="64"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#FFF7F2"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            {GIFT_WATERMARK_SVG}
                          </svg>
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            onError={e => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>

                        {/* Right: Info */}
                        <div className="cart-item-info">
                          <div className="cart-item-title-row">
                            <h3 className="cart-item-title">{item.name}</h3>
                            <button
                              type="button"
                              className="cart-item-remove-btn"
                              aria-label={`Remove ${item.name} from cart`}
                              onClick={() => removeItem(item.cartItemId)}
                            >
                              &times;
                            </button>
                          </div>

                          <div className="cart-item-price-row">
                            <span className="cart-item-unit-price">₹{inrFormatter.format(item.price)} each</span>
                            {item.quantity > 1 && (
                              <span className="cart-item-subtotal-hint">
                                (Subtotal: ₹{inrFormatter.format(item.price * item.quantity)})
                              </span>
                            )}
                          </div>

                          <div className="cart-item-personalization">
                            <label className="cart-field-label">PERSONALIZE IT</label>
                            <input
                              type="text"
                              className="cart-input cart-item-note-input"
                              maxLength={120}
                              placeholder="Name, date or a short message (optional)"
                              value={displayNote}
                              onChange={e => updateNote(item.cartItemId, e.target.value)}
                            />
                            <div className="cart-counter">{displayNote.length}/120</div>
                          </div>

                          <div className="cart-item-stepper-row">
                            <div className="cart-stepper-wrap">
                              <span className="cart-field-label">QUANTITY</span>
                              <div className="cart-stepper">
                                <button
                                  type="button"
                                  className="stepper-btn"
                                  aria-label="Decrease quantity"
                                  onClick={() => updateQuantity(item.cartItemId, -1)}
                                >
                                  −
                                </button>
                                <span className="stepper-value">{item.quantity}</span>
                                <button
                                  type="button"
                                  className="stepper-btn"
                                  aria-label="Increase quantity"
                                  onClick={() => updateQuantity(item.cartItemId, 1)}
                                >
                                  +
                                </button>
                              </div>
                            </div>
                            <button
                              type="button"
                              className="cart-remove-link"
                              onClick={() => removeItem(item.cartItemId)}
                            >
                              Remove item
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 2. Customer Details */}
                <div className="cart-customer-section">
                  <h4 className="cart-section-subtitle">
                    <svg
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
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Customer Details
                  </h4>
                  <div className="cart-input-grid">
                    <div className="cart-field-group">
                      <label htmlFor="orderCustomerName" className="cart-field-label">YOUR NAME</label>
                      <input
                        type="text"
                        id="orderCustomerName"
                        className="cart-input"
                        placeholder="Full name (e.g. Aditi Sharma)"
                        value={customerName}
                        onChange={e => setCustomerName(e.target.value)}
                      />
                    </div>
                    <div className="cart-field-group">
                      <label htmlFor="orderCustomerAddress" className="cart-field-label">DELIVERY ADDRESS</label>
                      <input
                        type="text"
                        id="orderCustomerAddress"
                        className="cart-input"
                        placeholder="House/Flat No., Street, City, Pincode"
                        value={customerAddress}
                        onChange={e => setCustomerAddress(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Order Summary Table */}
                <div className="cart-summary-section">
                  <h4 className="cart-section-subtitle">
                    <svg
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
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                    Order Summary
                  </h4>
                  <div className="cart-summary-items" id="cartSummaryItems">
                    {cart.map(item => {
                      const hasCustomNote = item.note && item.note !== 'Standard (No custom text requested)' && item.note.trim() !== '';
                      const lineTotal = item.price * item.quantity;
                      return (
                        <div key={item.cartItemId} className="cart-summary-row" data-summary-item-id={item.cartItemId}>
                          <div className="cart-summary-item-main">
                            <span className="cart-summary-item-name">{item.name}</span>
                            <span className="cart-summary-item-note">
                              {hasCustomNote ? `Note: "${item.note}"` : 'Note: Standard'}
                            </span>
                          </div>
                          <div className="cart-summary-item-meta">
                            <span className="cart-summary-item-qty">Qty: {item.quantity}</span>
                            <span className="cart-summary-item-price">₹{inrFormatter.format(lineTotal)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="cart-summary-total-divider" />
                  <div className="cart-grand-total-row">
                    <span className="cart-grand-total-label">Grand Total:</span>
                    <span className="cart-grand-total-amount" id="cartGrandTotal">
                      ₹{inrFormatter.format(totalAmount)}
                    </span>
                  </div>
                  <p className="cart-shipping-note">Standard shipping calculated &amp; finalized via WhatsApp</p>
                </div>

                {/* 4. Action CTA */}
                <div className="cart-cta-section">
                  <CheckoutAction onCheckout={handleCheckout} disabled={cart.length === 0} />
                  <Link to="/help#faqs" className="cart-faq-link" onClick={closePanel}>
                    Questions? See Help &amp; FAQs
                  </Link>
                </div>
              </div>
            )}
          </div>
        </BottomSheet>
      </aside>
    </>
  );
};

export default CartModal;
