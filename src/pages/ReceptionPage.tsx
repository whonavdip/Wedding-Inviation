import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowDown,
  CheckCircle2,
  Clock,
  Crown,
  Heart,
  MapPin,
  Menu,
  Music,
  Phone,
  Send,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { GujaratiMotifSvg } from '../components/kankotri/GujaratiMotifs';
import { PreweddingGallerySection } from '../components/reception/PreweddingGallerySection';
import { RoyalThreeBackground } from '../components/reception/RoyalThreeBackground';
import { SaveTheDateCalendarSection } from '../components/reception/SaveTheDateCalendarSection';
import { Tilt3DCard } from '../components/reception/Tilt3DCard';
import { useInvitationStore } from '../store/useInvitationStore';
import { buildIcsContent } from '../utils/imageUtils';

gsap.registerPlugin(ScrollTrigger);

interface PetalBurst {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
  rotate: number;
}

export const ReceptionPage: React.FC = () => {
  const { data, addRsvp } = useInvitationStore();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroPortraitRef = useRef<HTMLDivElement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Keep browser tab title synced to Reception Invitation
  useEffect(() => {
    document.title = `${data.couple.groomFirstEn} & ${data.couple.brideFirstEn} — ${data.reception.headlineEn}`;
  }, [data.couple.groomFirstEn, data.couple.brideFirstEn, data.reception.headlineEn]);

  // Live countdown state
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const countdown = useMemo(() => {
    const target = new Date(data.reception.isoDateTime).getTime();
    const diff = Math.max(0, Number.isNaN(target) ? 0 : target - nowMs);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds };
  }, [data.reception.isoDateTime, nowMs]);

  // Damped Slow Smooth Scroll (Lenis) synced with GSAP ScrollTrigger so animations hit cleanly even on fast wheel/trackpad flicks
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.032,
      wheelMultiplier: 0.35,
      touchMultiplier: 0.52,
      smoothWheel: true,
      virtualScroll: (ev) => {
        // Strongly damp fast wheel/trackpad flicks so the page glides slowly and smoothly
        if (Math.abs(ev.deltaY) > 85) {
          ev.deltaY = Math.sign(ev.deltaY) * 85;
        }
        return true;
      },
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Smooth slow glide for anchor links (#save-the-date, #gallery, #rsvp, etc.)
    const onAnchorClick = (e: MouseEvent) => {
      const targetEl = (e.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!targetEl) return;
      const hash = targetEl.getAttribute('href');
      if (!hash || hash === '#') return;
      const dest = document.querySelector<HTMLElement>(hash);
      if (dest) {
        e.preventDefault();
        lenis.scrollTo(dest, { duration: 2.4 });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // GSAP 3D Scroll & Zoom Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 24, opacity: 0, rotateX: 10 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );

      // Zoom-on-scroll for Hero Arch Portrait
      if (heroPortraitRef.current) {
        gsap.fromTo(
          heroPortraitRef.current,
          { scale: 1 },
          {
            scale: 1.07,
            y: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: '#hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>('.scroll-reveal-3d').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0, rotateX: 9, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      gsap.fromTo(
        '.evening-card-3d',
        { y: 36, opacity: 0, rotateY: -10, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          rotateY: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.evening-flow-grid',
            start: 'top 86%',
            once: true,
          },
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Blessing Petals Shower
  const [petals, setPetals] = useState<PetalBurst[]>([]);
  const triggerBlessings = () => {
    const burst: PetalBurst[] = Array.from({ length: 30 }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 100,
      delay: Math.random() * 0.45,
      duration: 2.2 + Math.random() * 1.4,
      size: 10 + Math.random() * 12,
      rotate: Math.random() * 360,
    }));
    setPetals(burst);
    setTimeout(() => setPetals([]), 3800);
  };

  // RSVP Form State
  const [guestName, setGuestName] = useState('');
  const [guestsCount, setGuestsCount] = useState(2);
  const [attending, setAttending] = useState<'yes' | 'no'>('yes');
  const [message, setMessage] = useState('');
  const [rsvpDone, setRsvpDone] = useState(false);

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    addRsvp({
      guestName: guestName.trim(),
      guestsCount,
      attending,
      message: message.trim() || 'Wishing you both a lifetime of love and togetherness!',
    });
    setGuestName('');
    setMessage('');
    setRsvpDone(true);
    triggerBlessings();
    setTimeout(() => setRsvpDone(false), 4500);
  };

  const handleDownloadCalendar = () => {
    const ics = buildIcsContent({
      title: `${data.couple.groomFirstEn} & ${data.couple.brideFirstEn} — ${data.reception.headlineEn}`,
      isoDateTime: data.reception.isoDateTime,
      location: `${data.reception.venueNameEn}, ${data.reception.venueAddressEn}`,
      description: data.reception.subtitleEn,
    });

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.couple.groomFirstEn}-${data.couple.brideFirstEn}-Reception.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasPhotos = data.preweddingPhotos.length > 0;
  const showGallerySection = data.sections.showGallery && hasPhotos;
  const showEveningSection = data.sections.showEvening && data.eveningHighlights.length > 0;
  const nonEmptyHosts = data.reception.hostsEn.map((h) => h.trim()).filter(Boolean);
  const nonEmptyContacts = data.reception.rsvpContactsEn.filter(
    (c) => c.name.trim() || c.phone.trim(),
  );

  const navItems = [
    data.sections.showCouple && { href: '#couple', label: 'The Couple' },
    data.sections.showDateReveal && { href: '#save-the-date', label: 'Save The Date' },
    showGallerySection && { href: '#gallery', label: 'Pre-Wedding' },
    showEveningSection && { href: '#evening', label: 'Evening Flow' },
    data.sections.showVenue && { href: '#venue', label: 'Venue' },
    data.sections.showRsvp && { href: '#rsvp', label: 'RSVP' },
  ].filter((x): x is { href: string; label: string } => Boolean(x));

  const getEveningIcon = (icon: 'music' | 'crown' | 'utensils' | 'sparkles') => {
    switch (icon) {
      case 'music':
        return Music;
      case 'crown':
        return Crown;
      case 'utensils':
        return Utensils;
      case 'sparkles':
      default:
        return Sparkles;
    }
  };

  return (
    <div
      ref={pageRef}
      className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FDF3E3] to-[#F8E9CF] text-maroon-950"
    >
      {/* 3D WebGL Floating Champagne-Gold Mandala & Sunlit Particles */}
      <RoyalThreeBackground variant="light" />

      {/* Subtle Warm Gold Bandhani Texture Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] opacity-55"
        style={{
          backgroundImage:
            'radial-gradient(rgba(184, 139, 35, 0.14) 1.2px, transparent 1.2px), radial-gradient(rgba(138, 28, 57, 0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 14px 14px',
        }}
      />

      {/* Interactive Marigold & Gold Petal Shower */}
      {petals.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {petals.map((p) => (
            <span
              key={p.id}
              style={{
                left: `${p.x}%`,
                width: p.size,
                height: p.size,
                animation: `fallPetal ${p.duration}s ease-in ${p.delay}s forwards`,
                transform: `rotate(${p.rotate}deg)`,
              }}
              className="absolute -top-6 rounded-full bg-gradient-to-br from-amber-300 via-gold-500 to-rose-500 opacity-90 shadow-[0_0_12px_rgba(212,175,55,0.65)]"
            />
          ))}
          <style>{`
            @keyframes fallPetal {
              0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
              100% { transform: translateY(105vh) rotate(540deg) scale(0.6); opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {/* Floating Sunlit Royal Navbar (No Studio Link) */}
      <nav className="sticky top-0 z-40 border-b border-gold-500/30 bg-[#FFFDF8]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 2xl:max-w-[1400px]">
          <a href="#hero" className="flex items-center gap-2.5">
            {data.couple.monogram.trim() && (
              <span className="inline-flex h-9 min-w-[3.25rem] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-gold-500/60 bg-gradient-to-br from-maroon-700 to-maroon-900 px-2.5 font-serif text-[11px] font-bold tracking-wider text-gold-100 shadow-sm">
                {data.couple.monogram.trim()}
              </span>
            )}
            <span className="whitespace-nowrap font-serif text-base font-bold tracking-wider text-maroon-900 sm:text-lg">
              {data.couple.groomFirstEn} &amp; {data.couple.brideFirstEn}
            </span>
          </a>

          {/* Desktop / Laptop / TV Nav Links */}
          {navItems.length > 0 && (
            <div className="hidden items-center gap-5 whitespace-nowrap text-xs font-semibold uppercase tracking-widest text-maroon-800/85 lg:flex xl:gap-7">
              {navItems.map((item) => (
                <a key={item.href} href={item.href} className="transition hover:text-gold-700">
                  {item.label}
                </a>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            {data.sections.showRsvp ? (
              <a
                href="#rsvp"
                className="hidden whitespace-nowrap rounded-full bg-maroon-800 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gold-100 shadow-sm transition hover:bg-maroon-700 sm:inline-flex"
              >
                RSVP Now
              </a>
            ) : data.sections.showVenue ? (
              <a
                href="#venue"
                className="hidden whitespace-nowrap rounded-full bg-maroon-800 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gold-100 shadow-sm transition hover:bg-maroon-700 sm:inline-flex"
              >
                Venue &amp; Map
              </a>
            ) : null}
            {navItems.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/40 bg-white/80 text-maroon-900 lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-gold-500/25 bg-[#FFFDF8]/95 px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold uppercase tracking-wider text-maroon-900">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-gold-500/20 bg-white/80 px-3 py-2.5 text-center transition hover:bg-gold-100/50"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* SECTION 1: 3D HERO — COUPLE NAMES & PRE-WEDDING PHOTOS ONLY (NO DATE ON TOP) */}
      <section
        id="hero"
        className="perspective-1200 relative z-10 mx-auto flex min-h-[86vh] max-w-7xl items-center px-4 py-10 sm:px-6 lg:py-14 2xl:max-w-[1400px]"
      >
        <div
          className={
            hasPhotos
              ? 'grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12'
              : 'mx-auto flex w-full max-w-3xl flex-col items-center text-center'
          }
        >
          <div
            className={`flex flex-col items-center text-center ${
              hasPhotos ? 'lg:items-start lg:text-left' : ''
            }`}
          >
            <div className="hero-stagger mb-3">
              <GujaratiMotifSvg kind="floral-toran" color="#B88B23" size={44} />
            </div>

            <p className="hero-stagger mb-2 text-xs font-bold uppercase tracking-[0.32em] text-maroon-700 sm:text-sm">
              Royal Wedding Reception Invitation
            </p>

            <h1 className="hero-stagger font-display text-5xl font-bold leading-[1.06] tracking-wide text-maroon-900 sm:text-6xl xl:text-7xl 2xl:text-8xl">
              {data.couple.groomFirstEn}{' '}
              <span className="font-serif italic text-gold-600">&amp;</span>{' '}
              {data.couple.brideFirstEn}
            </h1>

            {data.couple.familyTaglineEn.trim() && (
              <p className="hero-stagger mt-4 max-w-xl font-serif text-lg italic text-maroon-800/85 sm:text-2xl">
                {data.couple.familyTaglineEn}
              </p>
            )}

            {data.sections.showDateReveal && (
              <div className="hero-stagger mt-7 inline-flex items-center gap-2 rounded-full border border-gold-500/50 bg-white/85 px-4 py-2 text-xs font-semibold text-maroon-800 shadow-sm backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                <span>When &amp; where? Scroll down to unlock the secret date</span>
              </div>
            )}

            <div
              className={`hero-stagger mt-6 flex flex-wrap items-center justify-center gap-3 ${
                hasPhotos ? 'lg:justify-start' : ''
              }`}
            >
              {data.sections.showDateReveal ? (
                <a
                  href="#save-the-date"
                  className="flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-maroon-800 via-maroon-700 to-maroon-800 px-6 py-3 text-xs font-bold uppercase tracking-widest text-gold-100 shadow-lg shadow-maroon-800/25 transition hover:scale-105"
                >
                  <span>Scroll to Reveal Date</span>
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce text-gold-300" />
                </a>
              ) : data.sections.showVenue ? (
                <a
                  href="#venue"
                  className="flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-maroon-800 via-maroon-700 to-maroon-800 px-6 py-3 text-xs font-bold uppercase tracking-widest text-gold-100 shadow-lg shadow-maroon-800/25 transition hover:scale-105"
                >
                  <MapPin className="h-3.5 w-3.5 text-gold-300" />
                  <span>View Reception Venue</span>
                </a>
              ) : null}
              {showGallerySection && (
                <a
                  href="#gallery"
                  className="flex min-h-[46px] items-center gap-2 rounded-full border border-gold-500/65 bg-white/90 px-5 py-3 text-xs font-bold uppercase tracking-widest text-maroon-900 shadow-sm backdrop-blur transition hover:bg-gold-100/70"
                >
                  Pre-Wedding Photos
                </a>
              )}
              <button
                type="button"
                onClick={triggerBlessings}
                className="flex min-h-[46px] items-center gap-2 rounded-full border border-maroon-800/25 bg-[#FFF6E5] px-5 py-3 text-xs font-bold uppercase tracking-widest text-maroon-800 transition hover:bg-gold-200/70"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold-600" /> Blessings
              </button>
            </div>
          </div>

          {/* Floating 3D Couple Pre-Wedding Photos Collage (Zoom-on-Scroll) */}
          {data.preweddingPhotos[0] && (
            <div
              ref={heroPortraitRef}
              className="hero-stagger relative mx-auto w-full max-w-[330px] sm:max-w-[390px] xl:max-w-[430px]"
            >
              {/* Main Rajwadi Arch Portrait */}
              <Tilt3DCard
                intensity={10}
                className="rounded-t-[210px] rounded-b-[2.2rem] border-2 border-gold-500/75 bg-white/95 p-3 shadow-[0_30px_80px_rgba(107,17,31,0.2)] backdrop-blur-md"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-t-[196px] rounded-b-[1.75rem] border border-gold-500/40">
                  <img
                    src={data.preweddingPhotos[0].url}
                    alt={data.preweddingPhotos[0].title}
                    className="h-full w-full object-cover transition duration-1000 hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(43, 6, 12, 0.90) 0%, rgba(43, 6, 12, 0.45) 45%, transparent 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />
                  <div className="absolute inset-x-0 bottom-5 px-4 text-center">
                    <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold-200">
                      {data.couple.monogram}
                    </div>
                    <div className="mt-0.5 font-serif text-lg italic text-ivory-50">
                      {data.couple.groomFirstEn} &amp; {data.couple.brideFirstEn}
                    </div>
                  </div>
                </div>
              </Tilt3DCard>

              {/* Floating Secondary Pre-Wedding Keepsake Polaroid (Left) */}
              {data.preweddingPhotos[1] && (
                <div className="hidden sm:block">
                  <div className="absolute -bottom-6 -left-10 z-20 w-32 -rotate-6 rounded-2xl border-2 border-gold-400/80 bg-white p-1.5 shadow-2xl transition duration-500 hover:rotate-0 hover:scale-105 xl:-left-12 xl:w-36">
                    <img
                      src={data.preweddingPhotos[1].url}
                      alt={data.preweddingPhotos[1].title}
                      className="h-24 w-full rounded-xl object-cover xl:h-28"
                    />
                  </div>
                </div>
              )}

              {/* Floating Tertiary Pre-Wedding Keepsake Polaroid (Right) */}
              {data.preweddingPhotos[2] && (
                <div className="hidden sm:block">
                  <div className="absolute -right-8 top-12 z-20 w-28 rotate-6 rounded-2xl border-2 border-gold-400/80 bg-white p-1.5 shadow-2xl transition duration-500 hover:rotate-0 hover:scale-105 xl:-right-10 xl:w-32">
                    <img
                      src={data.preweddingPhotos[2].url}
                      alt={data.preweddingPhotos[2].title}
                      className="h-24 w-full rounded-xl object-cover xl:h-28"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: THE COUPLE & BLESSINGS */}
      {data.sections.showCouple && (
        <section
          id="couple"
          className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 2xl:max-w-[1380px]"
        >
        <div className="scroll-reveal-3d mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-maroon-700">
            With Blessings of Our Elders
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
            Celebrating The Newlyweds
          </h2>
          <div className="mt-3">
            <GujaratiMotifSvg kind="peacock-divider" color="#B88B23" size={34} />
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr] lg:gap-8">
          <Tilt3DCard className="scroll-reveal-3d rounded-3xl border border-gold-500/45 bg-white/90 p-7 text-center shadow-[0_20px_50px_rgba(107,17,31,0.1)] backdrop-blur-md sm:p-9">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-500/60 bg-gradient-to-br from-maroon-700 to-maroon-900 font-display text-2xl text-gold-100 shadow-md">
              {data.couple.groomFirstEn.charAt(0)}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold-700">
              The Groom
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-maroon-900 sm:text-3xl">
              {data.couple.groomFullEn}
            </h3>
            {data.couple.groomParentsEn.trim() && (
              <p className="mt-3 font-serif text-base italic text-maroon-800/80 sm:text-lg">
                {data.couple.groomParentsEn}
              </p>
            )}
          </Tilt3DCard>

          <div className="scroll-reveal-3d flex flex-col items-center justify-center py-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-500/60 bg-white shadow-lg">
              <Heart className="h-7 w-7 fill-maroon-700 text-maroon-700" />
            </div>
            <span className="mt-2 font-serif text-xs font-semibold uppercase tracking-[0.3em] text-maroon-800">
              Forever
            </span>
          </div>

          <Tilt3DCard className="scroll-reveal-3d rounded-3xl border border-gold-500/45 bg-white/90 p-7 text-center shadow-[0_20px_50px_rgba(107,17,31,0.1)] backdrop-blur-md sm:p-9">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-500/60 bg-gradient-to-br from-maroon-700 to-maroon-900 font-display text-2xl text-gold-100 shadow-md">
              {data.couple.brideFirstEn.charAt(0)}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold-700">
              The Bride
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-maroon-900 sm:text-3xl">
              {data.couple.brideFullEn}
            </h3>
            {data.couple.brideParentsEn.trim() && (
              <p className="mt-3 font-serif text-base italic text-maroon-800/80 sm:text-lg">
                {data.couple.brideParentsEn}
              </p>
            )}
          </Tilt3DCard>
        </div>
        </section>
      )}

      {/* SECTION 3: RANDOMIZED 3D SURPRISE DATE REVEAL & CALENDAR */}
      {data.sections.showDateReveal && (
        <SaveTheDateCalendarSection
          reception={data.reception}
          coupleTitle={`${data.couple.groomFirstEn} & ${data.couple.brideFirstEn}`}
          monogram={data.couple.monogram}
          countdown={countdown}
          onDownloadIcs={handleDownloadCalendar}
          onCelebrate={triggerBlessings}
        />
      )}

      {/* SECTION 4: 3D PRE-WEDDING CHRONICLES GALLERY (WITH ZOOM-ON-SCROLL) */}
      {showGallerySection && (
        <PreweddingGallerySection
          photos={data.preweddingPhotos}
          coupleLabel={`${data.couple.groomFirstEn} & ${data.couple.brideFirstEn}`}
        />
      )}

      {/* SECTION 5: RECEPTION EVENING FLOW (DYNAMIC, NO OTHER CEREMONIES) */}
      {showEveningSection && (
        <section
          id="evening"
          className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 2xl:max-w-[1380px]"
        >
          <div className="scroll-reveal-3d mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-maroon-700">
              An Unforgettable Celebration
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
              The Reception Evening
            </h2>
            {data.reception.subtitleEn && (
              <p className="mx-auto mt-2 max-w-xl font-serif text-base italic text-maroon-800/80 sm:text-lg">
                {data.reception.subtitleEn}
              </p>
            )}
          </div>

          <div
            className={`evening-flow-grid grid gap-6 lg:gap-8 ${
              data.eveningHighlights.length === 1
                ? 'mx-auto max-w-md grid-cols-1'
                : data.eveningHighlights.length === 2
                  ? 'mx-auto max-w-4xl grid-cols-1 md:grid-cols-2'
                  : data.eveningHighlights.length === 4
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
                    : 'grid-cols-1 md:grid-cols-3'
            }`}
          >
            {data.eveningHighlights.map((item) => {
              const Icon = getEveningIcon(item.icon);
              return (
                <Tilt3DCard
                  key={item.id}
                  className="evening-card-3d rounded-3xl border border-gold-500/45 bg-white/92 p-7 shadow-[0_20px_50px_rgba(107,17,31,0.1)] backdrop-blur-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-500/40 bg-gradient-to-br from-maroon-700 to-maroon-900 text-gold-200 shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-maroon-800">
                    <Clock className="h-3 w-3 text-gold-700" /> {item.time}
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-maroon-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-maroon-800/80">
                    {item.description}
                  </p>
                </Tilt3DCard>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 6: RECEPTION VENUE & HOSPITALITY */}
      {data.sections.showVenue && (
        <section
          id="venue"
          className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20 2xl:max-w-[1320px]"
        >
        <Tilt3DCard
          intensity={6}
          className="scroll-reveal-3d rounded-[2rem] border-2 border-gold-500/50 bg-gradient-to-br from-white/95 via-[#FFF9EE]/95 to-[#FBF0DA]/95 p-7 shadow-[0_28px_75px_rgba(107,17,31,0.14)] backdrop-blur-md sm:p-12"
        >
          <div
            className={`grid grid-cols-1 items-center gap-8 ${
              data.reception.blessingsQuoteEn.trim() || nonEmptyHosts.length > 0
                ? 'md:grid-cols-[1.2fr_0.8fr]'
                : ''
            }`}
          >
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase tracking-[0.3em] text-gold-700">
                Reception Venue &amp; Hospitality
              </div>
              {data.reception.venueNameEn.trim() && (
                <h2 className="font-display text-3xl font-bold text-maroon-900 sm:text-4xl">
                  {data.reception.venueNameEn}
                </h2>
              )}
              {data.reception.venueAddressEn.trim() && (
                <p className="text-sm leading-relaxed text-maroon-800/85 sm:text-base">
                  {data.reception.venueAddressEn}
                </p>
              )}

              <div className="space-y-2.5 pt-2 text-xs text-maroon-900/90 sm:text-sm">
                {!data.sections.showDateReveal &&
                  (data.reception.dateDisplayEn.trim() || data.reception.timeDisplayEn.trim()) && (
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-gold-600" />
                      <span>
                        {[data.reception.dateDisplayEn.trim(), data.reception.timeDisplayEn.trim()]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                  )}
                {data.reception.dressCodeEn.trim() && (
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 shrink-0 text-gold-600" />
                    <span>
                      <strong className="text-maroon-900">Attire:</strong>{' '}
                      {data.reception.dressCodeEn}
                    </span>
                  </div>
                )}
                {data.reception.diningNoteEn.trim() && (
                  <div className="flex items-center gap-2.5">
                    <Utensils className="h-4 w-4 shrink-0 text-gold-600" />
                    <span>{data.reception.diningNoteEn}</span>
                  </div>
                )}
              </div>

              {data.reception.mapUrl.trim() && (
                <div className="pt-3">
                  <a
                    href={data.reception.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-maroon-800 px-6 py-3 text-xs font-bold uppercase tracking-wider text-gold-100 shadow-lg shadow-maroon-800/20 transition hover:bg-maroon-700"
                  >
                    <MapPin className="h-4 w-4 text-gold-300" /> Open Directions in Maps
                  </a>
                </div>
              )}

              {!data.sections.showRsvp && nonEmptyContacts.length > 0 && (
                <div className="border-t border-gold-500/25 pt-4">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-maroon-700">
                    Warm Family Contacts
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {nonEmptyContacts.map((c) => (
                      <a
                        key={`${c.name}-${c.phone}`}
                        href={`tel:${c.phone.replace(/\s+/g, '')}`}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-gold-500/30 bg-white/90 px-3.5 py-2.5 text-xs shadow-sm transition hover:border-maroon-700/40 hover:bg-gold-50/70"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-bold text-maroon-900">{c.name}</div>
                          {c.relation && (
                            <div className="truncate text-[10px] text-maroon-700/75">
                              {c.relation}
                            </div>
                          )}
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-maroon-800">
                          <Phone className="h-3 w-3 text-gold-600" />
                          {c.phone}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {(data.reception.blessingsQuoteEn.trim() || nonEmptyHosts.length > 0) && (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-gold-500/35 bg-[#FFFDF8] p-6 text-center shadow-inner">
                <GujaratiMotifSvg kind="mandap-arch" color="#B88B23" size={76} />
                {data.reception.blessingsQuoteEn.trim() && (
                  <p className="mt-3 font-serif text-base italic text-maroon-900 sm:text-lg">
                    “{data.reception.blessingsQuoteEn}”
                  </p>
                )}
                {nonEmptyHosts.length > 0 && (
                  <p className="mt-2 text-xs font-bold uppercase tracking-widest text-gold-700">
                    — {nonEmptyHosts.join(', ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </Tilt3DCard>
        </section>
      )}

      {/* SECTION 7: RSVP & BLESSINGS WALL */}
      {data.sections.showRsvp && (
        <section
          id="rsvp"
          className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 2xl:max-w-[1380px]"
        >
        <div className="scroll-reveal-3d mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-maroon-700">
            Kindly Respond
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
            RSVP &amp; Wishes Wall
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* RSVP Form */}
          <form
            onSubmit={handleRsvpSubmit}
            className="scroll-reveal-3d space-y-4 rounded-3xl border border-gold-500/45 bg-white/92 p-7 shadow-[0_20px_50px_rgba(107,17,31,0.1)] backdrop-blur-md"
          >
            <h3 className="font-serif text-2xl font-bold text-maroon-900">
              Confirm Your Presence
            </h3>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Your Full Name / Family Name *</span>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g., Shri Kiranbhai Shah & Family"
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-maroon-950 placeholder:text-maroon-700/40 focus:border-maroon-700 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <label className="space-y-1">
                <span className="font-semibold text-maroon-800">Attending Reception?</span>
                <select
                  value={attending}
                  onChange={(e) => setAttending(e.target.value as 'yes' | 'no')}
                  className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2.5 text-sm text-maroon-950"
                >
                  <option value="yes">Joyfully Accepts</option>
                  <option value="no">Sending Warm Wishes</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-maroon-800">Number of Guests</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3 py-2.5 text-sm text-maroon-950"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-maroon-800">Blessings or Note for the Couple</span>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a warm blessing for the newlyweds..."
                className="w-full rounded-xl border border-gold-500/40 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-maroon-950 placeholder:text-maroon-700/40 focus:border-maroon-700 focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-maroon-800 via-maroon-700 to-maroon-800 py-3 text-xs font-bold uppercase tracking-widest text-gold-100 shadow-lg transition hover:brightness-110"
            >
              <Send className="h-4 w-4 text-gold-300" /> Send RSVP &amp; Blessings
            </button>

            {rsvpDone && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" /> Thank you! Your RSVP and
                blessings are recorded.
              </div>
            )}
          </form>

          {/* Family Contacts & Recent Wishes */}
          <div className="scroll-reveal-3d space-y-5">
            <div className="rounded-3xl border border-gold-500/45 bg-white/92 p-6 shadow-[0_18px_45px_rgba(107,17,31,0.08)] backdrop-blur-md">
              <h3 className="font-serif text-xl font-bold text-maroon-900">
                Warm Reception Hosts &amp; RSVP Contacts
              </h3>
              <div className="mt-3 space-y-2.5">
                {data.reception.rsvpContactsEn.map((c, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-500/25 bg-[#FFFDF8] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-maroon-900">{c.name}</div>
                      <div className="text-[11px] text-maroon-700/75">{c.relation}</div>
                    </div>
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-1.5 font-semibold text-maroon-800 hover:text-gold-700 hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5 text-gold-600" /> {c.phone}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-gold-500/45 bg-white/92 p-6 shadow-[0_18px_45px_rgba(107,17,31,0.08)] backdrop-blur-md">
              <h3 className="font-serif text-xl font-bold text-maroon-900">
                Blessings Wall ({data.rsvps.length})
              </h3>
              <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {data.rsvps.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-gold-500/25 bg-[#FFFDF8] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-maroon-900">{r.guestName}</span>
                      <span className="rounded-full bg-maroon-50 px-2.5 py-0.5 text-[10px] font-semibold text-maroon-800">
                        {r.attending === 'yes' ? `Attending (${r.guestsCount})` : 'Warm Wishes'}
                      </span>
                    </div>
                    <p className="mt-1.5 font-serif text-sm italic text-maroon-800/85">
                      “{r.message}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        </section>
      )}

      {/* Clean Reception Footer (No Studio Link) */}
      <footer className="relative z-10 border-t border-gold-500/30 bg-[#FFF8EB]/95 py-8 text-center text-xs text-maroon-800/80">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-2 px-4">
          <div className="font-display text-base font-bold text-maroon-900">
            {data.couple.groomFirstEn} &amp; {data.couple.brideFirstEn}
            {data.reception.dateDisplayEn.trim() ? ` • ${data.reception.dateDisplayEn}` : ''}
          </div>
          {nonEmptyHosts.length > 0 && (
            <p className="font-serif text-sm italic text-maroon-700/80">
              With Warm Regards from {nonEmptyHosts.join(', ')}
            </p>
          )}
        </div>
      </footer>
    </div>
  );
};
