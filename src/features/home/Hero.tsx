import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

interface HeroSlide {
  slug: string;
  label: string;
  alt: string;
  to: string;
  width: number;
  height: number;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    slug: 'penguin-keychain',
    label: 'Penguin keychain',
    alt: 'Crochet penguin keychain with a gold ring',
    to: '/collections?category=keychains',
    width: 959,
    height: 1024
  },
  {
    slug: 'sunflower-keychain',
    label: 'Sunflower keychain',
    alt: 'Crochet sunflower keychain with a pearl strap',
    to: '/collections?category=keychains',
    width: 960,
    height: 1024
  },
  {
    slug: 'bouquet-keychain',
    label: 'Bouquet keychains',
    alt: 'Three crochet flower bouquet keychains: daisy, tulip and sunflower',
    to: '/collections?category=keychains',
    width: 962,
    height: 1024
  }
];

const SLIDE_DURATION_MS = 4500;

export const Hero: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const [slideState, setSlideState] = useState<{
    active: number;
    prev: number | null;
    dir: 1 | -1;
    tick: number;
  }>({ active: 0, prev: null, dir: 1, tick: 0 });

  const [userPaused, setUserPaused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [cooldownPaused, setCooldownPaused] = useState(false);

  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeRef = useRef<{
    startX: number;
    startY: number;
    locked: boolean;
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mqMobile = window.matchMedia('(max-width: 767.98px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMobile = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onReduced = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setIsMobile(mqMobile.matches);
    setReducedMotion(mqReduced.matches);
    mqMobile.addEventListener('change', onMobile);
    mqReduced.addEventListener('change', onReduced);
    return () => {
      mqMobile.removeEventListener('change', onMobile);
      mqReduced.removeEventListener('change', onReduced);
    };
  }, []);

  // Preload slides 2 and 3 after first render on mobile
  useEffect(() => {
    if (!isMobile || typeof window === 'undefined') return;
    const preload = () => {
      HERO_SLIDES.slice(1).forEach(slide => {
        const imgWebp = new Image();
        imgWebp.src = `/images/hero/${slide.slug}.webp`;
        const imgJpg = new Image();
        imgJpg.src = `/images/hero/${slide.slug}.jpg`;
      });
    };
    const timer = setTimeout(preload, 150);
    return () => clearTimeout(timer);
  }, [isMobile]);

  // IntersectionObserver & visibilitychange
  useEffect(() => {
    if (!isMobile) return;
    const el = heroRef.current;
    let io: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([entry]) => {
        setInView(entry.isIntersecting);
      });
      io.observe(el);
    }

    const onVisibility = () => {
      setTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isMobile]);

  const goToSlide = useCallback((nextIndex: number, dir: 1 | -1) => {
    setSlideState(prev => {
      const normalized = ((nextIndex % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
      if (normalized === prev.active) {
        return { ...prev, tick: prev.tick + 1 };
      }
      return {
        active: normalized,
        prev: prev.active,
        dir,
        tick: prev.tick + 1
      };
    });
  }, []);

  const triggerInteractionCooldown = useCallback(() => {
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    setCooldownPaused(true);
    cooldownTimerRef.current = setTimeout(() => {
      cooldownTimerRef.current = null;
      setCooldownPaused(false);
    }, SLIDE_DURATION_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  const isAutoplayActive =
    isMobile && !reducedMotion && !userPaused && !isTouching && inView && tabVisible && !cooldownPaused;

  useEffect(() => {
    if (!isAutoplayActive) return;
    const timer = setInterval(() => {
      goToSlide(slideState.active + 1, 1);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isAutoplayActive, slideState.active, goToSlide]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!isMobile) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button')) return;
    setIsTouching(true);
    swipeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      locked: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const sw = swipeRef.current;
    if (!sw || sw.locked) return;
    const dx = e.clientX - sw.startX;
    const dy = e.clientY - sw.startY;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      sw.locked = true;
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLElement>) => {
    if (!isMobile) return;
    setIsTouching(false);
    const sw = swipeRef.current;
    swipeRef.current = null;
    if (!sw || sw.locked) return;

    const dx = e.clientX - sw.startX;
    const dy = e.clientY - sw.startY;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goToSlide(slideState.active + 1, 1);
      } else {
        goToSlide(slideState.active - 1, -1);
      }
      triggerInteractionCooldown();
    }
  };

  const activeSlide = HERO_SLIDES[slideState.active];

  return (
    <section
      ref={heroRef}
      className="hero"
      id="hero"
      aria-labelledby="hero-title"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
    >
      {/* Mobile-only full-screen product photo slider */}
      <div
        className="hero-mobile-slider"
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured gifts"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === slideState.active;
          const isPrev = idx === slideState.prev;
          let stateClass = 'is-idle';
          if (isActive) {
            stateClass =
              slideState.prev === null
                ? 'is-active'
                : slideState.dir === 1
                  ? 'is-active is-enter-next'
                  : 'is-active is-enter-prev';
          } else if (isPrev) {
            stateClass = slideState.dir === 1 ? 'is-exit-next' : 'is-exit-prev';
          }

          return (
            <div
              key={`${slide.slug}-${isActive || isPrev ? slideState.tick : 'static'}`}
              className={`hero-mobile-slide ${stateClass}`}
              aria-hidden={!isActive}
            >
              <picture>
                <source srcSet={`/images/hero/${slide.slug}.webp`} type="image/webp" />
                <img
                  className={`hero-mobile-slide__img${isActive && !userPaused && !reducedMotion ? ' is-zooming' : ''}`}
                  src={`/images/hero/${slide.slug}.jpg`}
                  alt={slide.alt}
                  width={slide.width}
                  height={slide.height}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  draggable={false}
                />
              </picture>
            </div>
          );
        })}
      </div>

      {/* Mobile-only top and bottom legibility scrims */}
      <div className="hero-mobile-top-scrim" aria-hidden="true" />
      <div className="hero-mobile-bottom-scrim" aria-hidden="true" />

      {/* Vertical Scroll Down Indicator (Desktop/Tablet) */}
      <a
        href="#bestsellers"
        className="hero__scroll hero__scroll-vertical"
        aria-label="Scroll to Bestselling Collection"
      >
        <span className="hero__scroll-text">SCROLL</span>
        <span className="hero__scroll-line" aria-hidden="true" />
        <svg
          className="hero__scroll-arrow"
          width="12"
          height="12"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M7 1v12M2 8l5 5 5-5" />
        </svg>
      </a>

      {/* Desktop/Tablet Hero Background Image */}
      <img
        className="hero__bg"
        src="/assets/hero.png"
        srcSet="/assets/hero-mobile.jpg 800w, /assets/hero.png 1615w"
        sizes="(max-width: 767.98px) 100vw, 85vw"
        alt="Gift box with a burgundy satin ribbon and a Palora monogram tag, beside a candle and flowers"
        width={1615}
        height={868}
        fetchPriority="high"
        onError={e => {
          (e.target as HTMLElement).style.display = 'none';
        }}
      />

      <div className="hero__content">
        {/* Mobile-only product label pill & story-style progress bars */}
        <div className="hero-mobile-controls">
          <Link
            key={activeSlide.slug}
            to={activeSlide.to}
            className="hero-mobile-product-pill"
          >
            {activeSlide.label}
          </Link>

          <div className="hero-mobile-progress-row">
            <div className="hero-mobile-bars">
              {HERO_SLIDES.map((slide, i) => {
                const isBarActive = i === slideState.active;
                const isCompleted = i < slideState.active;
                return (
                  <button
                    key={slide.slug}
                    type="button"
                    className={`hero-mobile-bar${isBarActive ? ' is-active' : ''}${isCompleted ? ' is-completed' : ''}`}
                    aria-label={`Show slide ${i + 1} of 3`}
                    aria-current={isBarActive ? 'true' : undefined}
                    onClick={() => {
                      goToSlide(i, i >= slideState.active ? 1 : -1);
                      triggerInteractionCooldown();
                    }}
                  >
                    <span
                      key={isBarActive ? `fill-${slideState.tick}` : `static-${i}`}
                      className={`hero-mobile-bar__fill${!isAutoplayActive && isBarActive ? ' is-paused' : ''}`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="hero-mobile-pause-btn"
              aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}
              onClick={() => setUserPaused(prev => !prev)}
            >
              {userPaused ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="hero__text-inner">
          <div className="hero__eyebrow-wrap">
            <span className="hero__eyebrow">THOUGHTFUL GIFTS FOR EVERY OCCASION</span>
            <span className="hero__eyebrow-line" aria-hidden="true" />
          </div>
          <h1 className="hero-heading" id="hero-title">
            MAKE EVERY<br />
            MOMENT<br />
            <em>SPECIAL.</em>
          </h1>
          <p className="hero-subtext">
            Customizable, handmade gifts that turn simple moments into lasting memories.
          </p>
          <div className="hero-cta-wrapper">
            <Link className="hero__cta link-arrow" to="/collections">
              <span>EXPLORE OUR COLLECTIONS</span>
              <svg
                width="64"
                height="12"
                viewBox="0 0 64 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M1 6h61M57 1.5 62 6l-5 4.5" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
