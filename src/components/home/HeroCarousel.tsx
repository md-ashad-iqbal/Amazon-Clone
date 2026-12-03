import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/context/StoreSettingsContext';

interface Slide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  ctaLabel: string;
  href: string;
}

const SLIDES: Slide[] = [
  {
    id: 'perfect-fit',
    eyebrow: 'KGN GARMENTS • NEW DELHI DENIM HOUSE',
    title: 'Find Your Perfect Fit.',
    description:
      'Discover premium denim styles designed for everyday comfort and effortless fashion.',
    image: '/images/jeans/wiki-jeans-2.jpg',
    ctaLabel: 'Shop Now',
    href: '/products',
  },
  {
    id: 'wide-baggy',
    eyebrow: 'CONTEMPORARY STREET SILHOUETTES',
    title: 'Wide Leg & Baggy Editions.',
    description:
      'Fluid enzyme-washed cotton denim engineered for relaxed drape and all-day movement.',
    image: '/images/jeans/pexels-37217928.jpg',
    ctaLabel: 'Explore Wide & Baggy',
    href: '/category/wide-leg-jeans',
  },
  {
    id: 'heritage-cuts',
    eyebrow: 'TAILORED EVERYDAY ESSENTIALS',
    title: 'Straight, Bootcut & Slim.',
    description:
      'Crisp indigo, stay-black, and sky-blue washes tailored across sizes 28 to 38.',
    image: '/images/jeans/pexels-10133274.jpg',
    ctaLabel: 'Shop Classic Fits',
    href: '/category/straight-fit-jeans',
  },
];

const AUTOPLAY_MS = 6000;

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { openWhatsApp } = useStoreSettings();

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, index]);

  const go = (direction: 1 | -1) => {
    setIndex((current) => (current + direction + SLIDES.length) % SLIDES.length);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="KGN GARMENTS Featured Denim"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative h-[380px] overflow-hidden rounded-3xl bg-navy-900 shadow-lift sm:h-[440px] md:h-[500px]"
    >
      {SLIDES.map((slide, slideIndex) => {
        const active = slideIndex === index;
        return (
          <div
            key={slide.id}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-700 ${
              active ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              loading={slideIndex === 0 ? 'eager' : 'lazy'}
              className={`h-full w-full object-cover object-center transition-transform duration-[7000ms] ease-out ${
                active ? 'scale-105' : 'scale-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-900/95 via-navy-900/70 to-navy-900/20" />
            <div className="absolute inset-0 flex items-center px-6 sm:px-12 md:px-16">
              <div className="max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brass-400 sm:text-xs">
                  {slide.eyebrow}
                </p>
                <h1 className="mt-3 font-serif text-3xl font-bold leading-[1.1] text-white sm:text-5xl md:text-6xl">
                  {slide.title}
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200 md:text-base">
                  {slide.description}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to={slide.href}
                    tabIndex={active ? 0 : -1}
                    className="btn-accent px-6 py-3 text-sm font-bold shadow-lift"
                  >
                    {slide.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    tabIndex={active ? 0 : -1}
                    onClick={() =>
                      openWhatsApp({
                        message:
                          'Hello KGN GARMENTS, I saw your homepage collection and would like help finding my jeans fit.',
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                  >
                    <MessageCircle className="h-4 w-4 text-[#4ADE80]" />
                    Order on WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-900 opacity-85 shadow-md transition hover:bg-white hover:opacity-100 md:left-5"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-900 opacity-85 shadow-md transition hover:bg-white hover:opacity-100 md:right-5"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2">
        {SLIDES.map((slide, slideIndex) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setIndex(slideIndex)}
            aria-label={`Show slide ${slideIndex + 1}`}
            aria-current={slideIndex === index}
            className={`h-2 rounded-full transition-all ${
              slideIndex === index ? 'w-8 bg-brass-400' : 'w-2 bg-white/60 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
