import React, { useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Expand, MapPin, MoveHorizontal, X } from 'lucide-react';
import type { PreweddingPhoto } from '../../types/invitation';
import { GujaratiMotifSvg } from '../kankotri/GujaratiMotifs';

interface Props {
  photos: PreweddingPhoto[];
  coupleLabel: string;
}

export const PreweddingGallerySection: React.FC<Props> = ({ photos, coupleLabel }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );
  const [runwayMinHeight, setRunwayMinHeight] = useState<number | undefined>(undefined);

  const safePhotos = photos.length > 0 ? photos : [];

  // Gesture state refs (works seamlessly for mobile touch swipe and desktop drag)
  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    decided: 'none' | 'h' | 'v';
    lastDx: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    decided: 'none',
    lastDx: 0,
  });
  const suppressClickRef = useRef(false);
  const lightboxTouchStartX = useRef<number | null>(null);
  const lastScrollStepRef = useRef(0);

  // Track responsive mobile vs tablet/desktop breakpoint
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Clamp activeIndex if photos array shrinks via live JSON update
  useEffect(() => {
    setActiveIndex((prev) =>
      safePhotos.length === 0 ? 0 : Math.min(prev, safePhotos.length - 1),
    );
  }, [safePhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null || safePhotos.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : Math.min(safePhotos.length - 1, i + 1)));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, safePhotos.length]);

  // Pure CSS sticky runway sizing + scroll progress mapping (never uses fixed pinning, so it never overlaps above/below sections)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateLayoutAndProgress = () => {
      const sectionEl = sectionRef.current;
      const stickyEl = stickyRef.current;
      if (!sectionEl || !stickyEl) return;

      const stickyTop = 64; // Matches navbar height (`top-16`)
      const stickyHeight = stickyEl.offsetHeight || Math.max(460, window.innerHeight - stickyTop);

      if (safePhotos.length > 1) {
        const stepPx = Math.min(240, Math.max(150, Math.round(window.innerHeight * 0.26)));
        const targetHeight = stickyHeight + (safePhotos.length - 1) * stepPx;
        setRunwayMinHeight((prev) => (prev === targetHeight ? prev : targetHeight));

        const rect = sectionEl.getBoundingClientRect();
        const runwaySpan = Math.max(1, sectionEl.offsetHeight - stickyHeight);
        const scrolledInside = stickyTop - rect.top;
        const progress = Math.max(0, Math.min(1, scrolledInside / runwaySpan));
        const step = Math.min(
          safePhotos.length - 1,
          Math.floor(progress * (safePhotos.length - 0.0001)),
        );
        if (step !== lastScrollStepRef.current) {
          lastScrollStepRef.current = step;
          setActiveIndex(step);
        }
      } else {
        setRunwayMinHeight(undefined);
      }
    };

    let rafId = 0;
    const scheduleUpdate = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateLayoutAndProgress);
    };

    updateLayoutAndProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [safePhotos.length]);

  if (safePhotos.length === 0) return null;

  const currentIdx = Math.min(activeIndex, safePhotos.length - 1);
  const isFirst = currentIdx === 0;
  const isLast = currentIdx === safePhotos.length - 1;

  const goPrev = () => setActiveIndex((i) => Math.max(0, i - 1));
  const goNext = () => setActiveIndex((i) => Math.min(safePhotos.length - 1, i + 1));

  // Touch handlers (allows vertical page scroll while making horizontal mobile slide buttery smooth)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (safePhotos.length <= 1 || e.touches.length !== 1) return;
    const t = e.touches[0];
    gestureRef.current = {
      active: true,
      startX: t.clientX,
      startY: t.clientY,
      decided: 'none',
      lastDx: 0,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - g.startX;
    const dy = t.clientY - g.startY;

    if (g.decided === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.decided = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
    }

    if (g.decided === 'h') {
      g.lastDx = dx;
      setIsDragging(true);
      const damped =
        (isFirst && dx > 0) || (isLast && dx < 0) ? dx * 0.28 : Math.max(-180, Math.min(180, dx));
      setDragOffsetX(damped);
    }
  };

  const finishGesture = () => {
    const g = gestureRef.current;
    if (!g.active) return;
    if (g.decided === 'h') {
      if (g.lastDx <= -36 && !isLast) {
        goNext();
      } else if (g.lastDx >= 36 && !isFirst) {
        goPrev();
      }
      if (Math.abs(g.lastDx) > 8) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 220);
      }
    }
    g.active = false;
    g.decided = 'none';
    g.lastDx = 0;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  // Mouse/Pen pointer drag on desktop
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || safePhotos.length <= 1) return;
    gestureRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      decided: 'h',
      lastDx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const g = gestureRef.current;
    if (!g.active) return;
    const dx = e.clientX - g.startX;
    if (Math.abs(dx) > 6) {
      g.lastDx = dx;
      setIsDragging(true);
      const damped =
        (isFirst && dx > 0) || (isLast && dx < 0) ? dx * 0.28 : Math.max(-180, Math.min(180, dx));
      setDragOffsetX(damped);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    finishGesture();
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      style={runwayMinHeight ? { minHeight: `${runwayMinHeight}px` } : undefined}
      className="relative z-10 mx-auto max-w-7xl px-3 sm:px-6 2xl:max-w-[1380px]"
    >
      {/* Native sticky viewport stage (never leaves document flow, so never overlaps Calendar/Venue) */}
      <div
        ref={stickyRef}
        style={{ position: 'sticky', top: '64px', minHeight: 'calc(100vh - 64px)' }}
        className="flex flex-col justify-center overflow-x-clip py-3 sm:py-5"
      >
        {/* Compact Responsive Heading */}
        <div className="mb-3 shrink-0 text-center sm:mb-4">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-maroon-700 sm:text-xs sm:tracking-[0.32em]">
            <Camera className="h-3 w-3 text-gold-600 sm:h-3.5 sm:w-3.5" /> Pre-Wedding Chronicles
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
            Moments Before Forever
          </h2>
          <p className="mx-auto mt-1 max-w-xl px-2 font-serif text-xs italic text-maroon-800/80 sm:text-base">
            Captured chapters of {coupleLabel} — scroll or swipe through each portrait one by one.
          </p>
          <div className="mt-1.5 hidden sm:block">
            <GujaratiMotifSvg kind="peacock-divider" color="#B88B23" size={26} />
          </div>
        </div>

        {/* Interactive Portrait Stage: Large Full-Width One-By-One on Mobile + 3D Deck on Tablet/Desktop */}
        <div className="gallery-deck-stage shrink-0">
          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={finishGesture}
            onTouchCancel={finishGesture}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              height: isMobileViewport ? 'min(54vh, 450px)' : 'min(52vh, 440px)',
              minHeight: isMobileViewport ? '330px' : '300px',
            }}
            className="perspective-1200 relative mx-auto flex w-full max-w-5xl touch-pan-y select-none items-center justify-center"
          >
            {safePhotos.map((photo, idx) => {
              const offset = idx - currentIdx;
              const abs = Math.abs(offset);
              const isCenter = offset === 0;

              // On mobile, strictly show one large clean photo at a time (adjacent card glides in smoothly while sliding)
              const mobileVisible = isCenter || (isDragging && abs === 1);
              const desktopVisible = abs <= 2;
              const visible = isMobileViewport ? mobileVisible : desktopVisible;

              const translateExpr = isMobileViewport
                ? `translateX(calc(${offset * 104}% + ${dragOffsetX}px)) scale(${isCenter ? 1 : 0.94})`
                : `translateX(calc(${offset * 48}% + ${dragOffsetX * (isCenter ? 0.9 : 0.45)}px)) translateZ(${
                    -abs * 110
                  }px) rotateY(${-offset * 20 + dragOffsetX * 0.04}deg) scale(${
                    isCenter ? 1 : Math.max(0.74, 1 - abs * 0.13)
                  })`;

              const cardOpacity = visible
                ? isMobileViewport
                  ? isCenter
                    ? 1
                    : 0.92
                  : isCenter
                    ? 1
                    : Math.max(0.42, 1 - abs * 0.28)
                : 0;

              return (
                <div
                  key={photo.id}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    if (isCenter) {
                      setLightboxIndex(idx);
                    } else {
                      setActiveIndex(idx);
                    }
                  }}
                  style={{
                    width: isMobileViewport ? 'min(88vw, 370px)' : 'clamp(280px, 28vw, 365px)',
                    height: 'calc(100% - 12px)',
                    transform: translateExpr,
                    opacity: cardOpacity,
                    zIndex: 20 - abs,
                    pointerEvents: visible ? 'auto' : 'none',
                    transition: isDragging
                      ? 'none'
                      : 'all 560ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="group absolute cursor-pointer overflow-hidden rounded-t-[150px] rounded-b-3xl border-2 border-gold-500/80 bg-white p-2 shadow-[0_24px_60px_rgba(107,17,31,0.22)]"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-t-[138px] rounded-b-2xl">
                    <img
                      src={photo.url}
                      alt={photo.title}
                      draggable={false}
                      className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(43, 6, 12, 0.92) 0%, rgba(43, 6, 12, 0.45) 45%, transparent 100%)',
                        opacity: isCenter ? 1 : 0.35,
                      }}
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    />
                    {isCenter && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxIndex(idx);
                        }}
                        title="Expand full portrait"
                        className="absolute right-4 top-6 rounded-full border border-gold-200/80 bg-white/85 p-2 text-maroon-900 opacity-90 shadow backdrop-blur transition sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <Expand className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {/* Hide caption text on side background cards so no clipped titles overlap behind the active photo */}
                    <div
                      style={{ opacity: isCenter ? 1 : 0 }}
                      className={`absolute inset-x-0 bottom-0 p-4 text-center transition-opacity duration-300 ${
                        isCenter ? '' : 'pointer-events-none'
                      }`}
                    >
                      <div className="font-display text-base font-bold text-gold-100 sm:text-lg">
                        {photo.title}
                      </div>
                      {photo.caption && (
                        <p className="mt-1 line-clamp-2 font-serif text-xs italic text-ivory-100/90 sm:text-sm">
                          “{photo.caption}”
                        </p>
                      )}
                      {photo.location && (
                        <div className="mt-1.5 flex items-center justify-center gap-1 text-[11px] text-gold-200">
                          <MapPin className="h-3 w-3 shrink-0 text-gold-300" />
                          <span>{photo.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controls & Progress Counter Pill */}
          {safePhotos.length > 1 && (
            <div className="mt-3 flex flex-col items-center gap-2 sm:mt-4">
              <div className="flex items-center justify-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={isFirst}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-500/60 bg-white/90 text-maroon-900 shadow-sm transition hover:bg-maroon-800 hover:text-gold-100 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10"
                  aria-label="Previous pre-wedding photo"
                >
                  <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  {safePhotos.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View ${p.title}`}
                      className={`h-2 rounded-full transition-all sm:h-2.5 ${
                        idx === currentIdx
                          ? 'w-7 bg-maroon-800 sm:w-8'
                          : 'w-2 bg-gold-600/40 hover:bg-maroon-700/60 sm:w-2.5'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={isLast}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-500/60 bg-white/90 text-maroon-900 shadow-sm transition hover:bg-maroon-800 hover:text-gold-100 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10"
                  aria-label="Next pre-wedding photo"
                >
                  <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-white/85 px-3.5 py-1 text-[11px] font-medium text-maroon-800/90 shadow-sm backdrop-blur">
                <MoveHorizontal className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                <span>
                  Photo {currentIdx + 1} of {safePhotos.length} •{' '}
                  {isLast ? 'Keep scrolling for venue details' : 'Scroll or swipe to view next'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Royal Lightbox Modal (supports swipe left/right on mobile) */}
      {lightboxIndex !== null && safePhotos[lightboxIndex] && (
        <div
          onClick={() => setLightboxIndex(null)}
          onTouchStart={(e) => {
            lightboxTouchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (lightboxTouchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? lightboxTouchStartX.current;
            const dx = endX - lightboxTouchStartX.current;
            if (dx <= -40 && lightboxIndex < safePhotos.length - 1) {
              setLightboxIndex(lightboxIndex + 1);
            } else if (dx >= 40 && lightboxIndex > 0) {
              setLightboxIndex(lightboxIndex - 1);
            }
            lightboxTouchStartX.current = null;
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-maroon-950/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] max-w-4xl flex-col items-center rounded-3xl border-2 border-gold-400/70 bg-[#FFFDF8] p-4 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute right-4 top-4 z-10 rounded-full border border-gold-500/50 bg-white p-2 text-maroon-900 shadow hover:bg-maroon-800 hover:text-gold-100"
              aria-label="Close photo preview"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={safePhotos[lightboxIndex].url}
              alt={safePhotos[lightboxIndex].title}
              className="max-h-[70vh] w-auto rounded-2xl object-contain"
            />

            <div className="mt-4 flex w-full items-center justify-between gap-4 px-2">
              <button
                type="button"
                disabled={lightboxIndex === 0}
                onClick={() => setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)))}
                className="rounded-full border border-maroon-800/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-maroon-900 hover:bg-maroon-800 hover:text-gold-100 disabled:opacity-40"
              >
                ← Prev
              </button>
              <div className="text-center">
                <div className="font-display text-base font-bold text-maroon-900">
                  {safePhotos[lightboxIndex].title}
                </div>
                <div className="font-serif text-sm italic text-maroon-800/80">
                  {safePhotos[lightboxIndex].caption}
                </div>
              </div>
              <button
                type="button"
                disabled={lightboxIndex === safePhotos.length - 1}
                onClick={() =>
                  setLightboxIndex((i) =>
                    i === null ? null : Math.min(safePhotos.length - 1, i + 1),
                  )
                }
                className="rounded-full border border-maroon-800/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-maroon-900 hover:bg-maroon-800 hover:text-gold-100 disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
