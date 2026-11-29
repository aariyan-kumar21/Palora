import React from 'react';
import { useUI } from '../../context/UIContext';
import { useCart } from '../../context/CartContext';
import { useSaved } from '../../context/SavedContext';
import { prefetchSearchPanel } from '../SearchPanel/SearchPanelLazy';
import { Icon } from '../Icon/Icon';

export const MobileBottomNav: React.FC = () => {
  const { activePanel, togglePanel } = useUI();
  const { totalCount, badgeBump } = useCart();
  const { savedCount } = useSaved();

  const isSearchOpen = activePanel === 'search';
  const isSavedOpen = activePanel === 'saved';
  const isCartOpen = activePanel === 'cart';
  const isDrawerOpen = activePanel === 'drawer';

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      <button
        type="button"
        className={`mobile-bottom-nav__item ${isSearchOpen ? 'is-active' : ''}`}
        aria-label="Search"
        aria-expanded={isSearchOpen}
        aria-controls="searchPanel"
        onTouchStart={prefetchSearchPanel}
        onFocus={prefetchSearchPanel}
        onClick={() => togglePanel('search')}
      >
        <span className="mobile-bottom-nav__icon-wrap">
          <Icon name="search-nav" size={22} strokeWidth={1.6} />
        </span>
        <span className="mobile-bottom-nav__label">Search</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-nav__item ${isSavedOpen ? 'is-active' : ''}`}
        aria-label="Wishlist items"
        aria-expanded={isSavedOpen}
        onClick={() => togglePanel('saved')}
      >
        <span className="mobile-bottom-nav__icon-wrap">
          <Icon name="heart" size={22} strokeWidth={1.6} />
          {savedCount > 0 && (
            <span className="mobile-bottom-nav__badge">{savedCount}</span>
          )}
        </span>
        <span className="mobile-bottom-nav__label">Wishlist</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-nav__item ${isCartOpen ? 'is-active' : ''}`}
        aria-label="Open cart"
        aria-expanded={isCartOpen}
        onClick={() => togglePanel('cart')}
      >
        <span className="mobile-bottom-nav__icon-wrap">
          <Icon name="bag" size={22} strokeWidth={1.6} />
          {totalCount > 0 && (
            <span className={`mobile-bottom-nav__badge ${badgeBump ? 'bump' : ''}`}>
              {totalCount}
            </span>
          )}
        </span>
        <span className="mobile-bottom-nav__label">Cart</span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-nav__item ${isDrawerOpen ? 'is-active' : ''}`}
        aria-label="Toggle navigation menu"
        aria-expanded={isDrawerOpen}
        aria-controls="menu-drawer"
        onClick={() => togglePanel('drawer')}
      >
        <span className="mobile-bottom-nav__icon-wrap">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="8" x2="20" y2="8" />
            <line x1="4" y1="16" x2="20" y2="16" />
          </svg>
        </span>
        <span className="mobile-bottom-nav__label">Menu</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;
