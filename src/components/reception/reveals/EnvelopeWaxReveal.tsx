import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar, Mail, MailOpen, Sparkles } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  monogram: string;
  dateText: string;
  timeText: string;
  venueText: string;
  onUnlock: () => void;
}

export const EnvelopeWaxReveal: React.FC<Props> = ({
  monogram,
  dateText,
  timeText,
  venueText,
  onUnlock,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLButtonElement | null>(null);
  const letterRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const [opened, setOpened] = useState(false);

  const playEnvelopeUnfold = () => {
    if (tlRef.current) return;
    setOpened(true);

    const tl = gsap.timeline();
    tlRef.current = tl;

    if (sealRef.current) {
      tl.to(sealRef.current, {
        scale: 1.35,
        rotate: 22,
        opacity: 0,
        duration: 0.45,
        ease: 'back.in(1.8)',
      });
    }

    if (flapRef.current) {
      tl.to(
        flapRef.current,
        {
          rotateX: 180,
          duration: 0.72,
          ease: 'power3.inOut',
        },
        '-=0.1',
      );
      // Move opened flap behind the rising card
      tl.set(flapRef.current, { zIndex: 12 });
    }

    if (letterRef.current) {
      tl.set(letterRef.current, { zIndex: 35, visibility: 'visible' });
      tl.fromTo(
        letterRef.current,
        { y: 120, scale: 0.9, opacity: 0 },
        {
          y: -16,
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: 'back.out(1.35)',
        },
        '-=0.22',
      );
    }

    autoTimerRef.current = window.setTimeout(() => {
      onUnlock();
    }, 2600);
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    // If user switched to this mode while already looking at the section,
    // keep the envelope sealed so they see it closed and can tap the wax seal.
    const alreadyInView = el.getBoundingClientRect().top < window.innerHeight * 0.72;
    if (alreadyInView) {
      return () => {
        tlRef.current?.kill();
        tlRef.current = null;
        if (autoTimerRef.current !== null) {
          window.clearTimeout(autoTimerRef.current);
          autoTimerRef.current = null;
        }
      };
    }

    let delayTimer: number | null = null;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 62%',
        once: true,
        onEnter: () => {
          delayTimer = window.setTimeout(() => {
            playEnvelopeUnfold();
          }, 350);
        },
      });
    }, wrapRef);

    return () => {
      ctx.revert();
      if (delayTimer !== null) window.clearTimeout(delayTimer);
      tlRef.current?.kill();
      tlRef.current = null;
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInstantCalendar = () => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    onUnlock();
  };

  return (
    <div ref={wrapRef} className="perspective-1200 mx-auto w-full max-w-xl pt-2 text-center">
      <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold-100">
        {opened ? (
          <MailOpen className="h-3.5 w-3.5 text-gold-300" />
        ) : (
          <Mail className="h-3.5 w-3.5 text-gold-300" />
        )}
        <span>{opened ? 'Wax Seal Opened' : 'Sealed Royal Invitation — Tap Wax Seal'}</span>
      </div>

      {/* Royal Envelope Stage (Envelope sits at bottom; card rises upward only when opened) */}
      <div className="preserve-3d relative mx-auto mt-8 h-[270px] w-full max-w-[430px] sm:h-[290px]">
        {/* Envelope Back Body (strictly aligned with envelope height = 220px at bottom) */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-[215px] rounded-2xl border-2 border-gold-500/65 bg-gradient-to-b from-[#F4DFB4] to-[#E6C78B] shadow-2xl sm:h-[225px]" />

        {/* Sliding Embossed Reception Card (completely invisible & tucked inside until opened) */}
        <div
          ref={letterRef}
          style={{
            opacity: opened ? 1 : 0,
            visibility: opened ? 'visible' : 'hidden',
            transform: opened ? undefined : 'translateY(120px)',
          }}
          className="relative z-20 mx-auto w-[88%] rounded-2xl border-2 border-gold-500/85 bg-[#FFFDF8] p-5 shadow-[0_18px_45px_rgba(107,17,31,0.24)] sm:p-6"
        >
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold-700">
            Official Date Announcement
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-maroon-900 sm:text-3xl">
            {dateText}
          </div>
          <div className="mt-1 font-serif text-sm italic text-maroon-800 sm:text-base">
            {timeText}
          </div>
          <div className="mt-2 border-t border-gold-500/30 pt-2 text-xs font-semibold text-maroon-700">
            {venueText}
          </div>
        </div>

        {/* Envelope Front Side & Bottom Folds (SVG geometric pocket) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[215px] overflow-hidden rounded-2xl sm:h-[225px]">
          <svg viewBox="0 0 430 225" preserveAspectRatio="none" className="h-full w-full">
            {/* Left fold */}
            <polygon points="0,0 215,120 0,225" fill="#EDD49F" stroke="#C89B3C" strokeWidth="1.2" />
            {/* Right fold */}
            <polygon points="430,0 215,120 430,225" fill="#E8CA8C" stroke="#C89B3C" strokeWidth="1.2" />
            {/* Bottom fold */}
            <polygon points="0,225 215,105 430,225" fill="#F4DFB6" stroke="#C89B3C" strokeWidth="1.4" />
          </svg>
        </div>

        {/* 3D Flipping Top Envelope Flap (starts closed pointing down at the center wax seal) */}
        <div
          ref={flapRef}
          style={{
            transformOrigin: 'top center',
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-[95px] z-[45] h-[120px] rounded-t-2xl bg-gradient-to-b from-[#DFBD7A] via-[#EDD4A0] to-[#F7E6C2] shadow-md sm:bottom-[100px] sm:h-[125px]"
        />

        {/* Crimson & Gold Wax Seal sitting at the center flap tip */}
        {!opened && (
          <button
            ref={sealRef}
            type="button"
            onClick={playEnvelopeUnfold}
            aria-label="Break wax seal to reveal date"
            className="absolute bottom-[64px] left-1/2 z-50 flex h-20 w-20 -translate-x-1/2 animate-pulse items-center justify-center whitespace-nowrap rounded-full border-2 border-gold-300 bg-gradient-to-br from-maroon-600 via-maroon-800 to-maroon-950 px-2 font-serif text-[11px] font-bold tracking-wider text-gold-200 shadow-[0_10px_28px_rgba(74,14,23,0.45)] transition hover:scale-110 sm:bottom-[68px]"
          >
            <span>{monogram.trim()}</span>
          </button>
        )}
      </div>

      <div className="mt-4">
        {!opened ? (
          <button
            type="button"
            onClick={playEnvelopeUnfold}
            className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-100 shadow-md transition hover:bg-maroon-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-300" /> Break Wax Seal &amp; Open
          </button>
        ) : (
          <button
            type="button"
            onClick={handleInstantCalendar}
            className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-100 shadow-md transition hover:bg-maroon-700"
          >
            <Calendar className="h-3.5 w-3.5 text-gold-300" /> Open Full Calendar &amp; Countdown
          </button>
        )}
      </div>
    </div>
  );
};
