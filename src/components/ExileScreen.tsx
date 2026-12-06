import React from 'react';
import { UserX, ShieldOff, AlertOctagon, RotateCcw } from 'lucide-react';
import { sound } from '../utils/audio';

interface ExileScreenProps {
  reason: string;
  onRestartFresh: () => void;
}

export const ExileScreen: React.FC<ExileScreenProps> = ({
  reason,
  onRestartFresh,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-zinc-900 text-zinc-300 flex items-center justify-center p-4 grayscale select-none">
      <div className="max-w-xl w-full bg-zinc-950 border border-zinc-700 p-8 rounded-2xl shadow-2xl space-y-6 text-center">
        {/* Scrubbed Avatar Icon */}
        <div className="w-20 h-20 rounded-full bg-zinc-900 border-2 border-zinc-700 mx-auto flex items-center justify-center text-zinc-600">
          <UserX className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-zinc-800 text-zinc-400 font-mono text-xs uppercase tracking-wider">
            <AlertOctagon className="w-4 h-4 text-zinc-500" />
            <span>Section 4.3: The Total Collapse</span>
          </div>
          <h1 className="text-2xl font-black text-zinc-200 tracking-tight uppercase">
            DECLARED EXILED / ASYLUMED
          </h1>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            You have hit complete financial bankruptcy with <strong>zero public approval</strong> and no remaining royalty-generating infrastructure.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 text-left font-mono space-y-2">
          <div>
            <span className="text-zinc-500 uppercase">Debriefing Report:</span>
            <p className="text-zinc-300 mt-0.5">{reason || 'Total asset liquidation and political abandonment across all state jurisdictions.'}</p>
          </div>
          <div>
            <span className="text-zinc-500 uppercase">State Status:</span>
            <p className="text-zinc-300 mt-0.5">Avatar scrubbed from active voter registry. Assets forfeited to state administration.</p>
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={() => {
              sound.playClick();
              onRestartFresh();
            }}
            className="w-full py-3 px-6 bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-100 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Re-Enter Lagos as Level 1 Starter Clerk (New Grind)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
