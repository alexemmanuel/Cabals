import React, { useState } from 'react';
import {
  ShieldAlert,
  DollarSign,
  Scale,
  Swords,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { CrimeWaveEvent, District } from '../types/game';
import { formatNaira } from '../utils/gameUtils';
import { sound } from '../utils/audio';

interface CrimeWaveModalProps {
  crimeWave: CrimeWaveEvent;
  district: District;
  onResolveBribe: () => void;
  onResolveCourt: () => { won: boolean; message: string };
  onResolveStreetWar: () => { won: boolean; message: string };
  onClose: () => void;
}

export const CrimeWaveModal: React.FC<CrimeWaveModalProps> = ({
  crimeWave,
  district,
  onResolveBribe,
  onResolveCourt,
  onResolveStreetWar,
  onClose,
}) => {
  const [courtResult, setCourtResult] = useState<{
    tested: boolean;
    won: boolean;
    message: string;
  } | null>(null);

  const [streetWarResult, setStreetWarResult] = useState<{
    tested: boolean;
    won: boolean;
    message: string;
  } | null>(null);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-red-950/40 border-b border-red-900/60 p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-900/40 border border-red-700/80 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-red-400 uppercase tracking-wider font-semibold">
              <span>Section 3: Crime Wave Flash</span>
              <span>·</span>
              <span>{district.name}</span>
            </div>
            <h2 className="text-lg font-bold text-zinc-100 mt-0.5">{crimeWave.title}</h2>
            <p className="text-xs text-zinc-300 mt-1">{crimeWave.description}</p>
          </div>
        </div>

        {/* Option Tree Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 border-b border-zinc-800 pb-2">
            [THE CRIME WAVE OPTION TREE] — SELECT YOUR EXECUTIVE PATH:
          </div>

          {/* PATH 1: The Shady Peace (Collect Bribe & Ignore) */}
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase text-amber-500 font-semibold">
                  Path 1: The Shady Peace
                </span>
                <h3 className="text-sm font-bold text-zinc-100 mt-0.5">Collect the Bribe & Ignore It</h3>
                <ul className="text-xs text-zinc-400 space-y-1 mt-1.5 list-disc list-inside">
                  <li>Instantly pocket unrecorded dark cash: <strong>+{formatNaira(crimeWave.bribeOffer)}</strong></li>
                  <li>Public Legacy drops (-12%) and Audit Risk increases (+15%)</li>
                  <li><strong className="text-emerald-400">Protects you:</strong> No extra enemies activated; avoids ₦1M loss risk</li>
                </ul>
              </div>

              <button
                onClick={() => {
                  sound.playCash();
                  onResolveBribe();
                  onClose();
                }}
                className="py-2 px-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded-lg whitespace-nowrap transition-colors shadow-sm shrink-0"
              >
                Pocket {formatNaira(crimeWave.bribeOffer)}
              </button>
            </div>
          </div>

          {/* PATH 2: The Institutional Fight (The Courtroom) */}
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase text-blue-400 font-semibold">
                  Path 2: The Institutional Fight
                </span>
                <h3 className="text-sm font-bold text-zinc-100 mt-0.5">Intervene via the Courtroom</h3>
                <ul className="text-xs text-zinc-400 space-y-1 mt-1.5 list-disc list-inside">
                  <li>Random Court Decision rolls the dice (No 100% guarantees)</li>
                  <li><strong>IF FAVORABLE:</strong> Earn <strong>₦500,000 cash</strong> + 1x Legacy Multiplier boost (+15%)</li>
                  <li><strong>IF DISFAVORED:</strong> Activates aggressive player or game default enemies</li>
                </ul>
              </div>

              {!courtResult?.tested && (
                <button
                  onClick={() => {
                    sound.playGavel();
                    const res = onResolveCourt();
                    setCourtResult({ tested: true, won: res.won, message: res.message });
                  }}
                  className="py-2 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg whitespace-nowrap transition-colors shadow-sm shrink-0"
                >
                  File In Court
                </button>
              )}
            </div>

            {/* Court outcome display */}
            {courtResult && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                  courtResult.won
                    ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-300'
                    : 'border-red-800/80 bg-red-950/30 text-red-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {courtResult.won ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  <span>{courtResult.message}</span>
                </div>
                {courtResult.won && (
                  <button
                    onClick={onClose}
                    className="py-1 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded"
                  >
                    Dismiss Case
                  </button>
                )}
              </div>
            )}
          </div>

          {/* PATH 3: Regional Street Warfare (The Authority Clash) */}
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase text-red-400 font-semibold">
                  Path 3: Regional Street Warfare
                </span>
                <h3 className="text-sm font-bold text-zinc-100 mt-0.5">
                  Engage in Street Warfare (Authority Clash)
                </h3>
                <ul className="text-xs text-zinc-400 space-y-1 mt-1.5 list-disc list-inside">
                  <li>Deploy power, privilege, and authority with a <strong>60% baseline win probability</strong></li>
                  <li><strong>VICTORY:</strong> 2x Public Legacy Multiplier spike (+30%) + <strong>₦1,000,000 cash payout</strong></li>
                  <li><strong>FAILURE:</strong> 2x Public Legacy Penalty drop (-30%) + ₦1,000,000 civilian payout + lose security allies</li>
                </ul>
              </div>

              {!streetWarResult?.tested && (
                <button
                  onClick={() => {
                    sound.playSiren();
                    const res = onResolveStreetWar();
                    setStreetWarResult({ tested: true, won: res.won, message: res.message });
                  }}
                  className="py-2 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg whitespace-nowrap transition-colors shadow-sm shrink-0"
                >
                  Deploy Muscle (60% Odds)
                </button>
              )}
            </div>

            {/* Street War outcome display */}
            {streetWarResult && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                  streetWarResult.won
                    ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-300'
                    : 'border-red-800/80 bg-red-950/30 text-red-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {streetWarResult.won ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  <span>{streetWarResult.message}</span>
                </div>
                <button
                  onClick={onClose}
                  className="py-1 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded"
                >
                  Close Report
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
