import React, { useState } from 'react';
import {
  Users,
  Shield,
  ShieldAlert,
  Flame,
  Clock,
  Handshake,
  TrendingUp,
  AlertOctagon,
  Sparkles,
  Lock,
  Layers,
} from 'lucide-react';
import { AllianceOutcome, PeerCabal, PlayerState } from '../types/game';
import { RANKS } from '../data/initialData';
import { formatNaira, formatNumber } from '../utils/gameUtils';
import { sound } from '../utils/audio';
import { CoalitionFormationModal } from './CoalitionFormationModal';

interface CabalAssemblyLoungeProps {
  player: PlayerState;
  peers: PeerCabal[];
  onProposeCoalition: (
    peer: PeerCabal,
    stakedCash: number,
    stakedMuscle: number,
    bypassUsed: boolean
  ) => void;
  onRequestBailout: (peer: PeerCabal) => void;
}

export const CabalAssemblyLounge: React.FC<CabalAssemblyLoungeProps> = ({
  player,
  peers,
  onProposeCoalition,
  onRequestBailout,
}) => {
  const currentRank = RANKS[player.rankId];
  const isUnlocked = currentRank.level >= 2;
  const maxSlots = currentRank.peerSlots;
  const activeAllies = peers.filter((p) => p.relationshipStatus === 'Allied');
  const activeEnemies = peers.filter((p) => p.relationshipStatus === 'Enemy');

  const [showFormationModal, setShowFormationModal] = useState<boolean>(false);
  const [targetPeerId, setTargetPeerId] = useState<string>('');

  if (!isUnlocked) {
    return (
      <div className="p-8 rounded-xl border border-zinc-800 bg-zinc-900/60 text-center space-y-4 max-w-2xl mx-auto my-12 font-mono">
        <div className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 mx-auto flex items-center justify-center text-zinc-500">
          <Lock className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-zinc-100">Cabal Assembly Lounge Locked</h3>
        <p className="text-xs text-zinc-400 max-w-md mx-auto">
          As a Level 1 Clerk or Street Freelancer, you hold 0 peer connection slots. You must satisfy the permanent level-up rules and ascend to <strong>Rank 2 (Imam or Pastor / Grassroots Boss)</strong> to unlock access to the multiplayer syndicate network (5 to 11 peer slots).
        </p>
        <div className="text-xs font-mono text-amber-500">
          Requirement: ₦5,000,000 Cash · 40% Public Legacy · 100 City Boys
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="rounded-xl border border-zinc-800 bg-[#0B0F19] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-500 font-semibold">
              MODULE 1 & SECTION 2: CABAL ASSEMBLY LOUNGE
            </span>
            <span className="text-xs text-zinc-500">·</span>
            <span className="text-xs text-zinc-400">Algorithmic Coalitions & Enmity Clocks</span>
          </div>
          <h2 className="text-xl font-bold text-zinc-100 mt-0.5">
            The Cabal Assembly Lounge (Rank 2+ Active)
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Launch the high-density Coalition Formation Console to allocate escrow commitments and evaluate mergers through the Algorithmic Merger engine.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="text-right">
              <div className="text-zinc-500 text-[10px]">PEER SLOTS</div>
              <div className="text-sm font-bold text-zinc-100 tabular-nums">
                {activeAllies.length} / {maxSlots}
              </div>
            </div>
            <div className="text-right">
              <div className="text-zinc-500 text-[10px]">ACTIVE ENEMIES</div>
              <div className="text-sm font-bold text-red-400 tabular-nums">
                {activeEnemies.length} (2-Yr)
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setTargetPeerId('');
              setShowFormationModal(true);
            }}
            className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>Launch Formation Console</span>
          </button>
        </div>
      </div>

      {/* Traitor Banner if active */}
      {player.traitorMarked && (
        <div className="p-4 rounded-xl border border-red-700/60 bg-red-950/20 flex items-center justify-between gap-4 font-mono">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-red-200">
                OUTCOME B: LEAKED BETRAYAL (THE BACKSTAB) ACTIVE
              </h4>
              <p className="text-[11px] text-red-300/80">
                A red broken-dagger "Traitor" icon is stamped on your avatar profile for {player.traitorRemainingHours} hours. Your territories are vulnerable to rival raids!
              </p>
            </div>
          </div>
          <div className="text-xs font-mono text-red-400 font-bold whitespace-nowrap">
            {player.traitorRemainingHours}h Left
          </div>
        </div>
      )}

      {/* Peers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {peers.slice(0, maxSlots + 3).map((peer) => {
          const isAllied = peer.relationshipStatus === 'Allied';
          const isEnemy = peer.relationshipStatus === 'Enemy';

          return (
            <div
              key={peer.id}
              className={`p-4 rounded-xl border text-xs flex flex-col justify-between space-y-4 ${
                isAllied
                  ? 'border-emerald-700/60 bg-emerald-950/15'
                  : isEnemy
                  ? 'border-red-800/60 bg-red-950/20'
                  : 'border-zinc-800 bg-[#0B0F19]'
              }`}
            >
              <div>
                {/* Status Bar */}
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] text-zinc-400 uppercase">
                    {peer.rankTitle}
                  </span>
                  {isAllied ? (
                    <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                      <Handshake className="w-3.5 h-3.5" /> Allied ({peer.allianceTimerYears}y)
                    </span>
                  ) : isEnemy ? (
                    <span className="text-[11px] font-bold text-red-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" /> Enemy ({peer.enmityTimerYears}y Clock)
                    </span>
                  ) : (
                    <span className="text-[11px] text-zinc-500 font-mono">Neutral Peer</span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-zinc-100">{peer.name}</h3>
                <span className="text-[11px] text-amber-500 font-mono italic">"{peer.alias}"</span>

                {peer.isPoliticalSeatHolder && (
                  <div className="mt-1.5 flex items-center gap-1 text-[10px] text-blue-400 font-mono bg-blue-950/40 border border-blue-900/60 px-2 py-0.5 rounded w-fit">
                    <Shield className="w-3 h-3 text-blue-400" />
                    <span>HOLDS SEAT: 3-YR COURT IMMUNITY</span>
                  </div>
                )}

                {/* Metrics */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-mono border-t border-zinc-800/80 pt-2.5">
                  <div>
                    <span className="text-zinc-500">Liquid Cash:</span>
                    <div className="text-zinc-200 font-semibold">{formatNaira(peer.liquidCash)}</div>
                  </div>
                  <div>
                    <span className="text-zinc-500">City Boys:</span>
                    <div className="text-zinc-200 font-semibold">{formatNumber(peer.cityBoys)}</div>
                  </div>
                  <div>
                    <span className="text-zinc-500">Audit Risk:</span>
                    <div className={peer.auditRisk > 60 ? 'text-red-400' : 'text-zinc-300'}>
                      {peer.auditRisk}%
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-500">Laundering:</span>
                    <div className={peer.launderingExposure > 60 ? 'text-red-400' : 'text-zinc-300'}>
                      {peer.launderingExposure}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                {isAllied ? (
                  <div className="space-y-1.5 font-mono">
                    <div className="text-[11px] text-emerald-400 text-center font-medium">
                      Authority & Assets Merged · {peer.allianceTimerYears}y Active
                    </div>
                    {/* Private Partnership Bailout Button */}
                    <button
                      onClick={() => {
                        sound.playCash();
                        onRequestBailout(peer);
                      }}
                      className="w-full py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Request Partnership Bailout
                    </button>
                  </div>
                ) : isEnemy ? (
                  <div className="p-2 rounded bg-red-950/40 border border-red-900/60 text-center text-[11px] text-red-300 space-y-1 font-mono">
                    <div className="font-bold flex items-center justify-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> 2-Year Enmity Clock Ticking
                    </div>
                    <p className="text-[10px] text-zinc-400 font-sans">
                      Threat tag auto-resets upon reaching 0. Tactical asset probes permitted.
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setTargetPeerId(peer.id);
                      setShowFormationModal(true);
                    }}
                    className="w-full py-2 px-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm font-mono"
                  >
                    <Handshake className="w-3.5 h-3.5" />
                    Propose Coalition via Console
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Module 1: Coalition Formation Console Modal */}
      {showFormationModal && (
        <CoalitionFormationModal
          player={player}
          peers={peers}
          initialSelectedPeerId={targetPeerId}
          onProposeCoalition={onProposeCoalition}
          onClose={() => setShowFormationModal(false)}
        />
      )}
    </div>
  );
};
