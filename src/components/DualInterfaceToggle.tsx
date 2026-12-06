import React from 'react';
import { MapPin, SlidersHorizontal } from 'lucide-react';
import { InterfaceView } from '../types/game';
import { sound } from '../utils/audio';

interface DualInterfaceToggleProps {
  currentView: InterfaceView;
  onChangeView: (view: InterfaceView) => void;
}

export const DualInterfaceToggle: React.FC<DualInterfaceToggleProps> = ({
  currentView,
  onChangeView,
}) => {
  return (
    <div className="w-full bg-zinc-950/70 border-b border-zinc-800/80 px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="font-semibold text-zinc-200 uppercase tracking-wider text-[11px]">
            Operations Core:
          </span>
          <span className="hidden md:inline text-zinc-500">
            Permanent dual-interface toggle system unlocked from Day 1 to the end
          </span>
        </div>

        {/* Dual Mode Segmented Switch */}
        <div className="inline-flex p-1 bg-zinc-900 border border-zinc-800 rounded-lg shadow-inner">
          <button
            type="button"
            onClick={() => {
              if (currentView !== 'AVATAR_VIEW') {
                sound.playClick();
                onChangeView('AVATAR_VIEW');
              }
            }}
            className={`flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              currentView === 'AVATAR_VIEW'
                ? 'bg-amber-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>[THE AVATAR VIEW]</span>
            <span className="hidden lg:inline text-[10px] font-normal opacity-85">
              · Grid Map & Movement
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (currentView !== 'DASHBOARD_VIEW') {
                sound.playClick();
                onChangeView('DASHBOARD_VIEW');
              }
            }}
            className={`flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              currentView === 'DASHBOARD_VIEW'
                ? 'bg-amber-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>[THE DASHBOARD VIEW]</span>
            <span className="hidden lg:inline text-[10px] font-normal opacity-85">
              · Control Terminal & Ledger
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
