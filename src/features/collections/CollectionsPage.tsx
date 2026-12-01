import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, countInCategory, productsInCategory } from '../../data/products';
import { CATEGORIES } from '../../data/categories';
import { ProductCard } from '../../components/ProductCard/ProductCard';
import { AnimatedContent } from '../../components/AnimatedContent/AnimatedContent';
import { BottomSheet, BottomSheetHandle, isMobileViewport, isReducedMotion } from '../../components/BottomSheet/BottomSheet';
import { Footer } from '../../components/Footer/Footer';
import { Icon } from '../../components/Icon/Icon';
import { usePageMeta } from '../../hooks/usePageMeta';
import '../../styles/catalogue.css';

const inr = new Intl.NumberFormat('en-IN');

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'name-asc' | 'bestsellers';

const DESKTOP_SORT_OPTIONS: SortOption[] = ['newest', 'price-asc', 'price-desc', 'name-asc'];
const MOBILE_SORT_OPTIONS: SortOption[] = ['newest', 'price-asc', 'price-desc', 'bestsellers'];

const SORT_LABELS: Record<SortOption, string> = {
  'newest': 'Newest',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  'name-asc': 'Name: A to Z',
  'bestsellers': 'Bestsellers'
};

const MOBILE_PAGE_SIZE = 8;

const PILL_ICONS: Record<string, string> = {
  'keychains': 'key',
  'home-decor': 'house',
  'birthdays': 'cake',
  'anniversaries': 'hearts',
  'just-because': 'heart',
  'bouquets-flowers': 'flower',
  'crochet-items': 'yarn',
  'designed-frames': 'frame',
  'letters-cards': 'mail',
  'hampers': 'gift',
  'festivals': 'lotus'
};

export const CollectionsPage: React.FC = () => {
  usePageMeta(
    'Collections | Palora Handcrafted Gifts',
    'Explore our curated collection of handcrafted gifts: crochet crafts, resin keepsakes, floral decor, frames, and luxe hampers.',
    'catalogue'
  );

  const [searchParams, setSearchParams] = useSearchParams();

  // State from URL or defaults
  const [selectedCollection, setSelectedCollection] = useState<string | null>(() => {
    return searchParams.get('collection');
  });

  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(() => {
    const catParam = searchParams.get('category');
    if (catParam) {
      const list = catParam.split(',').filter(c => CATEGORIES.some(cat => cat.slug === c));
      return new Set(list);
    }
    return new Set<string>();
  });

  const [customizableOnly, setCustomizableOnly] = useState<boolean>(() => {
    return searchParams.get('customizable') === '1';
  });

  const [priceMin, setPriceMin] = useState(100);
  const [priceMax, setPriceMax] = useState(5000);
  const [sort, setSort] = useState<SortOption>('newest');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() => isMobileViewport());

  // Draft filter state for mobile Filters bottom sheet
  const [draftCategories, setDraftCategories] = useState<Set<string>>(() => new Set(selectedCategories));
  const [draftPriceMin, setDraftPriceMin] = useState(priceMin);
  const [draftPriceMax, setDraftPriceMax] = useState(priceMax);
  const [draftCustomizableOnly, setDraftCustomizableOnly] = useState(customizableOnly);

  // Mobile progressive loading & back-to-top
  const [visibleCount, setVisibleCount] = useState(MOBILE_PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const hasIO = typeof IntersectionObserver !== 'undefined';

  const sortWrapRef = useRef<HTMLDivElement>(null);
  const filtersTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileFiltersTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileSortTriggerRef = useRef<HTMLButtonElement>(null);
  const filtersAsideRef = useRef<HTMLElement>(null);
  const mobileFiltersSheetRef = useRef<BottomSheetHandle>(null);
  const mobileFiltersScrollRef = useRef<HTMLDivElement>(null);
  const mobileSortSheetRef = useRef<BottomSheetHandle>(null);
  const mobileSortScrollRef = useRef<HTMLDivElement>(null);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const isLoadingMoreRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767.98px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const openMobileFiltersSheet = useCallback(() => {
    setDraftCategories(new Set(selectedCategories));
    setDraftPriceMin(priceMin);
    setDraftPriceMax(priceMax);
    setDraftCustomizableOnly(customizableOnly);
    setMobileFiltersOpen(true);
  }, [selectedCategories, priceMin, priceMax, customizableOnly]);

  const closeMobileFilters = useCallback(() => {
    if (isMobile) {
      mobileFiltersSheetRef.current?.animateClose();
    } else {
      setMobileFiltersOpen(false);
      requestAnimationFrame(() => filtersTriggerRef.current?.focus());
    }
  }, [isMobile]);

  const closeMobileSort = useCallback(() => {
    mobileSortSheetRef.current?.animateClose();
  }, []);

  // Desktop/tablet (<1024px & >=768px) aside drawer focus/escape handling
  useEffect(() => {
    if (!mobileFiltersOpen || isMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const asideEl = filtersAsideRef.current;
    const focusFirst = setTimeout(() => {
      const first = asideEl?.querySelector<HTMLElement>('button, input, [tabindex]:not([tabindex="-1"])');
      first?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMobileFilters();
        return;
      }
      if (e.key === 'Tab' && asideEl) {
        const focusables = Array.from(
          asideEl.querySelectorAll<HTMLElement>(
            'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusFirst);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFiltersOpen, isMobile, closeMobileFilters]);

  // Mobile BottomSheet Escape + body scroll lock
  useEffect(() => {
    if (!isMobile || (!mobileFiltersOpen && !mobileSortOpen)) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (mobileFiltersOpen) closeMobileFilters();
        if (mobileSortOpen) closeMobileSort();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isMobile, mobileFiltersOpen, mobileSortOpen, closeMobileFilters, closeMobileSort]);

  useEffect(() => {
    if (!isSortOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !sortWrapRef.current?.contains(e.target)) {
        setIsSortOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSortOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isSortOpen]);

  // Sync state when URL params change externally
  useEffect(() => {
    const col = searchParams.get('collection');
    setSelectedCollection(col);

    const catParam = searchParams.get('category');
    if (catParam) {
      const list = catParam.split(',').filter(c => CATEGORIES.some(cat => cat.slug === c));
      setSelectedCategories(new Set(list));
    } else {
      setSelectedCategories(new Set());
    }

    setCustomizableOnly(searchParams.get('customizable') === '1');
  }, [searchParams]);

  // Update URL search params cleanly
  const updateUrlParams = useCallback(
    (cats: Set<string>, col: string | null, cust: boolean) => {
      const nextParams = new URLSearchParams();
      if (cats.size > 0) {
        nextParams.set('category', Array.from(cats).join(','));
      }
      if (col) {
        nextParams.set('collection', col);
      }
      if (cust) {
        nextParams.set('customizable', '1');
      }
      setSearchParams(nextParams, { replace: true });
    },
    [setSearchParams]
  );

  // Pills horizontal scroll / gesture drag
  const pillsRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const isDraggingPills = useRef(false);
  const pillsStartX = useRef(0);
  const pillsScrollLeft = useRef(0);
  const hasDraggedPills = useRef(false);

  const updatePillArrows = useCallback(() => {
    const el = pillsRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft < maxScroll - 4 && maxScroll > 4);
  }, []);

  useEffect(() => {
    updatePillArrows();
    const el = pillsRef.current;
    if (!el) return;

    el.addEventListener('scroll', updatePillArrows, { passive: true });
    window.addEventListener('resize', updatePillArrows, { passive: true });
    return () => {
      el.removeEventListener('scroll', updatePillArrows);
      window.removeEventListener('resize', updatePillArrows);
    };
  }, [updatePillArrows]);

  const handlePillScroll = (direction: number) => {
    pillsRef.current?.scrollBy({ left: direction * 280, behavior: 'smooth' });
    setTimeout(updatePillArrows, 320);
  };

  const handlePillPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    isDraggingPills.current = true;
    hasDraggedPills.current = false;
    pillsStartX.current = e.clientX;
    pillsScrollLeft.current = pillsRef.current?.scrollLeft || 0;
  };

  const handlePillPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingPills.current || !pillsRef.current) return;
    const dx = e.clientX - pillsStartX.current;
    if (Math.abs(dx) > 6) {
      hasDraggedPills.current = true;
      pillsRef.current.classList.add('is-dragging');
    }
    pillsRef.current.scrollLeft = pillsScrollLeft.current - dx;
  };

  const handlePillPointerUp = () => {
    if (!isDraggingPills.current) return;
    isDraggingPills.current = false;
    pillsRef.current?.classList.remove('is-dragging');
    setTimeout(() => {
      hasDraggedPills.current = false;
    }, 50);
    updatePillArrows();
  };

  // Filter actions
  const handlePillClick = (catSlug: string, buttonEl?: HTMLElement | null) => {
    if (hasDraggedPills.current) return;
    if (buttonEl) {
      buttonEl.scrollIntoView({
        behavior: isReducedMotion() ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
    if (catSlug === 'all') {
      const next = new Set<string>();
      setSelectedCategories(next);
      setSelectedCollection(null);
      updateUrlParams(next, null, customizableOnly);
    } else {
      const next = new Set<string>([catSlug]);
      setSelectedCategories(next);
      setSelectedCollection(null);
      updateUrlParams(next, null, customizableOnly);
    }
  };

  const handleCategoryCheckboxChange = (slug: string, checked: boolean) => {
    const next = new Set(selectedCategories);
    if (checked) {
      next.add(slug);
    } else {
      next.delete(slug);
    }
    setSelectedCategories(next);
    updateUrlParams(next, selectedCollection, customizableOnly);
  };

  const clearAllFilters = () => {
    const next = new Set<string>();
    setSelectedCategories(next);
    setSelectedCollection(null);
    setCustomizableOnly(false);
    setPriceMin(100);
    setPriceMax(5000);
    updateUrlParams(next, null, false);
  };

  const applyDraftFilters = () => {
    const next = new Set(draftCategories);
    setSelectedCategories(next);
    setPriceMin(draftPriceMin);
    setPriceMax(draftPriceMax);
    setCustomizableOnly(draftCustomizableOnly);
    updateUrlParams(next, selectedCollection, draftCustomizableOnly);
    closeMobileFilters();
  };

  const clearDraftFilters = () => {
    setDraftCategories(new Set());
    setDraftPriceMin(100);
    setDraftPriceMax(5000);
    setDraftCustomizableOnly(false);
  };

  const hasActiveFilters =
    selectedCategories.size > 0 ||
    selectedCollection !== null ||
    customizableOnly ||
    priceMin > 100 ||
    priceMax < 5000;

  const filterPredicate = useCallback(
    (
      product: (typeof PRODUCTS)[number],
      cats: Set<string>,
      col: string | null,
      cust: boolean,
      pMin: number,
      pMax: number
    ) => {
      if (col && col !== 'all' && product.collection !== col) return false;

      if (cats.size > 0) {
        let matchesAny = false;
        for (const catSlug of cats) {
          const catProducts = productsInCategory(catSlug);
          if (catProducts.some(p => p.id === product.id)) {
            matchesAny = true;
            break;
          }
        }
        if (!matchesAny) return false;
      }

      if (cust && !product.customizable) return false;
      if (product.price < pMin) return false;
      if (pMax < 5000 && product.price > pMax) return false;

      return true;
    },
    []
  );

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(product =>
      filterPredicate(product, selectedCategories, selectedCollection, customizableOnly, priceMin, priceMax)
    ).sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'name-asc') return a.name.localeCompare(b.name);
      if (sort === 'bestsellers') {
        const aBest = a.badge === 'Bestseller' ? 0 : a.featured ? 1 : 2;
        const bBest = b.badge === 'Bestseller' ? 0 : b.featured ? 1 : 2;
        return aBest - bBest;
      }
      return 0; // 'newest' preserves original order
    });
  }, [filterPredicate, selectedCollection, selectedCategories, customizableOnly, priceMin, priceMax, sort]);

  const draftFilteredCount = useMemo(() => {
    return PRODUCTS.filter(product =>
      filterPredicate(product, draftCategories, selectedCollection, draftCustomizableOnly, draftPriceMin, draftPriceMax)
    ).length;
  }, [filterPredicate, draftCategories, selectedCollection, draftCustomizableOnly, draftPriceMin, draftPriceMax]);

  // Reset mobile visible count when filters or sort change
  useEffect(() => {
    setVisibleCount(MOBILE_PAGE_SIZE);
    isLoadingMoreRef.current = false;
    setIsLoadingMore(false);
  }, [selectedCollection, selectedCategories, customizableOnly, priceMin, priceMax, sort]);

  // Progressive IntersectionObserver loading on mobile
  const hasMoreMobile = isMobile && visibleCount < filteredProducts.length;
  const displayedProducts = isMobile ? filteredProducts.slice(0, visibleCount) : filteredProducts;

  const loadMoreProducts = useCallback(() => {
    setVisibleCount(prev => Math.min(prev + MOBILE_PAGE_SIZE, filteredProducts.length));
    isLoadingMoreRef.current = false;
    setIsLoadingMore(false);
  }, [filteredProducts.length]);

  useEffect(() => {
    if (!isMobile || !hasMoreMobile || !hasIO) return;
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting && !isLoadingMoreRef.current) {
          if (isReducedMotion()) {
            loadMoreProducts();
          } else {
            isLoadingMoreRef.current = true;
            setIsLoadingMore(true);
            timer = setTimeout(loadMoreProducts, 220);
          }
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [isMobile, hasMoreMobile, hasIO, loadMoreProducts]);

  // Back to top button visibility after scrolling past 2 screens
  useEffect(() => {
    if (!isMobile) {
      setShowBackToTop(false);
      return;
    }
    const onScroll = () => {
      setShowBackToTop(window.scrollY > window.innerHeight * 2);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobile]);

  // Dual handle range slider percentage calculation
  const minPercent = ((priceMin - 100) / (5000 - 100)) * 100;
  const maxPercent = ((priceMax - 100) / (5000 - 100)) * 100;
  const draftMinPercent = ((draftPriceMin - 100) / (5000 - 100)) * 100;
  const draftMaxPercent = ((draftPriceMax - 100) / (5000 - 100)) * 100;

  const activeFilterCount =
    selectedCategories.size +
    (priceMin > 100 || priceMax < 5000 ? 1 : 0) +
    (customizableOnly ? 1 : 0);

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [filteredProducts.length]);

  return (
    <main className="catalogue-main" id="main">
      {/* Top Hero Banner */}
      <section className="catalogue-banner" aria-label="Collections overview">
        <div className="catalogue-banner__inner">
          <div className="catalogue-banner__content">
            <span className="catalogue-banner__eyebrow">EXPLORE OUR</span>
            <h1 className="catalogue-banner__title">Collections</h1>
            <p className="catalogue-banner__desc">
              A curated range of handcrafted gifts, each{' '}
              <br />
              made with care, creativity and a personal touch.
            </p>
          </div>
          <div className="catalogue-banner__media" aria-hidden="true">
            <img src="/assets/hero.png" alt="" className="catalogue-banner__img" />
          </div>
        </div>
      </section>

      {/* Sticky Filter & Toolbar Block on Mobile */}
      <div className="catalogue-sticky-controls">
        {/* Category Pills Filter Bar */}
        <section className="collection-pills-bar" aria-label="Filter by category">
          <div className="container pills-scroll-container">
            <button
              type="button"
              className={`pills-scroll-arrow pills-scroll-arrow--prev ${!canScrollPrev ? 'is-hidden' : ''}`}
              aria-label="Scroll categories left"
              onClick={() => handlePillScroll(-1)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div
              className="collection-pills"
              ref={pillsRef}
              role="radiogroup"
              aria-label="Product categories"
              onPointerDown={handlePillPointerDown}
              onPointerMove={handlePillPointerMove}
              onPointerUp={handlePillPointerUp}
              onPointerCancel={handlePillPointerUp}
            >
              {(() => {
                const activeSlug =
                  selectedCategories.size === 1 && !selectedCollection
                    ? Array.from(selectedCategories)[0]
                    : 'all';
                return (
                  <>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={activeSlug === 'all'}
                      className={`pill ${activeSlug === 'all' ? 'active' : ''}`}
                      onClick={e => handlePillClick('all', e.currentTarget)}
                    >
                      <svg
                        className="pill-icon"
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
                        <rect x="3" y="3" width="7" height="7" rx="1.5" />
                        <rect x="14" y="3" width="7" height="7" rx="1.5" />
                        <rect x="3" y="14" width="7" height="7" rx="1.5" />
                        <rect x="14" y="14" width="7" height="7" rx="1.5" />
                      </svg>
                      <span>All categories</span>
                    </button>
                    {CATEGORIES.map(cat => {
                      const isActive = activeSlug === cat.slug;
                      return (
                        <button
                          key={cat.slug}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          className={`pill ${isActive ? 'active' : ''}`}
                          onClick={e => handlePillClick(cat.slug, e.currentTarget)}
                        >
                          <Icon
                            name={(PILL_ICONS[cat.slug] || 'gift') as any}
                            size={18}
                            strokeWidth={1.8}
                            className="pill-icon"
                          />
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </>
                );
              })()}
            </div>

            <button
              type="button"
              className={`pills-scroll-arrow pills-scroll-arrow--next ${!canScrollNext ? 'is-hidden' : ''}`}
              aria-label="Scroll categories right"
              onClick={() => handlePillScroll(1)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </section>

        {/* Mobile-only Sticky Toolbar (count + Filters & Sort sheet triggers) */}
        <div className="catalogue-mobile-toolbar">
          <span className="catalogue-mobile-count" aria-live="polite">
            {filteredProducts.length === 1 ? '1 Product' : `${filteredProducts.length} Products`}
          </span>

          <div className="catalogue-mobile-actions">
            <button
              ref={mobileFiltersTriggerRef}
              type="button"
              className="catalogue-mobile-btn"
              aria-expanded={mobileFiltersOpen}
              aria-haspopup="dialog"
              onClick={openMobileFiltersSheet}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              <span>
                Filters{activeFilterCount > 0 ? ` · ${activeFilterCount}` : ''}
              </span>
            </button>

            <button
              ref={mobileSortTriggerRef}
              type="button"
              className="catalogue-mobile-btn"
              aria-expanded={mobileSortOpen}
              aria-haspopup="dialog"
              onClick={() => setMobileSortOpen(true)}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18M7 12h10M10 18h4" />
              </svg>
              <span>Sort</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Filters & Products Grid Layout */}
      <div className="catalogue-wrap">
        <div
          className={`filters-sheet-backdrop ${mobileFiltersOpen ? 'is-open' : ''}`}
          aria-hidden="true"
          onClick={closeMobileFilters}
        />

        {/* Left Sticky Filters Sidebar (Bottom sheet below 1024px) */}
        <aside
          ref={filtersAsideRef}
          className={`filters ${mobileFiltersOpen ? 'is-sheet-open' : ''}`}
          id="filtersSheet"
          aria-label="Filters"
        >
          <div className="filters__header">
            <div className="filters__title-group">
              <svg
                className="filters__icon"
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
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              <h2 className="filters__heading">Filters</h2>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                className="filters__clear"
                onClick={clearAllFilters}
              >
                Clear all
              </button>
            )}
          </div>

          {/* Section 1: Price Range Slider */}
          <div className="filter-group">
            <h3 className="filter-group-title">Price Range</h3>
            <div className="range-slider">
              <div className="range-slider__track">
                <div
                  className="range-slider__fill"
                  style={{
                    left: `${minPercent}%`,
                    right: `${100 - maxPercent}%`
                  }}
                />
              </div>
              <input
                type="range"
                className="range-slider__input"
                min="100"
                max="5000"
                step="50"
                value={priceMin}
                aria-label="Minimum price"
                onChange={e => {
                  const val = parseInt(e.target.value, 10);
                  const newMin = Math.min(val, priceMax - 50);
                  setPriceMin(newMin);
                }}
              />
              <input
                type="range"
                className="range-slider__input"
                min="100"
                max="5000"
                step="50"
                value={priceMax}
                aria-label="Maximum price"
                onChange={e => {
                  const val = parseInt(e.target.value, 10);
                  const newMax = Math.max(val, priceMin + 50);
                  setPriceMax(newMax);
                }}
              />
            </div>
            <div className="range-slider__labels">
              <span>₹{inr.format(priceMin)}</span>
              <span>{priceMax >= 5000 ? '₹5,000+' : `₹${inr.format(priceMax)}`}</span>
            </div>
          </div>

          {/* Section 2: Category Filter Checkboxes */}
          <div className="filter-group">
            <h3 className="filter-group-title">Category</h3>
            <div className="filter-checkbox-list">
              {CATEGORIES.map(cat => {
                const count = countInCategory(cat.slug);
                const isChecked = selectedCategories.has(cat.slug);
                return (
                  <label key={cat.slug} className="filter-row">
                    <input
                      type="checkbox"
                      className="filter-checkbox"
                      name="category"
                      value={cat.slug}
                      checked={isChecked}
                      onChange={e => handleCategoryCheckboxChange(cat.slug, e.target.checked)}
                    />
                    <span className="filter-row-label">
                      {cat.label} <span className="filter-row-count">({count})</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="filters__sheet-footer">
            <button
              type="button"
              className="btn btn-outline-burgundy"
              onClick={clearAllFilters}
            >
              Clear all
            </button>
            <button
              type="button"
              className="btn btn-burgundy"
              onClick={closeMobileFilters}
            >
              Apply ({filteredProducts.length})
            </button>
          </div>
        </aside>

        {/* Right Products Grid & Results Section */}
        <section className="catalogue-results" aria-labelledby="resultsCount">
          {/* Results Topbar: Count & Sort Select */}
          <div className="catalogue-results-header">
            <span className="results-count" id="resultsCount">
              {filteredProducts.length === 1
                ? '1 Product'
                : `${filteredProducts.length} Products`}
            </span>

            <div className="catalogue-results-controls">
              <button
                ref={filtersTriggerRef}
                type="button"
                className="mobile-filters-btn"
                aria-expanded={mobileFiltersOpen}
                aria-controls="filtersSheet"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="4" y1="21" x2="4" y2="14" />
                  <line x1="4" y1="10" x2="4" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12" y2="3" />
                  <line x1="20" y1="21" x2="20" y2="16" />
                  <line x1="20" y1="12" x2="20" y2="3" />
                  <line x1="1" y1="14" x2="7" y2="14" />
                  <line x1="9" y1="8" x2="15" y2="8" />
                  <line x1="17" y1="16" x2="23" y2="16" />
                </svg>
                <span>Filters</span>
                {(selectedCategories.size + (priceMin > 100 || priceMax < 5000 ? 1 : 0) + (customizableOnly ? 1 : 0)) > 0 && (
                  <span className="mobile-filters-count">
                    {selectedCategories.size + (priceMin > 100 || priceMax < 5000 ? 1 : 0) + (customizableOnly ? 1 : 0)}
                  </span>
                )}
              </button>

              <div ref={sortWrapRef} className="custom-sort-wrap" id="customSortWrap">
                <button
                  type="button"
                  className="custom-sort-trigger"
                  aria-haspopup="listbox"
                  aria-expanded={isSortOpen}
                  aria-label="Sort products"
                  onClick={() => setIsSortOpen(prev => !prev)}
                >
                  <span className="custom-sort-label">Sort by:</span>
                  <span className="custom-sort-current">{SORT_LABELS[sort]}</span>
                  <svg
                    className="custom-sort-chevron"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                <div
                  className={`custom-sort-dropdown ${isSortOpen ? 'is-open' : ''}`}
                  role="listbox"
                  aria-label="Sort options"
                  aria-hidden={!isSortOpen}
                >
                  {DESKTOP_SORT_OPTIONS.map(key => {
                    const isSelected = sort === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`custom-sort-item ${isSelected ? 'is-selected' : ''}`}
                        role="option"
                        aria-selected={isSelected}
                        tabIndex={isSortOpen ? 0 : -1}
                        onClick={() => {
                          setSort(key);
                          setIsSortOpen(false);
                        }}
                      >
                        <span className="custom-sort-item-text">{SORT_LABELS[key]}</span>
                        {isSelected && (
                          <svg
                            className="custom-sort-item-check"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Product Cards Grid or Empty State */}
          {filteredProducts.length === 0 ? (
            <div className="catalogue-empty" id="catalogueEmpty">
              <div className="catalogue-empty__icon" aria-hidden="true">🌸</div>
              <svg
                className="catalogue-empty__search-icon"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <h3 className="catalogue-empty__title">
                {isMobile ? 'No gifts match those filters' : 'No gifts found'}
              </h3>
              <p className="catalogue-empty__text">
                {isMobile
                  ? 'Try removing a filter or two.'
                  : 'Try adjusting or clearing your filters to see more results.'}
              </p>
              <button
                type="button"
                className="btn btn-burgundy btn-sm catalogue-empty__btn"
                onClick={clearAllFilters}
              >
                {isMobile ? 'Clear filters' : 'Clear All Filters'}
              </button>
            </div>
          ) : (
            <>
              <div className="catalogue-grid" id="catalogueGrid" aria-live="polite">
                {displayedProducts.map((product, index) => (
                  <AnimatedContent
                    key={`${product.id}-${filteredProducts.length}`}
                    className="catalogue-card-anim"
                    distance={66}
                    duration={0.8}
                    delay={(index % 4) * 0.06}
                    threshold={0.08}
                    once={false}
                  >
                    <ProductCard
                      product={product}
                      index={index}
                      variant="catalogue"
                    />
                  </AnimatedContent>
                ))}

                {isMobile && isLoadingMore && (
                  <>
                    <div className="catalogue-skeleton-card" aria-hidden="true">
                      <div className="catalogue-skeleton-card__img" />
                      <div className="catalogue-skeleton-card__body">
                        <div className="catalogue-skeleton-card__line catalogue-skeleton-card__line--title" />
                        <div className="catalogue-skeleton-card__line catalogue-skeleton-card__line--price" />
                      </div>
                    </div>
                    <div className="catalogue-skeleton-card" aria-hidden="true">
                      <div className="catalogue-skeleton-card__img" />
                      <div className="catalogue-skeleton-card__body">
                        <div className="catalogue-skeleton-card__line catalogue-skeleton-card__line--title" />
                        <div className="catalogue-skeleton-card__line catalogue-skeleton-card__line--price" />
                      </div>
                    </div>
                  </>
                )}
              </div>

              {isMobile && hasMoreMobile && (
                hasIO ? (
                  <div ref={loadMoreSentinelRef} className="catalogue-load-sentinel" aria-hidden="true" />
                ) : (
                  <div className="catalogue-show-more-wrap">
                    <button
                      type="button"
                      className="catalogue-show-more-btn"
                      onClick={loadMoreProducts}
                    >
                      Show more
                    </button>
                  </div>
                )
              )}

              {isMobile && !hasMoreMobile && filteredProducts.length > 0 && (
                <p className="catalogue-end-note">
                  <span>You&rsquo;ve seen it all</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </p>
              )}
            </>
          )}
        </section>
      </div>

      {/* Mobile-only Filters BottomSheet */}
      {isMobile && (
        <BottomSheet
          ref={mobileFiltersSheetRef}
          isOpen={mobileFiltersOpen}
          onClose={() => {
            setMobileFiltersOpen(false);
            requestAnimationFrame(() => mobileFiltersTriggerRef.current?.focus());
          }}
          scrollRef={mobileFiltersScrollRef}
          sheetClassName={`catalogue-sheet catalogue-sheet--filters ${mobileFiltersOpen ? 'is-open' : ''}`}
          backdropClassName={`catalogue-sheet-backdrop ${mobileFiltersOpen ? 'is-open' : ''}`}
          dragZoneSelector=".bottom-sheet__handle, .catalogue-sheet__header"
        >
          <div
            className="catalogue-sheet__panel"
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            <div className="catalogue-sheet__header">
              <h2 className="catalogue-sheet__title">Filters</h2>
            </div>

            <div className="catalogue-sheet__body" ref={mobileFiltersScrollRef}>
              <div className="filter-group">
                <h3 className="filter-group-title">Price Range</h3>
                <div className="range-slider">
                  <div className="range-slider__track">
                    <div
                      className="range-slider__fill"
                      style={{
                        left: `${draftMinPercent}%`,
                        right: `${100 - draftMaxPercent}%`
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    className="range-slider__input"
                    min="100"
                    max="5000"
                    step="50"
                    value={draftPriceMin}
                    aria-label="Minimum price"
                    onChange={e => {
                      const val = parseInt(e.target.value, 10);
                      setDraftPriceMin(Math.min(val, draftPriceMax - 50));
                    }}
                  />
                  <input
                    type="range"
                    className="range-slider__input"
                    min="100"
                    max="5000"
                    step="50"
                    value={draftPriceMax}
                    aria-label="Maximum price"
                    onChange={e => {
                      const val = parseInt(e.target.value, 10);
                      setDraftPriceMax(Math.max(val, draftPriceMin + 50));
                    }}
                  />
                </div>
                <div className="range-slider__labels">
                  <span>₹{inr.format(draftPriceMin)}</span>
                  <span>{draftPriceMax >= 5000 ? '₹5,000+' : `₹${inr.format(draftPriceMax)}`}</span>
                </div>
              </div>

              <div className="filter-group">
                <h3 className="filter-group-title">Category</h3>
                <div className="filter-checkbox-list">
                  {CATEGORIES.map(cat => {
                    const count = countInCategory(cat.slug);
                    const isChecked = draftCategories.has(cat.slug);
                    return (
                      <label key={cat.slug} className="filter-row catalogue-sheet__filter-row">
                        <input
                          type="checkbox"
                          className="filter-checkbox"
                          name="mobile-category"
                          value={cat.slug}
                          checked={isChecked}
                          onChange={e => {
                            const next = new Set(draftCategories);
                            if (e.target.checked) {
                              next.add(cat.slug);
                            } else {
                              next.delete(cat.slug);
                            }
                            setDraftCategories(next);
                          }}
                        />
                        <span className="filter-row-label">
                          {cat.label} <span className="filter-row-count">({count})</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="catalogue-sheet__footer">
              <button
                type="button"
                className="catalogue-sheet__clear-btn"
                onClick={clearDraftFilters}
              >
                Clear all
              </button>
              <button
                type="button"
                className="catalogue-sheet__apply-btn"
                onClick={applyDraftFilters}
              >
                Show {draftFilteredCount} {draftFilteredCount === 1 ? 'product' : 'products'}
              </button>
            </div>
          </div>
        </BottomSheet>
      )}

      {/* Mobile-only Sort BottomSheet */}
      {isMobile && (
        <BottomSheet
          ref={mobileSortSheetRef}
          isOpen={mobileSortOpen}
          onClose={() => {
            setMobileSortOpen(false);
            requestAnimationFrame(() => mobileSortTriggerRef.current?.focus());
          }}
          scrollRef={mobileSortScrollRef}
          sheetClassName={`catalogue-sheet catalogue-sheet--sort ${mobileSortOpen ? 'is-open' : ''}`}
          backdropClassName={`catalogue-sheet-backdrop ${mobileSortOpen ? 'is-open' : ''}`}
          dragZoneSelector=".bottom-sheet__handle, .catalogue-sheet__header"
        >
          <div
            className="catalogue-sheet__panel"
            role="dialog"
            aria-modal="true"
            aria-label="Sort products"
          >
            <div className="catalogue-sheet__header">
              <h2 className="catalogue-sheet__title">Sort by</h2>
            </div>

            <div className="catalogue-sheet__body" ref={mobileSortScrollRef}>
              <div className="catalogue-sort-list" role="radiogroup" aria-label="Sort options">
                {MOBILE_SORT_OPTIONS.map(key => {
                  const isSelected = sort === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`catalogue-sort-option ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSort(key);
                        closeMobileSort();
                      }}
                    >
                      <span>{SORT_LABELS[key]}</span>
                      {isSelected && (
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#722F37"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </BottomSheet>
      )}

      {/* Mobile-only Back to Top button */}
      {isMobile && showBackToTop && (
        <button
          type="button"
          className="catalogue-back-to-top"
          aria-label="Back to top"
          onClick={() =>
            window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' })
          }
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      )}

      {/* Global Shared Footer */}
      <Footer />
    </main>
  );
};

export default CollectionsPage;
