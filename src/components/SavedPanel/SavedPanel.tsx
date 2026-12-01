import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUI } from '../../context/UIContext';
import { useSaved } from '../../context/SavedContext';
import { PRODUCTS } from '../../data/products';
import { BottomSheet, BottomSheetHandle, isMobileViewport, isReducedMotion } from '../BottomSheet/BottomSheet';

const inrFormatter = new Intl.NumberFormat('en-IN');

const GIFT_WATERMARK_SVG = (
  <>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13" />
    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 4.8 0 0 1 12 8a4.8 4.8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
  </>
);

export const SavedPanel: React.FC = () => {
  const navigate = useNavigate();
  const { activePanel, quickViewReturnPanel, closePanel, openQuickView } = useUI();
  const { savedIds, toggleSaved, removeSaved, restoreSavedAt } = useSaved();

  const isSavedActive = activePanel === 'saved';
  const isVisible = isSavedActive || (activePanel === 'quickview' && quickViewReturnPanel === 'saved');

  const panelRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<BottomSheetHandle>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevVisibleRef = useRef(false);

  const [removingIds, setRemovingIds] = useState<string[]>([]);
  const [undoToast, setUndoToast] = useState<{ id: string; index: number } | null>(null);

  const returnFocusToTrigger = () => {
    if (isMobileViewport()) {
      const mobileBtn = document.querySelector<HTMLElement>(
        '.mobile-bottom-nav__item[aria-label="Wishlist items"]'
      );
      mobileBtn?.focus();
    } else {
      document.getElementById('savedBtn')?.focus();
    }
  };

  const handleCloseComplete = () => {
    setUndoToast(null);
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    closePanel();
    returnFocusToTrigger();
  };

  const requestClose = () => {
    sheetRef.current?.animateClose();
  };

  // Move focus into sheet on open
  useEffect(() => {
    if (isSavedActive && !prevVisibleRef.current) {
      const timer = setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 60);
      prevVisibleRef.current = true;
      return () => clearTimeout(timer);
    }
    if (!isVisible) {
      prevVisibleRef.current = false;
    }
  }, [isSavedActive, isVisible]);

  // Esc key handling when SavedPanel is the top active panel
  useEffect(() => {
    if (!isSavedActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSavedActive]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const handleMobileRemove = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    if (removingIds.includes(productId)) return;

    const finishRemove = () => {
      const originalIndex = removeSaved(productId);
      setRemovingIds(prev => prev.filter(id => id !== productId));

      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      setUndoToast({ id: productId, index: originalIndex });
      undoTimerRef.current = setTimeout(() => {
        setUndoToast(null);
        undoTimerRef.current = null;
      }, 4000);
    };

    if (!isMobileViewport() || isReducedMotion()) {
      finishRemove();
      return;
    }

    setRemovingIds(prev => [...prev, productId]);
    setTimeout(finishRemove, 250);
  };

  const handleUndo = () => {
    if (!undoToast) return;
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    restoreSavedAt(undoToast.id, undoToast.index);
    setUndoToast(null);
  };

  const handleBrowseGifts = () => {
    handleCloseComplete();
    navigate('/collections');
  };

  const savedProducts = PRODUCTS.filter(p => savedIds.includes(p.id));

  return (
    <>
      <div
        className={`saved-overlay ${isVisible ? 'open' : ''}`}
        id="savedOverlay"
        aria-hidden={!isVisible}
        hidden={!isVisible}
        onClick={requestClose}
      />

      <aside
        ref={panelRef}
        className={`saved-panel ${isVisible ? 'open' : ''}`}
        id="savedPanel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="savedHeading"
        aria-hidden={!isVisible}
        hidden={!isVisible}
      >
        <BottomSheet
          ref={sheetRef}
          isOpen={isVisible}
          onClose={handleCloseComplete}
          scrollRef={scrollRef}
          sheetClassName="saved-sheet"
          backdropClassName="saved-sheet-backdrop"
          dragZoneSelector=".bottom-sheet__handle, .saved-header"
        >
          <div className="saved-header">
            <div className="saved-header-title">
              <h2 className="saved-heading" id="savedHeading">
                Saved items
              </h2>
              <span className="saved-count-chip" id="savedHeaderCount">
                {savedIds.length} {savedIds.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              className="saved-close-btn"
              id="savedCloseBtn"
              aria-label="Close saved items"
              onClick={requestClose}
            >
              &times;
            </button>
          </div>

          {savedProducts.length === 0 ? (
            <div className="saved-empty" id="savedEmpty">
              <div className="saved-empty-art" aria-hidden="true">
                🌸
              </div>
              <p className="saved-empty-text">
                Nothing saved yet. Tap the heart on any product to keep it here.
              </p>

              <div className="saved-empty-mobile">
                <svg
                  className="saved-empty-heart"
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <h3 className="saved-empty-title">No saved items yet</h3>
                <p className="saved-empty-sub">Tap the heart on any gift to save it here.</p>
                <button
                  type="button"
                  className="saved-empty-cta"
                  onClick={handleBrowseGifts}
                >
                  Browse gifts
                </button>
              </div>
            </div>
          ) : (
            <div className="saved-body" id="savedBody" ref={scrollRef}>
              <ul className="saved-items-list" id="savedItemsList">
                {savedProducts.map(product => {
                  const toneNum = ((PRODUCTS.findIndex(p => p.id === product.id) % 4) + 1) || 1;
                  const isRemoving = removingIds.includes(product.id);
                  return (
                    <li
                      key={product.id}
                      className={`saved-item${isRemoving ? ' is-removing' : ''}`}
                      data-product-id={product.id}
                    >
                      <button
                        type="button"
                        className="saved-item-card-btn"
                        aria-label={`View ${product.name}`}
                        onClick={e => {
                          if (isMobileViewport()) {
                            openQuickView(product, e.currentTarget);
                          }
                        }}
                      >
                        <div className={`saved-item-media saved-item-media--tone-${toneNum}`}>
                          <svg
                            className="saved-item-watermark"
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#FFF7F2"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            {GIFT_WATERMARK_SVG}
                          </svg>
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            onError={e => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                        <div className="saved-item-info">
                          <div className="saved-item-name">{product.name}</div>
                          <div className="saved-item-price">
                            ₹{inrFormatter.format(product.price)}
                          </div>
                          {product.description && (
                            <p className="saved-item-desc">{product.description}</p>
                          )}
                        </div>
                      </button>

                      <div className="saved-item-actions">
                        <button
                          type="button"
                          className="saved-view-btn"
                          onClick={() => {
                            closePanel();
                            openQuickView(product, null);
                          }}
                        >
                          Quick view
                        </button>
                        <button
                          type="button"
                          className="saved-remove-btn"
                          aria-label={`Remove ${product.name} from saved items`}
                          onClick={() => toggleSaved(product.id)}
                        >
                          Remove
                        </button>
                      </div>

                      <button
                        type="button"
                        className="saved-item-x-btn"
                        aria-label={`Remove ${product.name} from saved items`}
                        onClick={e => handleMobileRemove(e, product.id)}
                      >
                        <span className="saved-item-x-circle" aria-hidden="true">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {undoToast && (
            <div className="saved-undo-toast" role="status" aria-live="polite">
              <span>Removed</span>
              <span aria-hidden="true">&middot;</span>
              <button type="button" className="saved-undo-btn" onClick={handleUndo}>
                Undo
              </button>
            </div>
          )}
        </BottomSheet>
      </aside>
    </>
  );
};

export default SavedPanel;
