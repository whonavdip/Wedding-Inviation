import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Gamepad2, Sparkles } from 'lucide-react';

interface Props {
  onUnlock: () => void;
}

interface FallingItem {
  x: number;
  y: number;
  speed: number;
  icon: string;
}

const TARGET_CATCHES = 7;

export const ArcadeCatcherReveal: React.FC<Props> = ({ onUnlock }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const basketXRef = useRef(260);
  const scoreRef = useRef(0);
  const unlockedRef = useRef(false);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });

  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(true);
  const [won, setWon] = useState(false);

  const finishGame = () => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    setScore(TARGET_CATCHES);
    setWon(true);
    onUnlock();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keysRef.current.left = true;
      if (e.key === 'ArrowRight') keysRef.current.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keysRef.current.left = false;
      if (e.key === 'ArrowRight') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!started || won) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const basketW = 104;
    const basketH = 26;
    const icons = ['❤️', '💍', '🥂', '✨'];
    const items: FallingItem[] = [
      { x: w * 0.3, y: 20, speed: 2.3, icon: '❤️' },
      { x: w * 0.65, y: -40, speed: 2.6, icon: '💍' },
    ];
    let frame = 0;
    let rafId = 0;

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      frame += 1;

      if (keysRef.current.left) basketXRef.current = Math.max(basketW / 2, basketXRef.current - 6);
      if (keysRef.current.right)
        basketXRef.current = Math.min(w - basketW / 2, basketXRef.current + 6);

      if (frame % 38 === 0) {
        items.push({
          x: 34 + Math.random() * (w - 68),
          y: -16,
          speed: 2.1 + Math.random() * 1.4,
          icon: icons[Math.floor(Math.random() * icons.length)],
        });
      }

      // Background warm arcade parchment
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#fffdf7');
      bg.addColorStop(1, '#f8e8c8');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Draw & update falling items
      ctx.font = '24px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.speed;
        ctx.fillText(it.icon, it.x, it.y);

        // Collision with basket
        if (
          it.y >= h - basketH - 18 &&
          it.y <= h - 4 &&
          Math.abs(it.x - basketXRef.current) <= basketW / 2 + 12
        ) {
          items.splice(i, 1);
          scoreRef.current += 1;
          setScore(scoreRef.current);
          if (scoreRef.current >= TARGET_CATCHES) {
            cancelAnimationFrame(rafId);
            finishGame();
            return;
          }
          continue;
        }
        if (it.y > h + 24) {
          items.splice(i, 1);
        }
      }

      // Draw Royal Velvet Basket
      const bx = basketXRef.current - basketW / 2;
      const by = h - basketH - 10;
      ctx.fillStyle = '#6b111f';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx, by, basketW, basketH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fdf3dc';
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('CATCH ♥', basketXRef.current, by + basketH / 2 + 1);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, won]);

  const moveBasketToPointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    basketXRef.current = Math.max(52, Math.min(canvas.width - 52, x));
  };

  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl border-2 border-gold-500/60 bg-gradient-to-br from-[#FFFDF8] via-[#FDF3DC] to-[#F7E3B5] p-5 text-center shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-maroon-800">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-maroon-800 px-3 py-1 text-[10px] uppercase tracking-widest text-gold-100">
          <Gamepad2 className="h-3.5 w-3.5 text-gold-300" /> Retro Arcade Catcher
        </span>
        <span>
          Caught: {score} / {TARGET_CATCHES}
        </span>
      </div>

      {/* Progress Meter */}
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-maroon-900/15">
        <div
          style={{ width: `${Math.min(100, (score / TARGET_CATCHES) * 100)}%` }}
          className="h-full rounded-full bg-gradient-to-r from-maroon-700 via-gold-500 to-maroon-800 transition-all duration-200"
        />
      </div>

      <p className="mt-2 font-serif text-xs italic text-maroon-800/85 sm:text-sm">
        Move your mouse, drag, or use arrows to catch {TARGET_CATCHES} falling hearts &amp; rings!
      </p>

      <div className="relative mt-3 overflow-hidden rounded-2xl border-2 border-gold-500/50 shadow-inner">
        <canvas
          ref={canvasRef}
          width={520}
          height={230}
          onPointerMove={(e) => moveBasketToPointer(e.clientX)}
          onPointerDown={(e) => {
            setStarted(true);
            moveBasketToPointer(e.clientX);
          }}
          className="block h-52 w-full touch-none cursor-ew-resize sm:h-56"
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              basketXRef.current = Math.max(52, basketXRef.current - 55);
            }}
            aria-label="Move basket left"
            className="rounded-xl border border-gold-500/50 bg-white px-3 py-1.5 text-maroon-900 hover:bg-gold-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              basketXRef.current = Math.min(468, basketXRef.current + 55);
            }}
            aria-label="Move basket right"
            className="rounded-xl border border-gold-500/50 bg-white px-3 py-1.5 text-maroon-900 hover:bg-gold-100"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {!won && (
          <button
            type="button"
            onClick={finishGame}
            className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-700 underline underline-offset-4 hover:text-maroon-900"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-600" /> Quick Reveal
          </button>
        )}
      </div>
    </div>
  );
};
