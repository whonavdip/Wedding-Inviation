import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, KeyRound, LockOpen, Sparkles } from 'lucide-react';

interface Props {
  targetDay: number;
  targetMonthShort: string;
  targetYear: number;
  onUnlock: () => void;
}

const MONTHS_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export const SafeCrackerReveal: React.FC<Props> = ({
  targetDay,
  targetMonthShort,
  targetYear,
  onUnlock,
}) => {
  // Start slightly off so guests get the joy of spinning dials into place
  const [dayDial, setDayDial] = useState<number>(() => (targetDay > 3 ? targetDay - 2 : targetDay + 2));
  const [monthIdx, setMonthIdx] = useState<number>(() => {
    const idx = MONTHS_SHORT.indexOf(targetMonthShort.toUpperCase());
    return idx >= 0 ? (idx + 10) % 12 : 0;
  });
  const [yearDial, setYearDial] = useState<number>(targetYear - 1);
  const [unlocked, setUnlocked] = useState(false);

  const dayMatch = dayDial === targetDay;
  const monthMatch = MONTHS_SHORT[monthIdx] === targetMonthShort.toUpperCase();
  const yearMatch = yearDial === targetYear;

  const checkAllMatched = (nextDay: number, nextMonthIdx: number, nextYear: number) => {
    if (
      nextDay === targetDay &&
      MONTHS_SHORT[nextMonthIdx] === targetMonthShort.toUpperCase() &&
      nextYear === targetYear
    ) {
      setUnlocked(true);
      onUnlock();
    }
  };

  const stepDay = (delta: number) => {
    if (unlocked) return;
    const next = ((dayDial - 1 + delta + 31) % 31) + 1;
    setDayDial(next);
    checkAllMatched(next, monthIdx, yearDial);
  };

  const stepMonth = (delta: number) => {
    if (unlocked) return;
    const next = (monthIdx + delta + 12) % 12;
    setMonthIdx(next);
    checkAllMatched(dayDial, next, yearDial);
  };

  const stepYear = (delta: number) => {
    if (unlocked) return;
    const next = yearDial + delta;
    setYearDial(next);
    checkAllMatched(dayDial, monthIdx, next);
  };

  const autoCrack = () => {
    const targetMIdx = Math.max(0, MONTHS_SHORT.indexOf(targetMonthShort.toUpperCase()));
    setDayDial(targetDay);
    setMonthIdx(targetMIdx);
    setYearDial(targetYear);
    setUnlocked(true);
    onUnlock();
  };

  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl border-2 border-gold-500/60 bg-gradient-to-br from-[#FFFDF8] via-[#FDF3DC] to-[#F7E3B5] p-6 text-center shadow-xl">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold-100">
        {unlocked ? <LockOpen className="h-3.5 w-3.5 text-emerald-300" /> : <KeyRound className="h-3.5 w-3.5 text-gold-300" />}
        <span>{unlocked ? 'Vault Unlocked!' : 'Crack the Royal Combination Lock'}</span>
      </div>

      <p className="mt-2 font-serif text-sm italic text-maroon-800/90">
        Clue: Spin the dials to <strong>{targetDay} {targetMonthShort} {targetYear}</strong> (Day • Month • Year) until all 3 locks click gold!
      </p>

      <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-5">
        {/* Dial 1: Day */}
        <div
          className={`flex flex-col items-center rounded-2xl border-2 bg-white p-3 transition ${
            dayMatch ? 'border-emerald-500 shadow-md shadow-emerald-500/15' : 'border-gold-500/40'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-maroon-700/70">Day</span>
          <button
            type="button"
            onClick={() => stepDay(1)}
            aria-label="Increase day dial"
            className="mt-1 rounded-full p-1 text-maroon-800 hover:bg-gold-100"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <div className="my-1 font-display text-3xl font-bold text-maroon-900">
            {String(dayDial).padStart(2, '0')}
          </div>
          <button
            type="button"
            onClick={() => stepDay(-1)}
            aria-label="Decrease day dial"
            className="rounded-full p-1 text-maroon-800 hover:bg-gold-100"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
          <div className="mt-1 h-4 text-[10px] font-bold text-emerald-700">
            {dayMatch && (
              <span className="inline-flex items-center gap-0.5">
                <Check className="h-3 w-3" /> Clicked
              </span>
            )}
          </div>
        </div>

        {/* Dial 2: Month */}
        <div
          className={`flex flex-col items-center rounded-2xl border-2 bg-white p-3 transition ${
            monthMatch ? 'border-emerald-500 shadow-md shadow-emerald-500/15' : 'border-gold-500/40'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-maroon-700/70">Month</span>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="Increase month dial"
            className="mt-1 rounded-full p-1 text-maroon-800 hover:bg-gold-100"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <div className="my-1 font-display text-2xl font-bold text-maroon-900 sm:text-3xl">
            {MONTHS_SHORT[monthIdx]}
          </div>
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="Decrease month dial"
            className="rounded-full p-1 text-maroon-800 hover:bg-gold-100"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
          <div className="mt-1 h-4 text-[10px] font-bold text-emerald-700">
            {monthMatch && (
              <span className="inline-flex items-center gap-0.5">
                <Check className="h-3 w-3" /> Clicked
              </span>
            )}
          </div>
        </div>

        {/* Dial 3: Year */}
        <div
          className={`flex flex-col items-center rounded-2xl border-2 bg-white p-3 transition ${
            yearMatch ? 'border-emerald-500 shadow-md shadow-emerald-500/15' : 'border-gold-500/40'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-maroon-700/70">Year</span>
          <button
            type="button"
            onClick={() => stepYear(1)}
            aria-label="Increase year dial"
            className="mt-1 rounded-full p-1 text-maroon-800 hover:bg-gold-100"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <div className="my-1 font-display text-2xl font-bold text-maroon-900 sm:text-3xl">
            {yearDial}
          </div>
          <button
            type="button"
            onClick={() => stepYear(-1)}
            aria-label="Decrease year dial"
            className="rounded-full p-1 text-maroon-800 hover:bg-gold-100"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
          <div className="mt-1 h-4 text-[10px] font-bold text-emerald-700">
            {yearMatch && (
              <span className="inline-flex items-center gap-0.5">
                <Check className="h-3 w-3" /> Clicked
              </span>
            )}
          </div>
        </div>
      </div>

      {!unlocked && (
        <button
          type="button"
          onClick={autoCrack}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-maroon-700 underline underline-offset-4 hover:text-maroon-900"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold-600" /> Auto-Crack Vault
        </button>
      )}
    </div>
  );
};
