import React from 'react';
import { Volume2, VolumeX, ShieldAlert, Award } from 'lucide-react';
import { PlayerState } from '../types/game';
import { sound } from '../utils/audio';
import { formatNaira } from '../utils/gameUtils';

interface TopBarProps {
  player: PlayerState;
  activeTab: 'operations' | 'terminal' | 'assembly' | 'tribunals';
  onSelectTab: (tab: 'operations' | 'terminal' | 'assembly' | 'tribunals') => void;
  isMuted: boolean;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onOpenBrief: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  player,
  activeTab,
  onSelectTab,
  isMuted,
  onToggleSound,
  onOpenRules,
  onOpenBrief,
}) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md sticky top-0 z-40">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('operations');
          }}
          className="text-base font-bold tracking-tight text-zinc-100 hover:text-amber-400 transition-colors whitespace-nowrap"
        >
          THE CABALS
          <span className="text-amber-500 font-mono text-[11px] ml-1.5 font-bold tracking-wider">
            MACRO-DOMINATION
          </span>
        </a>

        {player.traitorMarked && (
          <div
            title="Marked Traitor: 48hr Territory Raid Exposure!"
            className="flex items-center gap-1 text-xs text-red-400 font-mono"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
            <span className="hidden sm:inline">TRAITOR STAMP ({player.traitorRemainingHours}h)</span>
          </div>
        )}

        {player.prestigeBadges > 0 && (
          <div
            title={`Supreme Cabal Prestige Badges: ${player.prestigeBadges}`}
            className="flex items-center gap-1 text-xs text-amber-400 font-mono"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>★ {player.prestigeBadges}</span>
          </div>
        )}
      </div>

      {/* Zone 2: 4 concise single-line text navigation links */}
      <nav className="hidden md:flex items-center gap-7 text-xs uppercase tracking-wider font-medium text-zinc-400">
        <button
          onClick={() => {
            sound.playClick();
            onSelectTab('operations');
          }}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap pb-1 ${
            activeTab === 'operations' ? 'text-amber-400 border-b-2 border-amber-500 font-semibold' : ''
          }`}
        >
          Operations
        </button>
        <button
          onClick={() => {
            sound.playClick();
            onSelectTab('terminal');
          }}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap pb-1 ${
            activeTab === 'terminal' ? 'text-amber-400 border-b-2 border-amber-500 font-semibold' : ''
          }`}
        >
          Silent Ledger
        </button>
        <button
          onClick={() => {
            sound.playClick();
            onSelectTab('assembly');
          }}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap pb-1 ${
            activeTab === 'assembly' ? 'text-amber-400 border-b-2 border-amber-500 font-semibold' : ''
          }`}
        >
          Cabal Assembly
        </button>
        <button
          onClick={() => {
            sound.playClick();
            onSelectTab('tribunals');
          }}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap pb-1 ${
            activeTab === 'tribunals' ? 'text-amber-400 border-b-2 border-amber-500 font-semibold' : ''
          }`}
        >
          Tribunals & Defense
        </button>
        <button
          onClick={() => {
            sound.playClick();
            onOpenBrief();
          }}
          className="hover:text-zinc-200 transition-colors whitespace-nowrap text-amber-500 font-semibold"
        >
          Manifesto & Pitch
        </button>
        <button
          onClick={() => {
            sound.playClick();
            onOpenRules();
          }}
          className="hover:text-zinc-200 transition-colors whitespace-nowrap text-zinc-500"
        >
          Codex & Rules
        </button>
      </nav>

      {/* Zone 3: 1 primary action or status readout */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
            Hard Liquid Cash
          </div>
          <div className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
            {formatNaira(player.liquidCash)}
          </div>
        </div>

        <button
          onClick={onToggleSound}
          aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          className="p-1.5 text-zinc-400 hover:text-zinc-100 bg-zinc-900 border border-zinc-800 rounded transition-colors"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
