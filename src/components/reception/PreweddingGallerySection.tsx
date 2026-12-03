import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import type { PreweddingPhoto } from '../../types/invitation';
import { GujaratiMotifSvg } from '../kankotri/GujaratiMotifs';
import { Tilt3DCard } from './Tilt3DCard';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  photos: PreweddingPhoto[];
  coupleLabel: string;
}

export const PreweddingGallerySection: React.FC<Props> = ({ photos, coupleLabel }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const safePhotos = photos.length > 0 ? photos : [];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % safePhotos.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + safePhotos.length) % safePhotos.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, safePhotos.length]);

  // GSAP 3D Scroll-Scrubbed Zoom-on-Scroll & Parallax Animations
  useEffect(() => {
    if (safePhotos.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gallery-deck-stage',
        { opacity: 0, y: 45, rotateX: 14, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          duration: 1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.gallery-deck-stage',
            start: 'top 86%',
            once: true,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>('.pw-editorial-card').forEach((card, idx) => {
        const direction = idx % 2 === 0 ? -1 : 1;
        // Zoom-on-scroll + 3D unfold
        gsap.fromTo(
          card,
          {
            opacity: 0,
            y: 55,
            rotateY: direction * 11,
            rotateX: 8,
            scale: 0.88,
          },
          {
            opacity: 1,
            y: 0,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          },
        );

        // Continuous scroll-scrubbed gentle zoom on the photo inside each frame
        const img = card.querySelector('.pw-zoom-img');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.0 },
            {
              scale: 1.1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            },
          );
        }

        // Subtle differential column drift on desktop+
        gsap.to(card, {
          y: direction * -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.pw-editorial-grid',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [safePhotos.length]);

  if (safePhotos.length === 0) return null;

  const currentIdx = activeIndex % safePhotos.length;

  const getFrameStyles = (frameStyle: PreweddingPhoto['frameStyle']) => {
    switch (frameStyle) {
      case 'arch':
        return {
          outer: 'rounded-t-[180px] rounded-b-3xl',
          inner: 'rounded-t-[168px] rounded-b-2xl',
          aspect: 'aspect-[4/5]',
          badge: 'Rajwadi Arch',
        };
      case 'oval':
        return {
          outer: 'rounded-[999px]',
          inner: 'rounded-[999px]',
          aspect: 'aspect-[4/5]',
          badge: 'Royal Medallion',
        };
      case 'panoramic':
        return {
          outer: 'rounded-3xl',
          inner: 'rounded-2xl',
          aspect: 'aspect-[16/10]',
          badge: 'Twilight Panorama',
        };
      case 'keepsake':
      default:
        return {
          outer: 'rounded-2xl',
          inner: 'rounded-xl',
          aspect: 'aspect-[4/3]',
          badge: 'Royal Keepsake',
        };
    }
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 2xl:max-w-[1380px]"
    >
      {/* Section Heading */}
      <div className="scroll-reveal-3d mb-12 text-center">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.32em] text-maroon-700">
          <Camera className="h-3.5 w-3.5 text-gold-600" /> Pre-Wedding Chronicles
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
          Moments Before Forever
        </h2>
        <p className="mx-auto mt-2 max-w-xl font-serif text-base italic text-maroon-800/80 sm:text-lg">
          Captured chapters of {coupleLabel} — explore in 3D or click any portrait to admire up close.
        </p>
        <div className="mt-3">
          <GujaratiMotifSvg kind="peacock-divider" color="#B88B23" size={32} />
        </div>
      </div>

      {/* 3D Interactive Perspective Photo Deck */}
      <div className="gallery-deck-stage mb-16">
        <div className="perspective-1200 relative mx-auto flex h-[370px] max-w-5xl items-center justify-center sm:h-[450px] xl:h-[500px]">
          {safePhotos.map((photo, idx) => {
            const total = safePhotos.length;
            let offset = idx - currentIdx;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const abs = Math.abs(offset);
            const isCenter = offset === 0;
            const visible = abs <= 2;

            return (
              <div
                key={photo.id}
                onClick={() => (isCenter ? setLightboxIndex(idx) : setActiveIndex(idx))}
                style={{
                  transform: `translateX(${offset * 46}%) translateZ(${-abs * 110}px) rotateY(${
                    -offset * 22
                  }deg) scale(${isCenter ? 1 : Math.max(0.72, 1 - abs * 0.14)})`,
                  opacity: visible ? (isCenter ? 1 : Math.max(0.42, 1 - abs * 0.28)) : 0,
                  zIndex: 20 - abs,
                  pointerEvents: visible ? 'auto' : 'none',
                  transition: 'all 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="group absolute w-[240px] cursor-pointer overflow-hidden rounded-t-[140px] rounded-b-3xl border-2 border-gold-500/80 bg-white p-2 shadow-[0_24px_60px_rgba(107,17,31,0.22)] sm:w-[320px] xl:w-[360px]"
              >
                <div className="relative h-[285px] overflow-hidden rounded-t-[130px] rounded-b-2xl sm:h-[360px] xl:h-[405px]">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(43, 6, 12, 0.92) 0%, rgba(43, 6, 12, 0.48) 46%, transparent 100%)',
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
                      className="absolute right-4 top-6 rounded-full border border-gold-200/80 bg-white/85 p-2 text-maroon-900 opacity-0 shadow backdrop-blur transition group-hover:opacity-100"
                    >
                      <Expand className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-4 text-center">
                    <div className="font-display text-sm font-bold text-gold-100 sm:text-base">
                      {photo.title}
                    </div>
                    <div className="mt-0.5 flex items-center justify-center gap-1 text-[11px] text-ivory-100/90">
                      <MapPin className="h-3 w-3 text-gold-300" />
                      <span>{photo.location}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3D Deck Controls */}
        {safePhotos.length > 1 && (
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i - 1 + safePhotos.length) % safePhotos.length)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/60 bg-white/90 text-maroon-900 shadow-sm transition hover:bg-maroon-800 hover:text-gold-100"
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
              onClick={() => setActiveIndex((i) => (i + 1) % safePhotos.length)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/60 bg-white/90 text-maroon-900 shadow-sm transition hover:bg-maroon-800 hover:text-gold-100"
              aria-label="Next pre-wedding photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {/* Scroll-Zoom & Parallax Architectural Frames Grid */}
      <div
        className={`pw-editorial-grid grid items-center gap-8 lg:gap-10 ${
          safePhotos.length === 1
            ? 'mx-auto max-w-lg grid-cols-1'
            : 'grid-cols-1 md:grid-cols-2'
        }`}
      >
        {safePhotos.map((photo, idx) => {
          const frame = getFrameStyles(photo.frameStyle);
          const isOddLast =
            safePhotos.length >= 2 && safePhotos.length % 2 === 1 && idx === safePhotos.length - 1;
          return (
            <div
              key={photo.id}
              className={`pw-editorial-card ${
                isOddLast ? 'md:col-span-2 md:mx-auto md:w-full md:max-w-lg' : ''
              }`}
            >
              <Tilt3DCard
                intensity={9}
                className={`group cursor-pointer border-2 border-gold-500/55 bg-white/95 p-3 shadow-[0_22px_60px_rgba(107,17,31,0.14)] backdrop-blur-md ${frame.outer}`}
              >
                <div
                  onClick={() => setLightboxIndex(idx)}
                  className={`relative overflow-hidden border border-gold-500/35 ${frame.inner} ${frame.aspect}`}
                >
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="pw-zoom-img h-full w-full object-cover transition duration-1000 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(43, 6, 12, 0.92) 0%, rgba(43, 6, 12, 0.45) 46%, transparent 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />

                  <div
                    className={`absolute top-5 inline-flex items-center gap-1 rounded-full border border-gold-300/70 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-maroon-900 shadow backdrop-blur ${
                      photo.frameStyle === 'arch' || photo.frameStyle === 'oval'
                        ? 'left-1/2 -translate-x-1/2 whitespace-nowrap'
                        : 'left-4'
                    }`}
                  >
                    <Sparkles className="h-3 w-3 text-gold-600" /> {frame.badge}
                  </div>

                  <div
                    className={`absolute inset-x-0 bottom-0 text-center ${
                      photo.frameStyle === 'oval' ? 'px-12 pb-8 pt-4' : 'p-5'
                    }`}
                  >
                    <h3 className="font-display text-lg font-bold text-gold-100 sm:text-xl">
                      {photo.title}
                    </h3>
                    <p className="mt-1 font-serif text-sm italic text-ivory-100/90">
                      “{photo.caption}”
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-gold-200">
                      <MapPin className="h-3 w-3" /> {photo.location}
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          );
        })}
      </div>

      {/* Royal Lightbox Modal */}
      {lightboxIndex !== null && safePhotos[lightboxIndex] && (
        <div
          onClick={() => setLightboxIndex(null)}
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
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + safePhotos.length) % safePhotos.length)
                }
                className="rounded-full border border-maroon-800/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-maroon-900 hover:bg-maroon-800 hover:text-gold-100"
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
                onClick={() => setLightboxIndex((lightboxIndex + 1) % safePhotos.length)}
                className="rounded-full border border-maroon-800/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-maroon-900 hover:bg-maroon-800 hover:text-gold-100"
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
