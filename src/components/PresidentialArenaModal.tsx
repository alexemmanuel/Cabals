import React, { useState } from 'react';
import {
  Award,
  Crown,
  ShieldCheck,
  ShieldAlert,
  Flame,
  RotateCcw,
  Sparkles,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { PlayerState } from '../types/game';
import { formatNaira } from '../utils/gameUtils';
import { sound } from '../utils/audio';

interface PresidentialArenaModalProps {
  player: PlayerState;
  onExecuteCampaignConquest: () => { won: boolean; message: string };
  onVoluntaryPrestigeReset: () => void;
  onClose: () => void;
}

export const PresidentialArenaModal: React.FC<PresidentialArenaModalProps> = ({
  player,
  onExecuteCampaignConquest,
  onVoluntaryPrestigeReset,
  onClose,
}) => {
  const [electionResult, setElectionResult] = useState<{
    tested: boolean;
    won: boolean;
    message: string;
  } | null>(null);

  const isPresident = player.rankId === 'president';
  const hasWonInfiniteGame = isPresident && player.presidentialTerm === 2 && player.presidentialYear >= 8;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-zinc-950 border border-amber-600/60 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Presidential Chamber Header with generated image */}
        <div className="relative h-44 w-full overflow-hidden">
          <img
            src="/src/assets/images/aso_rock_presidential_1792715561165.jpg"
            alt="Aso Rock Presidential Villa"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover filter brightness-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />

          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>Section 5: Presidential Arena & Infinite Win</span>
              </div>
              <h2 className="text-xl font-extrabold text-zinc-100 mt-0.5">
                Aso Rock Council Chamber
              </h2>
            </div>
            <div className="text-right text-xs font-mono text-zinc-400">
              PRESIDENTIAL YEAR: <strong className="text-amber-400">{player.presidentialYear || 1} / 8</strong>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {hasWonInfiniteGame ? (
            /* INFINITE WIN STATE */
            <div className="space-y-4 text-center py-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-500 mx-auto flex items-center justify-center text-amber-400 shadow-xl">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-amber-400 uppercase tracking-wide">
                THE INFINITE WIN ACHIEVED!
              </h3>
              <p className="text-xs text-zinc-300 max-w-lg mx-auto">
                You have survived continuous server-wide coalition wars, governed across two consecutive four-year terms (8 full years), and cemented your place as the Supreme Cabal of the Federal Republic.
              </p>

              <div className="p-4 rounded-xl bg-zinc-900 border border-amber-500/40 text-xs text-zinc-300 space-y-2 text-left max-w-lg mx-auto">
                <span className="font-bold text-amber-400 block uppercase tracking-wider text-[11px]">
                  The Ultimate Choice:
                </span>
                <p>
                  1. <strong>Remain at the Apex of Power:</strong> Stay as the Supreme Cabal, collecting multi-billion daily security votes and commanding all 11 peer slots.
                </p>
                <p>
                  2. <strong>Voluntary Prestige Reset:</strong> Reset your account back to Level 1 Clerk / Freelancer with a permanent Golden Supreme Cabal Eagle Victory Badge stamped onto your avatar profile for all players to see.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={onClose}
                  className="py-2.5 px-5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg transition-colors"
                >
                  Remain as Supreme Cabal
                </button>
                <button
                  onClick={() => {
                    sound.playVictory();
                    onVoluntaryPrestigeReset();
                  }}
                  className="py-2.5 px-5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-2 shadow-lg"
                >
                  <RotateCcw className="w-4 h-4" />
                  Voluntary Prestige Reset (+1 Badge)
                </button>
              </div>
            </div>
          ) : (
            /* REGULAR PRESIDENTIAL TENURE / CAMPAIGN CONQUEST */
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Term 1: Total Judicial Immunity */}
                <div className={`p-4 rounded-xl border ${
                  player.presidentialTerm === 1 && player.presidentialYear < 4
                    ? 'border-emerald-600/70 bg-emerald-950/20'
                    : 'border-zinc-800 bg-zinc-900/60'
                }`}>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="font-mono text-[11px] uppercase">First Term (Years 1–4)</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold text-zinc-100 mt-1">Total Judicial Immunity</h4>
                  <p className="text-zinc-400 mt-1 text-[11px]">
                    Court filing button is completely deactivated on your screen. You govern with total executive decree protection.
                  </p>
                </div>

                {/* Year 4: The Campaign Conquest */}
                <div className={`p-4 rounded-xl border ${
                  player.presidentialYear === 4
                    ? 'border-amber-500 bg-amber-950/20 ring-1 ring-amber-500/30'
                    : 'border-zinc-800 bg-zinc-900/60'
                }`}>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="font-mono text-[11px] uppercase">Year 4: Campaign Season</span>
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                  </div>
                  <h4 className="text-sm font-bold text-zinc-100 mt-1">Immunity Suspended</h4>
                  <p className="text-zinc-400 mt-1 text-[11px]">
                    To secure Second Term (Years 5–8), you must fund nationwide rallies, withstand rival coalition attacks, and win the national vote!
                  </p>
                </div>
              </div>

              {/* Campaign Conquest Trigger if in Year 4 */}
              {player.presidentialYear === 4 && (
                <div className="p-4 rounded-xl border border-amber-600/60 bg-amber-950/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-amber-300">Run National Re-election Campaign</h4>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Spend ₦5 Billion campaign war-chest to mobilize grassroots states and secure Second Term.
                      </p>
                    </div>

                    {!electionResult?.tested && (
                      <button
                        onClick={() => {
                          sound.playVictory();
                          const res = onExecuteCampaignConquest();
                          setElectionResult({ tested: true, won: res.won, message: res.message });
                        }}
                        disabled={player.liquidCash < 5_000_000_000}
                        className="py-2 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold text-xs rounded-lg transition-colors whitespace-nowrap"
                      >
                        Launch Campaign (₦5B)
                      </button>
                    )}
                  </div>

                  {electionResult && (
                    <div
                      className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                        electionResult.won
                          ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-300'
                          : 'border-red-800/80 bg-red-950/30 text-red-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {electionResult.won ? (
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                        <span>{electionResult.message}</span>
                      </div>
                      <button
                        onClick={onClose}
                        className="py-1 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded"
                      >
                        Return to Villa
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={onClose}
                  className="py-2 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-lg"
                >
                  Close Chamber
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
