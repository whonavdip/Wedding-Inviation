import React, { useState } from 'react';
import { CheckCircle2, Heart, HelpCircle } from 'lucide-react';
import type { TriviaQuestion } from '../../../types/invitation';

interface Props {
  coupleTitle: string;
  customQuestions?: TriviaQuestion[];
  onUnlock: () => void;
}

export const TriviaQuizReveal: React.FC<Props> = ({
  coupleTitle,
  customQuestions,
  onUnlock,
}) => {
  const defaultQuestions: TriviaQuestion[] = [
    {
      q: `Where did ${coupleTitle} first meet?`,
      options: [
        'Over filter coffee in Ahmedabad',
        'At a friend’s Garba night',
        'Through family introductions',
      ],
      reaction: 'Sweet memories! Every great story starts with a smile.',
    },
    {
      q: 'Who took longer to get ready for the pre-wedding shoot?',
      options: [
        'Definitely the Groom!',
        'The Bride — perfecting her outfit!',
        'Both arrived fashionably late',
      ],
      reaction: 'Haha, worth every single minute for those portraits!',
    },
    {
      q: 'What is the highlight of our Reception evening?',
      options: [
        'Celebrating & dining with YOU!',
        'Live music & joyful memories',
        'Candid family photos on stage',
      ],
      reaction: 'All of the above — especially celebrating with you!',
    },
  ];
  const questions =
    customQuestions && customQuestions.length > 0 ? customQuestions : defaultQuestions;

  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleAnswer = () => {
    if (done) return;
    setFeedback(questions[step].reaction);
    window.setTimeout(() => {
      setFeedback(null);
      if (step + 1 >= questions.length) {
        setDone(true);
        onUnlock();
      } else {
        setStep((s) => s + 1);
      }
    }, 650);
  };

  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl border-2 border-gold-500/60 bg-gradient-to-br from-[#FFFDF8] via-[#FDF3DC] to-[#F7E3B5] p-6 text-center shadow-xl">
      <div className="flex items-center justify-between text-xs font-bold text-maroon-800">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-3 py-1 text-[10px] uppercase tracking-widest text-gold-100">
          <HelpCircle className="h-3.5 w-3.5 text-gold-300" /> Mini Couple Trivia
        </span>
        <span>
          Question {Math.min(step + 1, questions.length)} of {questions.length}
        </span>
      </div>

      {/* Progress hearts */}
      <div className="mt-3 flex justify-center gap-2">
        {questions.map((_, idx) => (
          <Heart
            key={idx}
            className={`h-4 w-4 transition ${
              idx < step || done
                ? 'fill-maroon-700 text-maroon-700 scale-110'
                : idx === step
                  ? 'fill-gold-400 text-gold-600'
                  : 'text-maroon-700/25'
            }`}
          />
        ))}
      </div>

      {done ? (
        <div className="py-6">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
          <div className="mt-2 font-display text-2xl font-bold text-maroon-900">
            Trivia Complete — Date Unlocked!
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <h3 className="font-serif text-xl font-bold text-maroon-900 sm:text-2xl">
            {questions[step].q}
          </h3>
          <div className="mt-4 space-y-2.5">
            {questions[step].options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={handleAnswer}
                className="w-full rounded-2xl border border-gold-500/50 bg-white/95 px-4 py-3 text-sm font-semibold text-maroon-900 shadow-sm transition hover:-translate-y-0.5 hover:border-maroon-700 hover:bg-gold-100/70"
              >
                {opt}
              </button>
            ))}
          </div>
          {feedback && (
            <div className="mt-3 font-serif text-sm italic text-maroon-800">{feedback}</div>
          )}
        </div>
      )}
    </div>
  );
};
