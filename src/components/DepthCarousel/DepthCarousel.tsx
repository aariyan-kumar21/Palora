import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { CATEGORIES } from '../../data/categories';
import { countInCategory } from '../../data/products';
import { Icon } from '../Icon/Icon';
import './DepthCarousel.css';

const PALETTES = [
  'linear-gradient(135deg, #F6D3D9 0%, #E8A8B4 100%)',
  'linear-gradient(135deg, #F2CAD2 0%, #DF9EA9 100%)',
  'linear-gradient(135deg, #EFC1CB 0%, #D894A0 100%)',
  'linear-gradient(135deg, #EDB8C3 0%, #D08996 100%)',
  'linear-gradient(135deg, #EAAFB8 0%, #C87E8C 100%)'
];

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export interface DepthCarouselProps {
  cardWidth?: number;
  cardHeight?: number;
  radius?: number;
  tint?: string;
  depth?: number;
  spread?: number;
  tilt?: number;
  tiltDirection?: 'left' | 'right';
  perspective?: number;
  visibleCards?: number;
  falloff?: number;
  blur?: number;
  duration?: number;
  ease?: string;
  autoplay?: boolean;
  autoplayDelay?: number;
  loop?: boolean;
  showIndicators?: boolean;
  className?: string;
}

export const DepthCarousel: React.FC<DepthCarouselProps> = ({
  cardWidth = 350,
  cardHeight = 460,
  radius = 18,
  tint = '#3A1018',
  depth = 150,
  spread = 225,
  tilt = 16,
  tiltDirection = 'right',
  perspective = 1500,
  visibleCards = 3,
  falloff = 0.2,
  blur = 4,
  duration = 700,
  ease = 'power3.out',
  autoplay = true,
  autoplayDelay = 3200,
  loop = true,
  showIndicators = true,
  className = ''
}) => {
  const navigate = useNavigate();

  const data = useMemo(
    () =>
      CATEGORIES.map((cat, idx) => {
        const count = countInCategory(cat.slug);
        return {
          ...cat,
          image: `/assets/categories/${cat.slug}.jpg`,
          countText: count === 1 ? '1 PIECE' : `${count} PIECES`,
          bgGrad: PALETTES[idx % PALETTES.length]
        };
      }),
    []
  );
  const count = data.length;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const overlayRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

  const posRef = useRef(0);
  const focusRef = useRef(0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const scaleRef = useRef(1);
  const cfgRef = useRef({
    count,
    depth,
    spread,
    tilt,
    tiltDirection,
    visibleCards,
    falloff,
    blur,
    duration,
    ease,
    loop,
    cardWidth,
    autoplayDelay
  });

  const dragRef = useRef<{
    x: number;
    y: number;
    startPos: number;
    lastX: number;
    lastT: number;
    startT: number;
    v: number;
    moved: boolean;
    id: number;
  } | null>(null);
  const lastSwipeAtRef = useRef(0);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reducedRef = useRef(false);

  const [active, setActive] = useState(0);

  cfgRef.current = {
    count,
    depth,
    spread,
    tilt,
    tiltDirection,
    visibleCards,
    falloff,
    blur,
    duration,
    ease,
    loop,
    cardWidth,
    autoplayDelay
  };

  const layout = useCallback((pos: number) => {
    const cfg = cfgRef.current;
    const n = cfg.count;
    if (!n) return;

    if (isMobileRef.current) {
      const center = Math.round(pos);
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let d = i - center;
        if (cfg.loop && n > 1) {
          d = ((d % n) + n) % n;
          if (d > n / 2) d -= n;
        }

        const absD = Math.abs(d);
        const sign = d < 0 ? -1 : 1;

        if (absD === 0) {
          el.style.transform =
            'translate(-50%, -50%) translateX(0%) translateY(0%) scale(1) rotateY(0deg)';
          el.style.zIndex = '5';
          el.style.filter = 'blur(0px) brightness(1)';
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        } else if (absD === 1) {
          el.style.transform = `translate(-50%, -50%) translateX(${sign * 58}%) translateY(4%) scale(0.86) rotateY(${-sign * 28}deg)`;
          el.style.zIndex = '4';
          el.style.filter = 'blur(1.5px) brightness(0.75)';
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        } else if (absD === 2) {
          el.style.transform = `translate(-50%, -50%) translateX(${sign * 95}%) translateY(8%) scale(0.74) rotateY(${-sign * 38}deg)`;
          el.style.zIndex = '3';
          el.style.filter = 'blur(3px) brightness(0.55)';
          el.style.opacity = '0.7';
          el.style.pointerEvents = 'auto';
        } else {
          el.style.transform = `translate(-50%, -50%) translateX(${sign * 110}%) translateY(8%) scale(0.68) rotateY(${-sign * 38}deg)`;
          el.style.zIndex = '1';
          el.style.filter = 'blur(3px) brightness(0.55)';
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }

        const ov = overlayRefs.current[i];
        if (ov) ov.style.opacity = '';
      }
      return;
    }

    const dir = cfg.tiltDirection === 'left' ? -1 : 1;
    const sc = scaleRef.current;

    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let d = i - pos;
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }

      const az = Math.abs(d);
      const shown = az <= cfg.visibleCards + 0.8;

      const tz = -cfg.depth * az;
      const tx = dir * cfg.spread * d;
      const ry = -dir * cfg.tilt * clamp(d, -1, 1);

      let opacity = 1;
      if (az > cfg.visibleCards) {
        opacity = Math.max(0, 1 - (az - cfg.visibleCards) * 1.25);
      } else {
        opacity = Math.max(0.35, 1 - az * 0.16);
      }
      if (!shown) opacity = 0;

      const brightness = Math.max(0.45, 1 - az * cfg.falloff * 0.65);
      const blurPx =
        cfg.blur > 0 ? Math.min(cfg.blur, (az / Math.max(1, cfg.visibleCards)) * cfg.blur) : 0;
      const zi = Math.round(2000 - az * 20);

      el.style.transform = `translate(-50%, -50%) scale(${sc}) translateX(${tx.toFixed(
        2
      )}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)`;
      el.style.zIndex = String(zi);
      el.style.pointerEvents = shown && opacity > 0.05 ? 'auto' : 'none';

      const ov = overlayRefs.current[i];
      if (ov) ov.style.opacity = clamp(az * cfg.falloff * 0.7, 0, 0.55).toFixed(3);
    }
  }, []);

  const tweenTo = useCallback(
    (target: number, animate: boolean) => {
      tweenRef.current?.kill();
      const cfg = cfgRef.current;
      const proxy = { p: posRef.current };
      const dur = animate && !reducedRef.current ? cfg.duration / 1000 : 0;
      tweenRef.current = gsap.to(proxy, {
        p: target,
        duration: dur,
        ease: cfg.ease,
        onUpdate: () => {
          posRef.current = proxy.p;
          layout(proxy.p);
        },
        onComplete: () => {
          const n = cfg.count;
          if (n > 0) posRef.current = ((posRef.current % n) + n) % n;
          layout(posRef.current);
        }
      });
    },
    [layout]
  );

  const setFocus = useCallback(
    (rawIndex: number, animate = true) => {
      const cfg = cfgRef.current;
      const n = cfg.count;
      if (!n) return;
      const idx = cfg.loop ? ((rawIndex % n) + n) % n : clamp(rawIndex, 0, n - 1);

      if (isMobileRef.current) {
        posRef.current = idx;
        focusRef.current = idx;
        setActive(idx);
        layout(idx);
        return;
      }

      let delta = idx - posRef.current;
      if (cfg.loop && n > 1) {
        delta = ((delta % n) + n) % n;
        if (delta > n / 2) delta -= n;
      }
      tweenTo(posRef.current + delta, animate);
      if (idx !== focusRef.current) {
        focusRef.current = idx;
        setActive(idx);
      }
    },
    [tweenTo]
  );

  const navigateBy = useCallback((step: number) => setFocus(focusRef.current + step, true), [setFocus]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767.98px)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    tweenRef.current?.kill();
    if (isMobile) {
      posRef.current = focusRef.current;
    }
    layout(posRef.current);
  }, [isMobile, layout]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(entries => {
      if (isMobileRef.current) return;
      const w = entries[0].contentRect.width;
      const cfg = cfgRef.current;
      const needed = cfg.cardWidth + Math.abs(cfg.spread) * 2.5 + 120;
      scaleRef.current = clamp(w / needed, 0.55, 1);
      layout(posRef.current);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [layout]);

  // Smooth horizontal wheel / trackpad gesture scrolling (without hijacking normal vertical page scroll)
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (isMobileRef.current) return;
      const cfg = cfgRef.current;
      if (cfg.count < 2) return;
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!isHorizontal) return;
      e.preventDefault();
      tweenRef.current?.kill();
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = e.deltaMode === 1 ? raw * 24 : raw;
      const step = clamp(delta / (cfg.cardWidth * 0.9), -0.6, 0.6);
      posRef.current += step;
      layout(posRef.current);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = setTimeout(() => setFocus(Math.round(posRef.current), true), 130);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    };
  }, [layout, setFocus]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const cfg = cfgRef.current;
    if (cfg.count < 2 || e.button !== 0) return;
    if (isMobileRef.current) {
      const now = performance.now();
      dragRef.current = {
        x: e.clientX,
        y: e.clientY,
        startPos: posRef.current,
        lastX: e.clientX,
        lastT: now,
        startT: now,
        v: 0,
        moved: false,
        id: e.pointerId
      };
      return;
    }
    tweenRef.current?.kill();
    const now = performance.now();
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPos: posRef.current,
      lastX: e.clientX,
      lastT: now,
      startT: now,
      v: 0,
      moved: false,
      id: e.pointerId
    };
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      if (isMobileRef.current) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          drag.moved = true;
        }
        return;
      }
      const cfg = cfgRef.current;
      const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true;
        try {
          rootRef.current?.setPointerCapture(drag.id);
        } catch (_) { }
      }
      if (!drag.moved) return;
      const now = performance.now();
      const dt = Math.max(now - drag.lastT, 1);
      drag.v = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;
      posRef.current = drag.startPos - dx / stepPx;
      layout(posRef.current);
    },
    [layout]
  );

  const onPointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;

      if (isMobileRef.current) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        const dt = Math.max(performance.now() - drag.startT, 1);
        const vx = dx / dt;
        dragRef.current = null;
        if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) >= 40 || (Math.abs(dx) >= 18 && Math.abs(vx) > 0.35))) {
          lastSwipeAtRef.current = performance.now();
          navigateBy(dx < 0 ? 1 : -1);
        }
        return;
      }

      const wasMoved = drag.moved;
      if (wasMoved) {
        try {
          rootRef.current?.releasePointerCapture(drag.id);
        } catch (_) { }
      }
      dragRef.current = null;
      if (!wasMoved) return;
      const cfg = cfgRef.current;
      const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
      const projected = posRef.current - (drag.v * 180) / stepPx;
      setFocus(Math.round(projected), true);
    },
    [navigateBy, setFocus]
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateBy(1);
      }
    },
    [navigateBy]
  );

  const onCardClick = useCallback(
    (index: number, slug: string) => {
      if (dragRef.current?.moved) return;
      if (focusRef.current === index) {
        navigate(`/collections?category=${slug}`);
      } else {
        setFocus(index, true);
      }
    },
    [navigate, setFocus]
  );

  useEffect(() => {
    reducedRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!autoplay || isMobile || reducedRef.current || count < 2) return;
    const root = rootRef.current;
    const wrap = root?.parentElement;
    let hovered = false;
    let focused = false;
    let inView = true;

    let io: IntersectionObserver | null = null;
    if (wrap && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
      });
      io.observe(wrap);
    }

    const stop = () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    };
    const start = () => {
      stop();
      autoTimerRef.current = setInterval(() => {
        if (!hovered && !focused && inView) navigateBy(1);
      }, Math.max(cfgRef.current.autoplayDelay, 600));
    };
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = () => {
      focused = false;
    };
    wrap?.addEventListener('mouseenter', onEnter);
    wrap?.addEventListener('mouseleave', onLeave);
    wrap?.addEventListener('focusin', onFocusIn);
    wrap?.addEventListener('focusout', onFocusOut);
    start();
    return () => {
      stop();
      io?.disconnect();
      wrap?.removeEventListener('mouseenter', onEnter);
      wrap?.removeEventListener('mouseleave', onLeave);
      wrap?.removeEventListener('focusin', onFocusIn);
      wrap?.removeEventListener('focusout', onFocusOut);
    };
  }, [autoplay, autoplayDelay, count, isMobile, navigateBy]);

  useEffect(() => {
    layout(posRef.current);
  }, [layout, depth, spread, tilt, tiltDirection, visibleCards, falloff, blur, cardWidth, cardHeight, radius, count]);

  useEffect(
    () => () => {
      tweenRef.current?.kill();
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    },
    []
  );

  return (
    <div className={`rb-depth-carousel-wrap ${className}`.trim()}>
      <div
        ref={rootRef}
        className="rb-depth-carousel"
        style={{ '--dc-perspective': `${perspective}px` } as React.CSSProperties}
        role="region"
        aria-roledescription="carousel"
        aria-label="Gift categories"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      >
        <div className="rb-depth-carousel__stage" ref={stageRef}>
          {data.map((cat, i) => {
            const isCardActive = active === i;
            return (
              <Link
                key={cat.slug}
                to={`/collections?category=${cat.slug}`}
                draggable={false}
                className={`rb-depth-carousel__card depth-card ${isCardActive ? 'is-active' : ''}`}
                ref={el => {
                  cardRefs.current[i] = el;
                }}
                style={isMobile ? undefined : { width: cardWidth, height: cardHeight, borderRadius: radius }}
                aria-roledescription="slide"
                aria-label={`${cat.label}, ${cat.countText.toLowerCase()}`}
                aria-hidden={!isCardActive}
                tabIndex={isCardActive ? 0 : -1}
                onClick={e => {
                  if (performance.now() - lastSwipeAtRef.current < 250) {
                    e.preventDefault();
                    return;
                  }
                  if (!isMobile) {
                    e.preventDefault();
                    onCardClick(i, cat.slug);
                    return;
                  }
                  if (!isCardActive) {
                    e.preventDefault();
                    setFocus(i, true);
                  }
                }}
              >
                <div className="depth-card__placeholder" style={{ background: cat.bgGrad }}>
                  <div className="depth-card__faint-icon">
                    <Icon name={(cat.icon as any) || 'gift'} size={96} strokeWidth={1.2} />
                  </div>
                </div>
                <img
                  className="rb-depth-carousel__img"
                  src={cat.image}
                  alt={cat.label}
                  loading="lazy"
                  draggable={false}
                  onError={e => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div className="depth-card__overlay" />
                <span
                  className="rb-depth-carousel__tint"
                  ref={el => {
                    overlayRefs.current[i] = el;
                  }}
                  style={{ background: tint }}
                />
                <div className="depth-card__content">
                  <span className="depth-card__count">{cat.countText}</span>
                  <h3 className="depth-card__title">{cat.label}</h3>
                  <span className="depth-card__explore">
                    EXPLORE
                    <svg
                      width="18"
                      height="10"
                      viewBox="0 0 18 10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M1 5h16M12 1l5 4-5 4" />
                    </svg>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {showIndicators && count > 1 && (
        <div className="rb-depth-carousel__dots" role="tablist" aria-label="Category slides">
          {data.map((cat, i) => (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={`Go to slide ${i + 1}`}
              className={`rb-depth-carousel__dot${active === i ? ' is-active' : ''}`}
              onClick={() => setFocus(i, true)}
            />
          ))}
        </div>
      )}

      {/* Footer Link */}
      <div className="depth__footer">
        <Link className="link-arrow link-arrow--cream" to="/collections">
          View all products
          <svg
            width="18"
            height="12"
            viewBox="0 0 18 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M1 6h14M11 1.5 15.5 6 11 10.5" />
          </svg>
        </Link>
      </div>

      {/* Accessibility live region */}
      <div className="sr-only depth__announcer" aria-live="polite">
        {data[active]?.label}, {active + 1} of {count}
      </div>
    </div>
  );
};

export default DepthCarousel;
