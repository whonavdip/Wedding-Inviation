import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar, CalendarPlus, ExternalLink, Sparkles } from 'lucide-react';
import type { ReceptionDetails } from '../../types/invitation';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  reception: ReceptionDetails;
  coupleTitle: string;
  countdown: { days: number; hours: number; minutes: number; seconds: number };
  onDownloadIcs: () => void;
}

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

export const SaveTheDateCalendarSection: React.FC<Props> = ({
  reception,
  coupleTitle,
  countdown,
  onDownloadIcs,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const dateMeta = useMemo(() => {
    const parsed = new Date(reception.isoDateTime);
    const valid = !Number.isNaN(parsed.getTime());
    const date = valid ? parsed : new Date('2027-01-26T20:00:00+05:30');
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();

    const end = new Date(date.getTime() + 4 * 60 * 60 * 1000);
    const fmtCal = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const gStart = fmtCal(date);
    const gEnd = fmtCal(end);
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `${coupleTitle} — ${reception.headlineEn}`,
    )}&dates=${gStart}/${gEnd}&details=${encodeURIComponent(
      reception.subtitleEn || reception.headlineEn,
    )}&location=${encodeURIComponent(`${reception.venueNameEn}, ${reception.venueAddressEn}`)}`;

    return {
      year,
      monthName: MONTH_NAMES[month],
      day,
      weekdayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
      googleCalUrl,
    };
  }, [reception, coupleTitle]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { scale: 0.96, y: 24, opacity: 0.85 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: stageRef.current,
              start: 'top 92%',
              end: 'center 62%',
              scrub: 0.7,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="save-the-date"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20 2xl:max-w-6xl"
    >
      <div className="mb-8 text-center sm:mb-10">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.32em] text-maroon-700">
          <Calendar className="h-3.5 w-3.5 text-gold-600" />
          Save The Date
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-maroon-900 sm:text-4xl xl:text-5xl">
          Reception Date &amp; Countdown
        </h2>
        <p className="mx-auto mt-2 max-w-xl font-serif text-base italic text-maroon-800/80 sm:text-lg">
          We cannot wait to welcome you for an unforgettable evening!
        </p>
      </div>

      <div ref={stageRef}>
        <div className="mx-auto max-w-3xl rounded-[2rem] border-2 border-gold-500/50 bg-gradient-to-br from-white/95 via-[#FFF9EE]/95 to-[#FBF0DA]/95 p-6 shadow-[0_28px_80px_rgba(107,17,31,0.14)] backdrop-blur-md sm:p-10">
          {/* Date & Time Crest */}
          <div className="w-full rounded-3xl border-2 border-gold-500/55 bg-gradient-to-br from-[#FFFDF8] via-[#FDF3DC] to-[#F7E3B5] p-6 text-center shadow-[0_18px_45px_rgba(184,139,35,0.2)] sm:p-7">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold-100">
                <Sparkles className="h-3 w-3 text-gold-300" /> {reception.headlineEn || 'Reception'}
              </span>
              {reception.venueNameEn.trim() && (
                <span className="text-xs font-semibold text-maroon-800/80">
                  {reception.venueNameEn}
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <span className="font-display text-5xl font-bold text-maroon-800 sm:text-6xl xl:text-7xl">
                {dateMeta.day}
              </span>
              <div className="text-left">
                <div className="font-display text-xl font-bold uppercase tracking-wider text-gold-700 sm:text-2xl">
                  {dateMeta.monthName} {dateMeta.year}
                </div>
                <div className="font-serif text-base italic text-maroon-800/90 sm:text-lg">
                  {dateMeta.weekdayName}
                  {reception.timeDisplayEn.trim() ? ` • ${reception.timeDisplayEn}` : ''}
                </div>
              </div>
            </div>
          </div>

          {/* Live Countdown */}
          <div className="mt-6 grid w-full grid-cols-4 gap-2.5 sm:gap-4">
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: countdown.hours },
              { label: 'Minutes', value: countdown.minutes },
              { label: 'Seconds', value: countdown.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-gold-500/35 bg-white/90 px-1.5 py-3.5 text-center shadow-sm sm:px-2"
              >
                <div className="font-display text-2xl font-bold text-maroon-800 sm:text-3xl xl:text-4xl">
                  {String(item.value).padStart(2, '0')}
                </div>
                <div className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-maroon-700/70 sm:text-xs sm:tracking-widest">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {/* Google Calendar + .ICS Actions */}
          <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-3">
            <a
              href={dateMeta.googleCalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-maroon-800 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-100 shadow-lg shadow-maroon-800/20 transition hover:bg-maroon-700"
            >
              <ExternalLink className="h-3.5 w-3.5 text-gold-300" /> Add to Google Calendar
            </a>
            <button
              type="button"
              onClick={onDownloadIcs}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-maroon-800/30 bg-white/90 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-maroon-900 transition hover:border-gold-600 hover:bg-gold-100/60"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-gold-700" /> Download .ICS
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
