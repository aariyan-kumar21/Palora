import React, { useState, useEffect, useRef } from 'react';
import { useUI } from '../../context/UIContext';
import { useCart } from '../../context/CartContext';
import { useSaved } from '../../context/SavedContext';
import { SparkProvider, useSpark } from '../ClickSpark/SparkContext';
import { PRODUCTS } from '../../data/products';

const inrFormatter = new Intl.NumberFormat('en-IN');

const GIFT_WATERMARK_SVG = (
  <>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13" />
    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 4.8 0 0 1 12 8a4.8 4.8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
  </>
);

interface QuickViewContentProps {
  onRequestClose: () => void;
  scrollRef: React.RefObject<HTMLDivElement>;
}

const QuickViewContent: React.FC<QuickViewContentProps> = ({ onRequestClose, scrollRef }) => {
  const { quickViewProduct } = useUI();
  const { addItem } = useCart();
  const { isSaved, toggleSaved } = useSaved();
  const { fire } = useSpark();

  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const wishBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setNote('');
    setQuantity(1);
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const toneNum = ((PRODUCTS.findIndex(p => p.id === quickViewProduct.id) % 4) + 1) || 1;
  const wishlisted = isSaved(quickViewProduct.id);

  const handleAddToCart = () => {
    if (addBtnRef.current) {
      const rect = addBtnRef.current.getBoundingClientRect();
      fire(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    addItem(quickViewProduct, quantity, note);
    setTimeout(() => {
      onRequestClose();
    }, 450);
  };

  const handleWishToggle = () => {
    if (!wishlisted && wishBtnRef.current) {
      const rect = wishBtnRef.current.getBoundingClientRect();
      fire(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    toggleSaved(quickViewProduct.id);
  };

  return (
    <div className="quickview__inner" ref={scrollRef}>
      <button
        type="button"
        className="quickview__close"
        id="qvCloseBtn"
        aria-label="Close product details"
        onClick={onRequestClose}
      >
        &times;
      </button>

      <span className="product-badge-pill" id="qvBadge">
        {quickViewProduct.badge}
      </span>

      <div className="quickview__grid">
        <div className="quickview__media" id="qvMedia">
          <div className={`quickview__img-box quickview__img-box--tone-${toneNum}`}>
            <svg
              className="quickview__watermark"
              width="96"
              height="96"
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
              src={quickViewProduct.image}
              alt={quickViewProduct.name}
              onError={e => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
        </div>

        <div className="quickview__details">
          <h2 className="quickview__name" id="qv-title">
            {quickViewProduct.name}
          </h2>
          <div className="quickview__price" id="qvPrice">
            ₹{inrFormatter.format(quickViewProduct.price)}
          </div>
          <p className="quickview__desc" id="qvDesc">
            {quickViewProduct.description}
          </p>

          <div className="quickview__personalization">
            <label htmlFor="qv-note" className="quickview__field-label">
              PERSONALIZE IT
            </label>
            <input
              type="text"
              id="qv-note"
              maxLength={120}
              placeholder="Name, date or a short message (optional)"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <div className="quickview__counter" id="qvCounter">
              {note.length}/120
            </div>
          </div>

          <div className="quickview__stepper-row">
            <span className="quickview__field-label">QUANTITY</span>
            <div className="quickview__stepper">
              <button
                type="button"
                className="stepper-btn"
                id="qvMinusBtn"
                aria-label="Decrease quantity"
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
              >
                −
              </button>
              <span className="stepper-value" id="qvQtyValue">
                {quantity}
              </span>
              <button
                type="button"
                className="stepper-btn"
                id="qvPlusBtn"
                aria-label="Increase quantity"
                onClick={() => setQuantity(prev => Math.min(10, prev + 1))}
              >
                +
              </button>
            </div>
          </div>

          <div className="quickview__actions">
            <button
              ref={addBtnRef}
              type="button"
              className="quickview__add-btn"
              id="qvAddBtn"
              aria-label="Add to Cart"
              title="Add to Cart"
              onClick={handleAddToCart}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="20" r="1.3" />
                <circle cx="17" cy="20" r="1.3" />
                <path d="M2 3h3l2.2 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.95-1.56L21 7H6" />
                <path d="M13.5 9.5v4" />
                <path d="M11.5 11.5h4" />
              </svg>
            </button>

            <button
              ref={wishBtnRef}
              type="button"
              className={`quickview__wish-btn ${wishlisted ? 'is-saved' : ''}`}
              id="qvWishBtn"
              aria-pressed={wishlisted}
              aria-label={
                wishlisted
                  ? `Remove ${quickViewProduct.name} from wishlist`
                  : `Save ${quickViewProduct.name} to wishlist`
              }
              title={wishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
              onClick={handleWishToggle}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill={wishlisted ? '#722F37' : 'none'}
                stroke="#722F37"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const QuickView: React.FC = () => {
  const { activePanel, closeQuickView, quickViewProduct } = useUI();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number>(0);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    lastY: number;
    lastT: number;
    vy: number;
    dragY: number;
    fromHandle: boolean;
    active: boolean;
    lockedOut: boolean;
  } | null>(null);

  const isOpen = activePanel === 'quickview' && quickViewProduct !== null;

  const isMobileViewport = () =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767.98px)').matches;

  const isReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateClose = () => {
    if (closingTimerRef.current) return;
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;

    if (!isMobileViewport() || !sheet || !backdrop || isReducedMotion()) {
      closeQuickView();
      return;
    }

    sheet.style.transition = 'transform 250ms ease-out';
    sheet.style.transform = 'translateY(100%)';
    backdrop.style.transition = 'opacity 250ms ease-out';
    backdrop.style.opacity = '0';

    closingTimerRef.current = setTimeout(() => {
      closingTimerRef.current = null;
      closeQuickView();
    }, 250);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (closingTimerRef.current) {
      clearTimeout(closingTimerRef.current);
      closingTimerRef.current = null;
    }

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }

      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;
      if (isMobileViewport() && sheet && backdrop) {
        if (isReducedMotion()) {
          sheet.style.transition = 'none';
          sheet.style.transform = 'translateY(0px)';
          backdrop.style.transition = 'none';
          backdrop.style.opacity = '1';
        } else {
          sheet.style.transition = 'none';
          sheet.style.transform = 'translateY(100%)';
          backdrop.style.transition = 'none';
          backdrop.style.opacity = '0';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (!sheetRef.current || !backdropRef.current) return;
              sheetRef.current.style.transition =
                'transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
              sheetRef.current.style.transform = 'translateY(0px)';
              backdropRef.current.style.transition =
                'opacity 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
              backdropRef.current.style.opacity = '1';
            });
          });
        }
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
      if (sheetRef.current) {
        sheetRef.current.style.transition = '';
        sheetRef.current.style.transform = '';
      }
      if (backdropRef.current) {
        backdropRef.current.style.transition = '';
        backdropRef.current.style.opacity = '';
      }
    }
  }, [isOpen]);

  // Prevent browser pull-to-refresh/scroll takeover once sheet drag is active
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const onTouchMove = (e: TouchEvent) => {
      if (dragRef.current?.active) {
        e.preventDefault();
      }
    };
    sheet.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      sheet.removeEventListener('touchmove', onTouchMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (closingTimerRef.current) clearTimeout(closingTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobileViewport() || closingTimerRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('input, textarea, button, a, select')) return;

    const fromHandle = !!target.closest('.quickview__handle');
    const now = performance.now();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      lastY: e.clientY,
      lastT: now,
      vy: 0,
      dragY: 0,
      fromHandle,
      active: false,
      lockedOut: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.lockedOut) return;

    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (!sheet || !backdrop) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.active) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        drag.lockedOut = true;
        return;
      }

      if (!drag.fromHandle) {
        const scrollTop = scrollRef.current ? scrollRef.current.scrollTop : 0;
        if (scrollTop > 0) {
          // Wait until inner content finishes scrolling back to top
          drag.startY = e.clientY;
          drag.lastY = e.clientY;
          drag.lastT = performance.now();
          return;
        }
        if (dy < 0) {
          drag.lockedOut = true;
          return;
        }
      }

      drag.active = true;
      sheet.style.transition = 'none';
      backdrop.style.transition = 'none';
    }

    const rawY = e.clientY - drag.startY;
    const dragY = rawY < 0 ? rawY * 0.2 : rawY;

    const now = performance.now();
    const dt = Math.max(now - drag.lastT, 1);
    drag.vy = (e.clientY - drag.lastY) / dt;
    drag.lastY = e.clientY;
    drag.lastT = now;
    drag.dragY = dragY;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      if (!sheetRef.current || !backdropRef.current) return;
      sheetRef.current.style.transform = `translateY(${dragY.toFixed(1)}px)`;
      const sheetH = sheetRef.current.offsetHeight || 500;
      const bdOpacity = Math.max(0, Math.min(1, 1 - Math.max(0, dragY) / sheetH));
      backdropRef.current.style.opacity = bdOpacity.toFixed(3);
    });
  };

  const handlePointerUpOrCancel = () => {
    const drag = dragRef.current;
    if (!drag) return;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    const wasActive = drag.active;
    const finalDragY = drag.dragY;
    const finalVy = drag.vy;
    dragRef.current = null;

    if (!wasActive) return;

    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (!sheet || !backdrop) return;

    const sheetH = sheet.offsetHeight || 500;
    if (finalDragY > sheetH * 0.25 || finalVy > 0.5) {
      animateClose();
    } else if (isReducedMotion()) {
      sheet.style.transition = 'none';
      sheet.style.transform = 'translateY(0px)';
      backdrop.style.transition = 'none';
      backdrop.style.opacity = '1';
    } else {
      sheet.style.transition = 'transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
      sheet.style.transform = 'translateY(0px)';
      backdrop.style.transition = 'opacity 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
      backdrop.style.opacity = '1';
    }
  };

  // Handle native dialog cancel event (Esc)
  const handleCancel = (e: React.SyntheticEvent) => {
    e.preventDefault();
    animateClose();
  };

  // Close on backdrop click
  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      animateClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="quickview"
      id="quickViewDialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qv-title"
      onCancel={handleCancel}
      onClick={handleDialogClick}
    >
      <div
        ref={backdropRef}
        className="quickview__backdrop"
        aria-hidden="true"
        onClick={animateClose}
      />
      <div
        ref={sheetRef}
        className="quickview__sheet"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
      >
        <div className="quickview__handle" aria-hidden="true">
          <span className="quickview__handle-bar" />
        </div>
        {/* Nested SparkProvider inside dialog so sparks render in browser top layer */}
        <SparkProvider isDialog={true}>
          <QuickViewContent onRequestClose={animateClose} scrollRef={scrollRef} />
        </SparkProvider>
      </div>
    </dialog>
  );
};

export default QuickView;
