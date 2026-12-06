import React, { useState } from 'react';
import {
  Scale,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Gavel,
  Briefcase,
  UserX,
  FileText,
  DollarSign,
  TrendingDown,
} from 'lucide-react';
import { PeerCabal, PlayerState } from '../types/game';
import { RANKS } from '../data/initialData';
import { formatNaira } from '../utils/gameUtils';
import { sound } from '../utils/audio';

interface TribunalAndProbesViewProps {
  player: PlayerState;
  peers: PeerCabal[];
  onFightTribunal: (lawyerFee: number) => { won: boolean; message: string };
  onLaunchAssetProbe: (peer: PeerCabal) => { success: boolean; message: string; darkSiphoned: number };
}

export const TribunalAndProbesView: React.FC<TribunalAndProbesViewProps> = ({
  player,
  peers,
  onFightTribunal,
  onLaunchAssetProbe,
}) => {
  const currentRank = RANKS[player.rankId];
  const [activeLawyerTier, setActiveLawyerTier] = useState<number>(1);
  const [tribunalStatus, setTribunalStatus] = useState<{
    tested: boolean;
    won: boolean;
    message: string;
  } | null>(null);

  const [probeResult, setProbeResult] = useState<{
    tested: boolean;
    success: boolean;
    message: string;
  } | null>(null);

  const activeEnemies = peers.filter((p) => p.relationshipStatus === 'Enemy');
  const sovereignPassActive = player.publicLegacy >= 80;

  // Lawyer defense retainers
  const defenseTiers = [
    { tier: 1, name: 'Mainland High Court Solicitor', fee: 500_000, winBonus: 0, desc: 'Competent standard legal defense.' },
    { tier: 2, name: 'Senior Advocate of Nigeria (SAN)', fee: 3_000_000, winBonus: 25, desc: 'Constitutional juggernaut with deep judicial ties.' },
    { tier: 3, name: 'Supreme Court Retired Justice Chamber', fee: 15_000_000, winBonus: 50, desc: 'Unmatched bench influence and procedural technicalities.' },
  ];

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-500 font-semibold">
              Section 4: Legal & Asset Enforcement
            </span>
            <span className="text-xs text-zinc-500">·</span>
            <span className="text-xs text-zinc-400">Judicial Tribunals & The Step-Down Clause</span>
          </div>
          <h2 className="text-xl font-bold text-zinc-100 mt-0.5">
            Judicial Tribunals & Asset Probes
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            In The Cabals, there is no player jail—the law strikes through systematic demotions, title revocations,
            and total balance resets. If an Impeachment Tribunal succeeds against your office, The Step-Down Clause triggers immediately.
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-xs text-zinc-500 font-mono">SOVEREIGN PASS STATUS</div>
          <div className="text-sm font-bold font-mono">
            {sovereignPassActive ? (
              <span className="text-amber-400 flex items-center justify-end gap-1">
                <ShieldCheck className="w-4 h-4" /> WAIVED (Legacy 80%+)
              </span>
            ) : (
              <span className="text-zinc-300">SUBJECT TO AUDIT PROBES</span>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Active Case & Enemy Asset Probes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* IMPEACHMENT TRIBUNAL ARENA */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
          <div className="border-b border-zinc-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Scale className="w-4 h-4 text-red-400" />
                Impeachment Tribunal Proceedings
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                The Step-Down Clause drops defeated office-holders back to their preceding rank.
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-500">HIGH COURT ALIGNED</span>
          </div>

          {currentRank.level <= 1 ? (
            <p className="text-xs text-zinc-500 py-4">
              You are currently a Level 1 Clerk. You hold no formal political seat subject to impeachment.
            </p>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-lg border border-red-900/40 bg-red-950/20 text-zinc-300 space-y-1">
                <div className="font-bold text-red-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  Active Investigation Risk: {player.auditRisk}% Audit / {player.launderingExposure}% Laundering
                </div>
                <p className="text-[11px] text-zinc-400">
                  {sovereignPassActive
                    ? 'Because your Public Legacy is 80%+, the system waives court filings against you!'
                    : 'Rival coalitions or federal prosecutors can file for immediate impeachment trial.'}
                </p>
              </div>

              {/* Retain Legal Counsel */}
              <div>
                <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium font-mono">
                  Select Legal Defense Counsel:
                </span>
                <div className="space-y-2 mt-2">
                  {defenseTiers.map((tier) => (
                    <div
                      key={tier.tier}
                      onClick={() => setActiveLawyerTier(tier.tier)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                        activeLawyerTier === tier.tier
                          ? 'border-amber-500 bg-zinc-800/80 ring-1 ring-amber-500/20'
                          : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-zinc-200">{tier.name}</div>
                        <div className="text-[11px] text-zinc-400">{tier.desc}</div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-amber-400 font-bold">{formatNaira(tier.fee)}</div>
                        <div className="text-emerald-400 text-[10px]">+{tier.winBonus}% Chance</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => {
                  sound.playGavel();
                  const selectedFee = defenseTiers.find((t) => t.tier === activeLawyerTier)?.fee || 500_000;
                  const res = onFightTribunal(selectedFee);
                  setTribunalStatus({ tested: true, won: res.won, message: res.message });
                }}
                disabled={player.liquidCash < (defenseTiers.find((t) => t.tier === activeLawyerTier)?.fee || 0)}
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 shadow"
              >
                <Gavel className="w-4 h-4" />
                <span>Test Legal Standing & Face Tribunal</span>
              </button>

              {tribunalStatus && (
                <div
                  className={`p-3 rounded-lg border text-xs ${
                    tribunalStatus.won
                      ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-300'
                      : 'border-red-800/80 bg-red-950/30 text-red-300'
                  }`}
                >
                  <p className="font-semibold">{tribunalStatus.message}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ASSET PROBES AGAINST POLITICAL ENEMIES */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
          <div className="border-b border-zinc-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-amber-500" />
                Tactical Asset Probes (Enemy Targets)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Target political enemies bound under the 2-year clock with audit probes to freeze revenue and siphon dark cash.
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-500">{activeEnemies.length} TARGETS</span>
          </div>

          {activeEnemies.length === 0 ? (
            <div className="p-6 rounded-lg bg-zinc-900/60 border border-zinc-800 text-center space-y-2">
              <UserX className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-xs text-zinc-400">
                You currently have no active Political Enemies. Proposing a coalition that gets rejected (Outcome C) activates a 2-year enmity clock, granting tactical probe rights!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeEnemies.map((enemy) => (
                <div
                  key={enemy.id}
                  className="p-3.5 rounded-lg border border-red-900/50 bg-red-950/20 flex flex-col justify-between space-y-2.5 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-zinc-100">{enemy.name}</h4>
                      <span className="text-[11px] text-zinc-400">{enemy.rankTitle} · {enemy.enmityTimerYears}y Enmity Clock</span>
                    </div>
                    <span className="font-mono text-xs text-red-400 font-semibold">
                      {formatNaira(enemy.liquidCash)}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      sound.playClick();
                      const res = onLaunchAssetProbe(enemy);
                      setProbeResult({ tested: true, success: res.success, message: res.message });
                    }}
                    className="w-full py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold rounded transition-colors flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    Launch Asset Audit & Probe (Cost: ₦500K)
                  </button>
                </div>
              ))}
            </div>
          )}

          {probeResult && (
            <div
              className={`p-3 rounded-lg border text-xs ${
                probeResult.success
                  ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-300'
                  : 'border-red-800/80 bg-red-950/30 text-red-300'
              }`}
            >
              <p className="font-semibold">{probeResult.message}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
