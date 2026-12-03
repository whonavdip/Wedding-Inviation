import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Camera, ChevronLeft, ChevronRight, Expand, MapPin, MoveHorizontal, X } from 'lucide-react';
import type { PreweddingPhoto } from '../../types/invitation';
import { GujaratiMotifSvg } from '../kankotri/GujaratiMotifs';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  photos: PreweddingPhoto[];
  coupleLabel: string;
}

export const PreweddingGallerySection: React.FC<Props> = ({ photos, coupleLabel }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const safePhotos = photos.length > 0 ? photos : [];

  // Gesture state refs (works seamlessly for both mobile touch swipe and desktop drag)
  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    decided: 'none' | 'h' | 'v';
    lastDx: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    decided: 'none',
    lastDx: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);
  const lightboxTouchStartX = useRef<number | null>(null);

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

  // GSAP ScrollTrigger: reveal entrance + pin #gallery while user scrolls through each photo one by one
  useEffect(() => {
    if (safePhotos.length === 0 || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gallery-deck-stage',
        { opacity: 0, y: 36, rotateX: 10, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.gallery-deck-stage',
            start: 'top 88%',
            once: true,
          },
        },
      );

      if (safePhotos.length > 1) {
        const lastStep = { value: 0 };
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top 64px',
          end: () => {
            const perPhotoPx = Math.min(340, Math.max(210, Math.round(window.innerHeight * 0.34)));
            return `+=${(safePhotos.length - 1) * perPhotoPx}`;
          },
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const step = Math.min(
              safePhotos.length - 1,
              Math.floor(self.progress * (safePhotos.length - 0.0001)),
            );
            if (step !== lastStep.value) {
              lastStep.value = step;
              setActiveIndex(step);
            }
          },
        });
      }
    }, sectionRef);

    // Recalculate downstream triggers (#venue, #rsvp) cleanly after adding pin spacer
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 60);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [safePhotos.length]);

  if (safePhotos.length === 0) return null;

  const currentIdx = Math.min(activeIndex, safePhotos.length - 1);
  const isFirst = currentIdx === 0;
  const isLast = currentIdx === safePhotos.length - 1;

  const goPrev = () => setActiveIndex((i) => Math.max(0, i - 1));
  const goNext = () => setActiveIndex((i) => Math.min(safePhotos.length - 1, i + 1));

  // Touch handlers (allows vertical page scroll while making horizontal mobile swipe smooth)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (safePhotos.length <= 1 || e.touches.length !== 1) return;
    const t = e.touches[0];
    gestureRef.current = {
      active: true,
      startX: t.clientX,
      startY: t.clientY,
      decided: 'none',
      lastDx: 0,
      moved: false,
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
      g.moved = true;
      g.lastDx = dx;
      setIsDragging(true);
      const damped =
        (isFirst && dx > 0) || (isLast && dx < 0) ? dx * 0.28 : Math.max(-130, Math.min(130, dx));
      setDragOffsetX(damped);
    }
  };

  const finishGesture = () => {
    const g = gestureRef.current;
    if (!g.active) return;
    if (g.decided === 'h') {
      if (g.lastDx <= -38 && !isLast) {
        goNext();
      } else if (g.lastDx >= 38 && !isFirst) {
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
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const g = gestureRef.current;
    if (!g.active) return;
    const dx = e.clientX - g.startX;
    if (Math.abs(dx) > 6) {
      g.moved = true;
      g.lastDx = dx;
      setIsDragging(true);
      const damped =
        (isFirst && dx > 0) || (isLast && dx < 0) ? dx * 0.28 : Math.max(-130, Math.min(130, dx));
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
      className="relative z-10 mx-auto max-w-7xl overflow-x-clip px-4 py-10 sm:px-6 sm:py-12 lg:py-14 2xl:max-w-[1380px]"
    >
      {/* Section Heading */}
      <div className="mb-5 text-center sm:mb-7">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.32em] text-maroon-700">
          <Camera className="h-3.5 w-3.5 text-gold-600" /> Pre-Wedding Chronicles
        </p>
        <h2 className="mt-1.5 font-display text-3xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
          Moments Before Forever
        </h2>
        <p className="mx-auto mt-1.5 max-w-xl font-serif text-sm italic text-maroon-800/80 sm:text-base">
          Captured chapters of {coupleLabel} — scroll or swipe through each portrait one by one.
        </p>
        <div className="mt-2">
          <GujaratiMotifSvg kind="peacock-divider" color="#B88B23" size={28} />
        </div>
      </div>

      {/* 3D Interactive Perspective Photo Deck (Scroll-Pinned + Swipeable) */}
      <div className="gallery-deck-stage">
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
          className="perspective-1200 relative mx-auto flex h-[345px] max-w-5xl touch-pan-y select-none items-center justify-center sm:h-[420px] xl:h-[460px]"
        >
          {safePhotos.map((photo, idx) => {
            const offset = idx - currentIdx;
            const abs = Math.abs(offset);
            const isCenter = offset === 0;
            const visible = abs <= 2;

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
                  transform: `translateX(calc(${offset * 46}% + ${dragOffsetX * (isCenter ? 0.9 : 0.45)}px)) translateZ(${
                    -abs * 110
                  }px) rotateY(${-offset * 22 + dragOffsetX * 0.05}deg) scale(${
                    isCenter ? 1 : Math.max(0.72, 1 - abs * 0.14)
                  })`,
                  opacity: visible ? (isCenter ? 1 : Math.max(0.42, 1 - abs * 0.28)) : 0,
                  zIndex: 20 - abs,
                  pointerEvents: visible ? 'auto' : 'none',
                  transition: isDragging
                    ? 'none'
                    : 'all 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="group absolute w-[250px] cursor-pointer overflow-hidden rounded-t-[140px] rounded-b-3xl border-2 border-gold-500/80 bg-white p-2 shadow-[0_24px_60px_rgba(107,17,31,0.22)] sm:w-[320px] xl:w-[360px]"
              >
                <div className="relative h-[300px] overflow-hidden rounded-t-[130px] rounded-b-2xl sm:h-[370px] xl:h-[410px]">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    draggable={false}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(43, 6, 12, 0.93) 0%, rgba(43, 6, 12, 0.52) 48%, transparent 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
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
                  <div className="absolute inset-x-0 bottom-0 p-4 text-center">
                    <div className="font-display text-sm font-bold text-gold-100 sm:text-base">
                      {photo.title}
                    </div>
                    {isCenter && photo.caption && (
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

        {/* 3D Deck Controls & Progress Cue */}
        {safePhotos.length > 1 && (
          <div className="mt-4 flex flex-col items-center gap-2.5">
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={goPrev}
                disabled={isFirst}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/60 bg-white/90 text-maroon-900 shadow-sm transition hover:bg-maroon-800 hover:text-gold-100 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous pre-wedding photo"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2">
                {safePhotos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View ${p.title}`}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === currentIdx
                        ? 'w-8 bg-maroon-800'
                        : 'w-2.5 bg-gold-600/40 hover:bg-maroon-700/60'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={goNext}
                disabled={isLast}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/60 bg-white/90 text-maroon-900 shadow-sm transition hover:bg-maroon-800 hover:text-gold-100 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next pre-wedding photo"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-white/80 px-3.5 py-1 text-[11px] font-medium text-maroon-800/85 shadow-sm backdrop-blur">
              <MoveHorizontal className="h-3.5 w-3.5 text-gold-600" />
              <span>
                Photo {currentIdx + 1} of {safePhotos.length} •{' '}
                {isLast ? 'Keep scrolling for venue details' : 'Scroll or swipe to view next'}
              </span>
            </div>
          </div>
        )}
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
