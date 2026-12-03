import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar, CalendarPlus, Dices, ExternalLink, Heart, Sparkles } from 'lucide-react';
import type { ReceptionDetails, TriviaQuestion } from '../../types/invitation';
import { ArcadeCatcherReveal } from './reveals/ArcadeCatcherReveal';
import { EnvelopeWaxReveal } from './reveals/EnvelopeWaxReveal';
import { SafeCrackerReveal } from './reveals/SafeCrackerReveal';
import { ScratchOffReveal } from './reveals/ScratchOffReveal';
import { TriviaQuizReveal } from './reveals/TriviaQuizReveal';

gsap.registerPlugin(ScrollTrigger);

export type RevealMode = 'scratch' | 'lock' | 'trivia' | 'arcade' | 'envelope';

const ALL_MODES: Array<{ id: RevealMode; label: string }> = [
  { id: 'scratch', label: 'Gold Scratch-Off' },
  { id: 'lock', label: 'Safe Cracker' },
  { id: 'trivia', label: 'Couple Trivia' },
  { id: 'arcade', label: 'Arcade Catcher' },
  { id: 'envelope', label: 'Wax Seal Envelope' },
];

const LAST_MODE_KEY = 'reception_last_reveal_mode_v1';

function pickRandomModeExcluding(exclude?: string | null): RevealMode {
  const pool = ALL_MODES.map((m) => m.id).filter((id) => id !== exclude);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || 'scratch';
  try {
    sessionStorage.setItem(LAST_MODE_KEY, chosen);
  } catch {
    // ignore storage errors
  }
  return chosen;
}

interface Props {
  reception: ReceptionDetails;
  coupleTitle: string;
  monogram: string;
  triviaQuestions?: TriviaQuestion[];
  countdown: { days: number; hours: number; minutes: number; seconds: number };
  onDownloadIcs: () => void;
  onCelebrate?: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTH_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const SaveTheDateCalendarSection: React.FC<Props> = ({
  reception,
  coupleTitle,
  monogram,
  triviaQuestions,
  countdown,
  onDownloadIcs,
  onCelebrate,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const unlockedCalRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<RevealMode>(() => {
    try {
      const prev = sessionStorage.getItem(LAST_MODE_KEY);
      return pickRandomModeExcluding(prev);
    } catch {
      return pickRandomModeExcluding(null);
    }
  });
  const [unlocked, setUnlocked] = useState(false);

  const calendarMeta = useMemo(() => {
    const parsed = new Date(reception.isoDateTime);
    const valid = !Number.isNaN(parsed.getTime());
    const date = valid ? parsed : new Date('2027-02-14T19:30:00+05:30');
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();

    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];

    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    const end = new Date(date.getTime() + 4 * 60 * 60 * 1000);
    const fmtCal = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const gStart = fmtCal(date);
    const gEnd = fmtCal(end);
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `${coupleTitle} — ${reception.headlineEn}`,
    )}&dates=${gStart}/${gEnd}&details=${encodeURIComponent(
      reception.subtitleEn,
    )}&location=${encodeURIComponent(`${reception.venueNameEn}, ${reception.venueAddressEn}`)}`;

    return {
      year,
      monthName: MONTH_NAMES[month],
      monthShort: MONTH_SHORT[month],
      day,
      weekdayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
      cells,
      googleCalUrl,
    };
  }, [reception, coupleTitle]);

  // Zoom-on-Scroll for the whole stage
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { scale: 0.86, y: 50, rotateX: 12, opacity: 0.5 },
          {
            scale: 1,
            y: 0,
            rotateX: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: stageRef.current,
              start: 'top 92%',
              end: 'center 58%',
              scrub: 0.85,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Animate 3D Calendar Flip & Zoom when unlocked
  useEffect(() => {
    if (!unlocked || !unlockedCalRef.current) return;
    gsap.fromTo(
      unlockedCalRef.current,
      { rotateY: -90, scale: 0.82, opacity: 0 },
      {
        rotateY: 0,
        scale: 1,
        opacity: 1,
        duration: 0.9,
        ease: 'back.out(1.4)',
        clearProps: 'transform,opacity',
      },
    );
    gsap.fromTo(
      '.cal-target-day',
      { scale: 0.45, rotate: -20 },
      { scale: 1.12, rotate: 0, duration: 0.8, delay: 0.25, ease: 'elastic.out(1, 0.55)' },
    );
  }, [unlocked]);

  const handleUnlock = () => {
    setUnlocked(true);
    onCelebrate?.();
  };

  const handleTryRandomMode = () => {
    const next = pickRandomModeExcluding(mode);
    setUnlocked(false);
    setMode(next);
  };

  const currentModeInfo = ALL_MODES.find((m) => m.id === mode) || ALL_MODES[0];

  return (
    <section
      id="save-the-date"
      ref={sectionRef}
      className="perspective-1200 relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 2xl:max-w-[1380px]"
    >
      <div className="mb-10 text-center">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.32em] text-maroon-700">
          <Calendar className="h-3.5 w-3.5 text-gold-600" />
          {unlocked ? 'Date Revealed!' : `Surprise Challenge: ${currentModeInfo.label}`}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
          {unlocked ? 'Mark Your Calendar' : 'Unlock Our Reception Date'}
        </h2>
        <p className="mx-auto mt-2 max-w-xl font-serif text-base italic text-maroon-800/80 sm:text-lg">
          {unlocked
            ? 'We cannot wait to welcome you for an unforgettable evening!'
            : 'Every guest gets a random surprise reveal — refresh anytime for a new experience!'}
        </p>
      </div>

      {/* Main Zoom-on-Scroll Stage */}
      <div ref={stageRef} className="preserve-3d">
        <div className="rounded-[2rem] border-2 border-gold-500/50 bg-gradient-to-br from-white/95 via-[#FFF9EE]/95 to-[#FBF0DA]/95 p-5 shadow-[0_28px_80px_rgba(107,17,31,0.14)] backdrop-blur-md sm:p-8 lg:p-12">
          {!unlocked ? (
            <div className="space-y-6">
              {mode === 'scratch' && (
                <ScratchOffReveal
                  dateText={`${calendarMeta.day} ${calendarMeta.monthName} ${calendarMeta.year}`}
                  timeText={reception.timeDisplayEn}
                  venueText={reception.venueNameEn}
                  onUnlock={handleUnlock}
                />
              )}
              {mode === 'lock' && (
                <SafeCrackerReveal
                  targetDay={calendarMeta.day}
                  targetMonthShort={calendarMeta.monthShort}
                  targetYear={calendarMeta.year}
                  onUnlock={handleUnlock}
                />
              )}
              {mode === 'trivia' && (
                <TriviaQuizReveal
                  coupleTitle={coupleTitle}
                  customQuestions={triviaQuestions}
                  onUnlock={handleUnlock}
                />
              )}
              {mode === 'arcade' && <ArcadeCatcherReveal onUnlock={handleUnlock} />}
              {mode === 'envelope' && (
                <EnvelopeWaxReveal
                  monogram={monogram}
                  dateText={`${calendarMeta.day} ${calendarMeta.monthName} ${calendarMeta.year}`}
                  timeText={reception.timeDisplayEn}
                  venueText={reception.venueNameEn}
                  onUnlock={handleUnlock}
                />
              )}

              <div className="flex flex-col items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleTryRandomMode}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-white/90 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-maroon-800 shadow-sm transition hover:bg-gold-100/70"
                >
                  <Dices className="h-3.5 w-3.5 text-gold-600" /> Try Another Surprise Reveal
                </button>
              </div>
            </div>
          ) : (
            <div ref={unlockedCalRef} className="preserve-3d">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
                {/* LEFT: Revealed Date Crest + Live Countdown */}
                <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                  <div className="w-full rounded-3xl border-2 border-gold-500/55 bg-gradient-to-br from-[#FFFDF8] via-[#FDF3DC] to-[#F7E3B5] p-6 shadow-[0_18px_45px_rgba(184,139,35,0.2)] sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold-100">
                        <Sparkles className="h-3 w-3 text-gold-300" /> Date Revealed!
                      </span>
                      <span className="text-xs font-semibold text-maroon-800/75">
                        {reception.venueNameEn}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-baseline justify-center gap-3 lg:justify-start">
                      <span className="font-display text-5xl font-bold text-maroon-800 sm:text-6xl xl:text-7xl">
                        {calendarMeta.day}
                      </span>
                      <div className="text-left">
                        <div className="font-display text-xl font-bold uppercase tracking-wider text-gold-700 sm:text-2xl">
                          {calendarMeta.monthName} {calendarMeta.year}
                        </div>
                        <div className="font-serif text-base italic text-maroon-800/90 sm:text-lg">
                          {calendarMeta.weekdayName} • {reception.timeDisplayEn}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Countdown */}
                  <div className="mt-6 grid w-full grid-cols-4 gap-2.5 sm:gap-4">
                    {[
                      { label: 'Days', value: countdown.days },
                      { label: 'Hours', value: countdown.hours },
                      { label: 'Minutes', value: countdown.minutes },
                      { label: 'Seconds', value: countdown.seconds },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-gold-500/35 bg-white/90 px-2 py-3.5 text-center shadow-sm"
                      >
                        <div className="font-display text-2xl font-bold text-maroon-800 sm:text-3xl xl:text-4xl">
                          {String(item.value).padStart(2, '0')}
                        </div>
                        <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-maroon-700/70 sm:text-xs">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Calendar Links + Replay Random Game */}
                  <div className="mt-5 flex w-full flex-wrap items-center justify-center gap-3 lg:justify-start">
                    <a
                      href={calendarMeta.googleCalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-maroon-800 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-100 shadow-lg shadow-maroon-800/20 transition hover:bg-maroon-700"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-gold-300" /> Add to Google Calendar
                    </a>
                    <button
                      type="button"
                      onClick={onDownloadIcs}
                      className="inline-flex items-center gap-2 rounded-full border border-maroon-800/30 bg-white/90 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-maroon-900 transition hover:border-gold-600 hover:bg-gold-100/60"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-gold-700" /> Download .ICS
                    </button>
                    <button
                      type="button"
                      onClick={handleTryRandomMode}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/50 bg-[#FFFDF8] px-4 py-2.5 text-xs font-semibold text-maroon-800 transition hover:bg-gold-100/70"
                    >
                      <Dices className="h-3.5 w-3.5 text-gold-600" /> Play Another Game
                    </button>
                  </div>
                </div>

                {/* RIGHT: Highlighted Monthly Calendar */}
                <div className="rounded-3xl border border-gold-500/40 bg-white/95 p-5 shadow-inner sm:p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-gold-500/25 pb-3">
                    <div>
                      <div className="font-display text-lg font-bold text-maroon-900 sm:text-xl">
                        {calendarMeta.monthName} {calendarMeta.year}
                      </div>
                      <div className="text-[11px] font-semibold text-gold-700">
                        The Grand Reception Evening
                      </div>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon-50 text-maroon-800">
                      <Heart className="h-4 w-4 fill-maroon-700 text-maroon-700" />
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-maroon-700/70">
                    {WEEKDAYS.map((w) => (
                      <div key={w} className="py-1.5">
                        {w}
                      </div>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-1.5 text-center">
                    {calendarMeta.cells.map((dayNum, idx) => {
                      if (dayNum === null) {
                        return <div key={`empty-${idx}`} className="h-10 sm:h-11" />;
                      }
                      const isTarget = dayNum === calendarMeta.day;
                      return (
                        <div
                          key={dayNum}
                          className={`relative flex h-10 items-center justify-center rounded-xl text-sm font-semibold sm:h-11 ${
                            isTarget
                              ? 'cal-target-day bg-gradient-to-br from-maroon-700 via-maroon-800 to-maroon-900 font-bold text-gold-100 shadow-lg shadow-maroon-800/35 ring-2 ring-gold-400 ring-offset-2 ring-offset-white'
                              : 'text-maroon-900/75'
                          }`}
                        >
                          <span>{dayNum}</span>
                          {isTarget && (
                            <Heart className="absolute -right-1 -top-1 h-3.5 w-3.5 animate-bounce fill-gold-400 text-gold-500 drop-shadow" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
