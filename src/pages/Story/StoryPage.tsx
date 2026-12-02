import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../../components/Footer/Footer';
import { AnimatedContent } from '../../components/AnimatedContent/AnimatedContent';
import { Icon } from '../../components/Icon/Icon';
import { usePageMeta } from '../../hooks/usePageMeta';
import { hasWhatsApp, waLink } from '../../data/config';
import '../../styles/pages.css';
import '../../styles/story.css';

const STORY_STRIP_PHOTOS = [
  {
    slug: 'penguin-keychain',
    alt: 'Crochet penguin keychain with a gold ring',
    caption: 'Penguin keychain',
    width: 959,
    height: 1024
  },
  {
    slug: 'sunflower-keychain',
    alt: 'Crochet sunflower keychain with a pearl strap',
    caption: 'Sunflower keychain',
    width: 960,
    height: 1024
  },
  {
    slug: 'bouquet-keychain',
    alt: 'Crochet bouquet keychains in daisy, tulip and sunflower styles',
    caption: 'Bouquet keychains',
    width: 962,
    height: 1024
  }
];

const STORY_TIMELINE_STEPS = [
  {
    num: '1',
    title: 'Made to order',
    body: 'Made after you order, just for you.'
  },
  {
    num: '2',
    title: 'Made by hand',
    body: 'Crafted with care, one stitch at a time.'
  },
  {
    num: '3',
    title: 'Made personal',
    body: 'Your name, message or colour, agreed on WhatsApp.'
  }
];

const STORY_BELIEFS = [
  {
    icon: 'leaf',
    title: 'Handmade with care',
    body: 'Every piece is crafted by hand, with time and attention.'
  },
  {
    icon: 'heart',
    title: 'Personal, always',
    body: 'Names, messages and colours turn a gift into your gift.'
  },
  {
    icon: 'gift',
    title: 'Thoughtful details',
    body: 'The small touches are the ones people remember.'
  },
  {
    icon: 'flower',
    title: 'Made to be cherished',
    body: 'We make things to be kept, displayed and remembered.'
  }
];

export const StoryPage: React.FC = () => {
  usePageMeta(
    'Our Story | Palora',
    'Palora is a handmade gifting brand built on one simple idea: the best gifts feel personal. Learn why we make what we make and how each piece comes to life.',
    'story'
  );

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );
  const [timelineVisible, setTimelineVisible] = useState(false);
  const [expandedBelief, setExpandedBelief] = useState<number | null>(null);
  const timelineRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767.98px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    const el = timelineRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setTimelineVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setTimelineVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isMobile]);

  if (isMobile) {
    return (
      <main id="main" className="story-mobile-main">
        {/* 1. Full-bleed Hero */}
        <section className="story-mobile-hero" aria-label="Our Story">
          <picture className="story-mobile-hero__media">
            <source srcSet="/images/hero/bouquet-keychain.webp" type="image/webp" />
            <img
              src="/images/hero/bouquet-keychain.jpg"
              alt="Crochet bouquet keychains in daisy, tulip and sunflower styles"
              className="story-mobile-hero__img"
              width={962}
              height={1024}
              loading="eager"
              fetchPriority="high"
            />
          </picture>
          <div className="story-mobile-hero__overlay" aria-hidden="true" />
          <div className="story-mobile-hero__content">
            <div className="story-mobile-hero__eyebrow-row">
              <span className="story-mobile-hero__eyebrow">OUR STORY</span>
              <span className="story-mobile-hero__hairline" aria-hidden="true" />
            </div>
            <h1 className="story-mobile-hero__title">
              Made by hand,<br />
              <em>given with love.</em>
            </h1>
            <p className="story-mobile-hero__subline">Gifts that feel personal.</p>
          </div>
        </section>

        {/* 2. One-line statement */}
        <section className="story-mobile-quote-sec" aria-label="Founder note">
          <div className="story-mobile-quote-line" aria-hidden="true" />
          <blockquote className="story-mobile-quote">
            &ldquo;A gift isn&rsquo;t about the gift. It&rsquo;s about the moment, the person, and the small detail that says you thought of them.&rdquo;
          </blockquote>
          <p className="story-mobile-signature">&mdash; [MAKER NAME], FOUNDER</p>
        </section>

        {/* 3. Photo strip */}
        <section className="story-mobile-strip-sec" aria-label="Handmade keepsake gallery">
          <div className="story-mobile-strip">
            {STORY_STRIP_PHOTOS.map(photo => (
              <figure key={photo.slug} className="story-mobile-strip__card">
                <picture>
                  <source srcSet={`/images/hero/${photo.slug}.webp`} type="image/webp" />
                  <img
                    src={`/images/hero/${photo.slug}.jpg`}
                    alt={photo.alt}
                    className="story-mobile-strip__img"
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <figcaption className="story-mobile-strip__caption">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 4. Compact timeline */}
        <section className="story-mobile-timeline-sec" aria-labelledby="story-process-heading">
          <h2 id="story-process-heading" className="story-mobile-heading">
            How each piece comes to life
          </h2>
          <ol
            ref={timelineRef}
            className={`story-mobile-timeline ${timelineVisible ? 'is-visible' : ''}`}
          >
            {STORY_TIMELINE_STEPS.map(step => (
              <li key={step.num} className="story-mobile-timeline__step">
                <span className="story-mobile-timeline__num" aria-hidden="true">
                  {step.num}
                </span>
                <div className="story-mobile-timeline__content">
                  <h3 className="story-mobile-timeline__title">{step.title}</h3>
                  <p className="story-mobile-timeline__body">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 5. 2x2 interactive beliefs grid */}
        <section className="story-mobile-beliefs-sec" aria-labelledby="story-beliefs-heading">
          <h2 id="story-beliefs-heading" className="story-mobile-heading">
            What we believe
          </h2>
          <div className="story-mobile-beliefs-grid">
            {STORY_BELIEFS.map((belief, idx) => {
              const isExpanded = expandedBelief === idx;
              return (
                <button
                  key={belief.title}
                  type="button"
                  className={`story-mobile-belief-tile ${isExpanded ? 'is-expanded' : ''}`}
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedBelief(prev => (prev === idx ? null : idx))}
                >
                  <span className="story-mobile-belief-tile__icon" aria-hidden="true">
                    <Icon name={belief.icon as any} size={28} strokeWidth={1.5} />
                  </span>
                  <span className="story-mobile-belief-tile__text">
                    <span className="story-mobile-belief-tile__title">{belief.title}</span>
                    {isExpanded && (
                      <span className="story-mobile-belief-tile__body">{belief.body}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 6. Closing CTA card */}
        <section className="story-mobile-cta-sec" aria-label="Find your gift">
          <div className="story-mobile-cta-card">
            <h2 className="story-mobile-cta-card__heading">Have something special in mind?</h2>
            <p className="story-mobile-cta-card__sub">
              Tell us the moment. We&rsquo;ll help you find or create the perfect gift.
            </p>
            <div className="story-mobile-cta-card__actions">
              <Link to="/collections" className="story-mobile-cta-btn story-mobile-cta-btn--primary">
                Explore Collections
              </Link>
              {hasWhatsApp() && (
                <a
                  href={waLink('Hi Palora! I have a gift in mind.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="story-mobile-cta-btn story-mobile-cta-btn--secondary"
                >
                  <Icon name="whatsapp" size={20} strokeWidth={1.7} />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Global Shared Footer */}
        <Footer />
      </main>
    );
  }

  return (
    <main id="main">
      {/* Top Hero Banner */}
      <section className="page-banner" aria-label="Our Story">
        <div className="container page-banner__inner">
          <div className="page-banner__content">
            <span className="page-banner__eyebrow">OUR STORY</span>
            <h1 className="page-banner__heading">Made by Hand, Given with Love</h1>
            <p className="page-banner__subtext">
              Palora is a handmade gifting brand built on one simple idea: the best gifts feel personal.
            </p>
          </div>
          <div className="page-banner__media" aria-hidden="true">
            <img src="/assets/hero.png" alt="" className="page-banner__img" />
          </div>
        </div>
      </section>

      {/* Section 1: Why we make what we make */}
      <section className="page-section story-why" aria-labelledby="story-why-heading">
        <div className="container">
          <div className="story-why-grid">
            <div className="story-why-content page-copy">
              <h2 id="story-why-heading" className="story-section-title">
                Why we make what we make
              </h2>
              <AnimatedContent distance={63} duration={0.8} stagger={0.08} threshold={0.1} once={false}>
                <p>
                  Gifts are never really about the gift. They are about the moment, the person, and the small detail that shows you were thinking of them.
                </p>
                <p>
                  That is what we make at Palora: handmade pieces designed to be made personal, so that what you give carries a name, a message or a memory only you know.
                </p>
                <p>
                  From keychains and photo frames to bouquets, hampers and cards, every piece begins as an idea for a particular moment: a birthday, an anniversary, a festival, or no reason at all.
                </p>
              </AnimatedContent>
            </div>
            <div className="story-media-placeholder">
              <div className="story-media-watermark" aria-hidden="true">
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <img
                src="/assets/story/story-1.jpg"
                alt=""
                className="story-media-img"
                onError={e => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: How each piece comes to life */}
      <section className="page-section story-process" aria-labelledby="story-process-heading">
        <div className="container">
          <div className="story-process-header">
            <h2 id="story-process-heading" className="story-section-title title-lined">
              How each piece comes to life
            </h2>
          </div>
          <AnimatedContent className="story-process-grid" distance={66} duration={0.8} stagger={0.1} threshold={0.1} once={false}>
            <div className="story-process-card">
              <span className="story-process-num">01</span>
              <h3 className="story-process-card-title">Made to order</h3>
              <p className="story-process-card-body">
                Your piece is made after you place your order, so it can be made just for you.
              </p>
            </div>
            <div className="story-process-card">
              <span className="story-process-num">02</span>
              <h3 className="story-process-card-title">Made by hand</h3>
              <p className="story-process-card-body">
                Each piece is crafted by hand, with attention to the small details that make a gift feel cared for.
              </p>
            </div>
            <div className="story-process-card">
              <span className="story-process-num">03</span>
              <h3 className="story-process-card-title">Made personal</h3>
              <p className="story-process-card-body">
                Add a name, a message or a colour preference. We work with you on WhatsApp so every detail is right before we begin.
              </p>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* Section 3: What we believe */}
      <section className="page-section story-beliefs" aria-labelledby="story-beliefs-heading">
        <div className="container">
          <div className="story-beliefs-header">
            <h2 id="story-beliefs-heading" className="story-section-title title-lined">
              What we believe
            </h2>
          </div>
          <AnimatedContent className="story-beliefs-grid" distance={66} duration={0.8} stagger={0.08} threshold={0.1} once={false}>
            <div className="story-belief-card">
              <div className="story-belief-icon-box" aria-hidden="true">
                <Icon name="leaf" size={26} strokeWidth={1.5} />
              </div>
              <h3 className="story-belief-card-title">Handmade with care</h3>
              <p className="story-belief-card-body">Every piece is crafted by hand, with time and attention.</p>
            </div>

            <div className="story-belief-card">
              <div className="story-belief-icon-box" aria-hidden="true">
                <Icon name="heart" size={26} strokeWidth={1.5} />
              </div>
              <h3 className="story-belief-card-title">Personal, always</h3>
              <p className="story-belief-card-body">Names, messages and colours turn a gift into your gift.</p>
            </div>

            <div className="story-belief-card">
              <div className="story-belief-icon-box" aria-hidden="true">
                <Icon name="gift" size={26} strokeWidth={1.5} />
              </div>
              <h3 className="story-belief-card-title">Thoughtful details</h3>
              <p className="story-belief-card-body">The small touches are the ones people remember.</p>
            </div>

            <div className="story-belief-card">
              <div className="story-belief-icon-box" aria-hidden="true">
                <Icon name="flower" size={26} strokeWidth={1.5} />
              </div>
              <h3 className="story-belief-card-title">Made to be cherished</h3>
              <p className="story-belief-card-body">We make things to be kept, displayed and remembered.</p>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* CTA Band Section */}
      <section className="page-section story-cta" aria-label="Find your gift">
        <div className="container">
          <div className="cta-band">
            <h2 className="cta-band__heading">Have something special in mind?</h2>
            <AnimatedContent distance={60} duration={0.75} stagger={0.08} threshold={0.1} once={false}>
              <p className="cta-band__text">
                Tell us about the moment, and we will help you find or create the perfect gift.
              </p>
              <div className="cta-band__actions" id="storyCtaActions">
                <Link to="/collections" className="btn btn-burgundy">
                  Explore Collections
                </Link>
                {hasWhatsApp() && (
                  <a
                    href={waLink('Hi Palora! I have a gift in mind.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-burgundy"
                  >
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* Global Shared Footer */}
      <Footer />
    </main>
  );
};

export default StoryPage;
