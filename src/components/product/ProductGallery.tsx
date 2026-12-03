import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, TouchEvent, WheelEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import ProductImage from '@/components/common/ProductImage';

interface ProductGalleryProps {
  images: string[];
  name: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : ['/images/jeans/pexels-10133274.jpg'];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Mobile pinch-to-zoom state
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartZoom = useRef<number>(1);
  const lastTapTime = useRef<number>(0);

  useEffect(() => {
    setActiveIndex(0);
    setZoom(1);
    setPan({ x: 50, y: 50 });
  }, [safeImages.length, name]);

  const go = useCallback(
    (delta: 1 | -1) => {
      setActiveIndex((curr) => (curr + delta + safeImages.length) % safeImages.length);
      setZoom(1);
      setPan({ x: 50, y: 50 });
    },
    [safeImages.length],
  );

  const adjustZoom = useCallback((delta: number) => {
    setZoom((z) => {
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((z + delta).toFixed(2))));
      if (next === 1) setPan({ x: 50, y: 50 });
      return next;
    });
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 50, y: 50 });
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === '+' || e.key === '=') adjustZoom(0.5);
      if (e.key === '-') adjustZoom(-0.5);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen, go, adjustZoom]);

  const updatePanFromPointer = (clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    setPan({ x, y });
  };

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (zoom > 1) {
      updatePanFromPointer(event.clientX, event.clientY, event.currentTarget);
    }
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    // Allow desktop mouse-wheel zoom smoothly inside viewer
    if (lightboxOpen || zoom > 1 || event.ctrlKey || event.shiftKey) {
      event.preventDefault();
      adjustZoom(event.deltaY < 0 ? 0.35 : -0.35);
    }
  };

  const getTouchDistance = (touches: TouchEvent['touches']) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2) {
      pinchStartDist.current = getTouchDistance(event.touches);
      pinchStartZoom.current = zoom;
    } else if (event.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapTime.current < 280) {
        if (zoom > 1) resetZoom();
        else setZoom(2);
      }
      lastTapTime.current = now;
    }
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2 && pinchStartDist.current) {
      const dist = getTouchDistance(event.touches);
      const scale = dist / pinchStartDist.current;
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((pinchStartZoom.current * scale).toFixed(2))));
      setZoom(next);
    } else if (event.touches.length === 1 && zoom > 1) {
      updatePanFromPointer(event.touches[0].clientX, event.touches[0].clientY, event.currentTarget);
    }
  };

  const handleTouchEnd = () => {
    pinchStartDist.current = null;
  };

  const currentSrc = safeImages[activeIndex];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row-reverse">
        {/* Main Image Stage */}
        <div
          onMouseMove={handleMouseMove}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="group relative aspect-[4/5] flex-1 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 select-none touch-pan-y"
        >
          <div
            onClick={() => (zoom === 1 ? setLightboxOpen(true) : resetZoom())}
            className={`h-full w-full transition-transform duration-200 ease-out ${
              zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: `${pan.x}% ${pan.y}%`,
            }}
          >
            <ProductImage src={currentSrc} alt={`${name} - view ${activeIndex + 1}`} eager className="h-full w-full" />
          </div>

          {/* Prev / Next Overlay Controls */}
          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
                aria-label="Previous product image"
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-900 shadow-md transition hover:bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
                aria-label="Next product image"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-900 shadow-md transition hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Toolbar: Zoom In/Out, Step Angle, Fullscreen */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 rounded-full bg-navy-900/85 px-2.5 py-1.5 text-white backdrop-blur">
              <button
                type="button"
                onClick={() => adjustZoom(-0.5)}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="rounded-full p-1 hover:bg-white/15 disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[2.5rem] text-center text-[11px] font-bold">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => adjustZoom(0.5)}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="rounded-full p-1 hover:bg-white/15 disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Reset zoom"
                  className="rounded-full p-1 hover:bg-white/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {safeImages.length >= 3 && (
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-navy-900 shadow-sm backdrop-blur hover:bg-white"
                >
                  <RotateCw className="h-3.5 w-3.5 text-brass-600" />
                  Next Angle ({activeIndex + 1}/{safeImages.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen image viewer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-navy-900 shadow-sm backdrop-blur hover:bg-white"
              >
                <Expand className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Enlarge</span>
              </button>
            </div>
          </div>
        </div>

        {/* Thumbnails */}
        <div className="flex gap-2.5 overflow-x-auto pb-1 md:w-20 md:flex-col md:overflow-visible md:pb-0">
          {safeImages.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => {
                setActiveIndex(index);
                resetZoom();
              }}
              aria-label={`Show image ${index + 1}`}
              aria-current={index === activeIndex}
              className={`h-20 w-16 flex-none overflow-hidden rounded-xl bg-slate-100 ring-2 transition md:h-24 md:w-20 ${
                index === activeIndex
                  ? 'ring-navy-900 ring-offset-1'
                  : 'ring-slate-200 hover:ring-slate-400'
              }`}
            >
              <ProductImage src={src} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Tip: Click image to open full-screen viewer • Use +/- or pinch to zoom • Drag/move to inspect denim weave
      </p>

      {/* Full-Screen Image Viewer Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} full-screen gallery`}
          className="fixed inset-0 z-50 flex flex-col bg-navy-900/95 text-white backdrop-blur-sm"
        >
          {/* Lightbox Top Bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{name}</p>
              <p className="text-xs text-slate-400">
                Image {activeIndex + 1} of {safeImages.length} • Scroll or pinch to zoom
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => adjustZoom(-0.5)}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="rounded-full bg-white/10 p-2 hover:bg-white/20 disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[3rem] text-center text-xs font-bold">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => adjustZoom(0.5)}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="rounded-full bg-white/10 p-2 hover:bg-white/20 disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetZoom}
                aria-label="Reset zoom"
                className="rounded-full bg-white/10 p-2 hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  resetZoom();
                  setLightboxOpen(false);
                }}
                aria-label="Close full-screen viewer"
                className="ml-2 rounded-full bg-brass-500 p-2 text-white hover:bg-brass-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Stage */}
          <div
            onMouseMove={handleMouseMove}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8"
          >
            <div
              onClick={() => (zoom === 1 ? setZoom(2) : resetZoom())}
              className={`max-h-full max-w-full transition-transform duration-200 ease-out ${
                zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: `${pan.x}% ${pan.y}%`,
              }}
            >
              <img
                src={currentSrc}
                alt={`${name} zoomed`}
                className="max-h-[76vh] w-auto rounded-xl object-contain shadow-2xl"
              />
            </div>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {/* Lightbox Thumbnail Strip */}
          {safeImages.length > 1 && (
            <div className="flex justify-center gap-2 border-t border-white/10 px-4 py-3 overflow-x-auto">
              {safeImages.map((src, idx) => (
                <button
                  key={`${src}-lb-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    resetZoom();
                  }}
                  className={`h-14 w-12 overflow-hidden rounded-lg ring-2 transition ${
                    idx === activeIndex ? 'ring-brass-400' : 'ring-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
