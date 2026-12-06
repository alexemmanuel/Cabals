import React, { useState, useEffect } from 'react';
import { Radio } from 'lucide-react';
import { LAGOS_NEWS_HEADLINES } from '../data/initialData';

interface LagosNewsTickerProps {
  serverDay: number;
  serverYear: number;
}

export const LagosNewsTicker: React.FC<LagosNewsTickerProps> = ({
  serverDay,
  serverYear,
}) => {
  const [headlineIndex, setHeadlineIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % LAGOS_NEWS_HEADLINES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full bg-zinc-900/90 border-b border-zinc-800 text-xs px-4 py-2 flex items-center justify-between gap-4 overflow-hidden">
      <div className="flex items-center gap-3 shrink-0">
        <span className="flex items-center gap-1.5 text-amber-400 font-mono text-[11px] font-semibold tracking-wider uppercase">
          <Radio className="w-3.5 h-3.5 animate-pulse text-amber-500" />
          EKO WIRE
        </span>
        <span className="text-zinc-500 font-mono text-[11px] tabular-nums">
          YEAR {serverYear} · DAY {serverDay}
        </span>
      </div>

      <div className="flex-1 overflow-hidden">
        <p className="text-zinc-300 font-sans truncate text-xs transition-all duration-300">
          {LAGOS_NEWS_HEADLINES[headlineIndex]}
        </p>
      </div>

      <div className="hidden lg:flex items-center gap-2 text-zinc-500 text-[11px] font-mono shrink-0">
        <span>CONTINUOUS SERVER</span>
        <span aria-hidden="true">·</span>
        <span className="text-emerald-400 font-medium">LIVE CYCLE</span>
      </div>
    </div>
  );
};
