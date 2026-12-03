import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface Props {
  dateText: string;
  timeText: string;
  venueText: string;
  onUnlock: () => void;
}

export const ScratchOffReveal: React.FC<Props> = ({
  dateText,
  timeText,
  venueText,
  onUnlock,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const unlockedRef = useRef(false);
  const checkCounterRef = useRef(0);
  const [percentScratched, setPercentScratched] = useState(0);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Rich Metallic Gold + Floral Foil Gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c89628');
    grad.addColorStop(0.28, '#f6e3a8');
    grad.addColorStop(0.55, '#d4af37');
    grad.addColorStop(0.8, '#fae8b4');
    grad.addColorStop(1, '#b88b23');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle metallic diagonal shimmer lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    for (let x = -h; x < w + h; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    // Floral corner filigree circles
    ctx.strokeStyle = 'rgba(107, 17, 31, 0.25)';
    ctx.lineWidth = 1.5;
    [
      [26, 26],
      [w - 26, 26],
      [26, h - 26],
      [w - 26, h - 26],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Foil prompt text
    ctx.fillStyle = '#4a0e17';
    ctx.font = 'bold 20px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨ SCRATCH HERE WITH MOUSE OR FINGER ✨', w / 2, h / 2 - 8);
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#6b111f';
    ctx.fillText('Uncover the Royal Reception Date & Venue', w / 2, h / 2 + 20);
  }, []);

  const triggerUnlock = () => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    setCleared(true);
    setPercentScratched(100);
    onUnlock();
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || unlockedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    checkCounterRef.current += 1;
    if (checkCounterRef.current % 6 === 0) {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      const step = 32; // sample every 8th pixel for fast 60fps
      let total = 0;
      for (let i = 3; i < imgData.length; i += step) {
        total += 1;
        if (imgData[i] < 60) transparent += 1;
      }
      const pct = Math.round((transparent / Math.max(1, total)) * 100);
      setPercentScratched(pct);
      if (pct >= 42) {
        triggerUnlock();
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-3 flex items-center justify-between text-xs font-semibold text-maroon-800">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-gold-600" />
          Gold Foil Scratched: {percentScratched}%
        </span>
        {!cleared && (
          <button
            type="button"
            onClick={triggerUnlock}
            className="text-maroon-700 underline underline-offset-4 hover:text-maroon-900"
          >
            Quick Reveal
          </button>
        )}
      </div>

      <div className="relative h-56 w-full overflow-hidden rounded-3xl border-2 border-gold-500/70 bg-gradient-to-br from-[#FFFDF8] via-[#FDF3DC] to-[#F7E3B5] shadow-xl sm:h-64">
        {/* Revealed Underneath Layer */}
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold-700">
            The Grand Wedding Reception
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-maroon-900 sm:text-4xl">
            {dateText}
          </div>
          <div className="mt-1 font-serif text-base italic text-maroon-800">{timeText}</div>
          <div className="mt-2 text-xs font-semibold text-maroon-700">{venueText}</div>
        </div>

        {/* Interactive Gold Foil Canvas Layer */}
        <canvas
          ref={canvasRef}
          width={560}
          height={250}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
          }}
          className={`absolute inset-0 h-full w-full touch-none cursor-crosshair transition-opacity duration-700 ${
            cleared ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        />
      </div>
    </div>
  );
};
