import React, { useState } from 'react';
import {
  X,
  Shield,
  Handshake,
  Sparkles,
  AlertTriangle,
  Loader2,
  DollarSign,
  Users,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import { PeerCabal, PlayerState } from '../types/game';
import { formatNaira, formatNumber } from '../utils/gameUtils';
import { sound } from '../utils/audio';

interface CoalitionFormationModalProps {
  player: PlayerState;
  peers: PeerCabal[];
  initialSelectedPeerId?: string;
  onProposeCoalition: (
    peer: PeerCabal,
    stakedCash: number,
    stakedMuscle: number,
    bypassUsed: boolean
  ) => void;
  onClose: () => void;
}

export const CoalitionFormationModal: React.FC<CoalitionFormationModalProps> = ({
  player,
  peers,
  initialSelectedPeerId,
  onProposeCoalition,
  onClose,
}) => {
  const eligiblePeers = peers.filter(
    (p) => p.relationshipStatus !== 'Allied' && p.relationshipStatus !== 'Traitor'
  );

  const [selectedPeerId, setSelectedPeerId] = useState<string>(
    initialSelectedPeerId || (eligiblePeers.length > 0 ? eligiblePeers[0].id : '')
  );

  // Step 2: Escrow Staking commitments
  const [stakedCash, setStakedCash] = useState<number>(
    Math.min(player.liquidCash, 50_000_000)
  );
  const [stakedMuscle, setStakedMuscle] = useState<number>(
    Math.min(player.cityBoysCount, 250)
  );

  // Override Bypass state
  const [overrideBypassActive, setOverrideBypassActive] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Ready to deploy merger request. (Warning: Rejection triggers 2-Year Enmity Lock).'
  );

  const selectedPeer = peers.find((p) => p.id === selectedPeerId);
  const hasHighLeverage = player.politicalClout > 60;

  // Validation
  const canPropose =
    !isProcessing &&
    selectedPeerId &&
    stakedCash >= 0 &&
    player.liquidCash >= stakedCash &&
    player.cityBoysCount >= stakedMuscle;

  const handleProposeClick = () => {
    if (!selectedPeer) return;
    sound.playClick();
    setIsProcessing(true);
    setStatusMessage('PROCESSING: Interfacing with Lagos syndicate microservice broker...');

    setTimeout(() => {
      onProposeCoalition(selectedPeer, stakedCash, stakedMuscle, overrideBypassActive);
      setIsProcessing(false);
      onClose();
    }, 1200);
  };

  const handleOverrideBypass = () => {
    if (!hasHighLeverage || isProcessing) return;
    sound.playClick();
    setOverrideBypassActive(true);
    setStatusMessage('OVERRIDE ACTIVE: 25 Clout points committed! Backend synergy formula weights altered in your favor.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none">
      {/* High-density financial terminal interface on dark carbon backdrop (#0B0F19) */}
      <div className="w-full max-w-4xl bg-[#0B0F19] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col font-mono text-zinc-300">
        {/* PANEL HEADER */}
        <div className="bg-[#0e1422] border-b border-zinc-800/90 px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="font-bold text-xs uppercase tracking-wider text-zinc-100">
              PANEL: COALITION FORMATION CONSOLE
            </span>
            <span className="text-zinc-600">|</span>
            <span className="text-[11px] text-zinc-500">CABAL ASSEMBLY ENGINE</span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            disabled={isProcessing}
            className="p-1 text-zinc-400 hover:text-zinc-100 transition-colors"
            title="Close Console"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: SELECT PEER FROM ACTIVE ROTATION LIST */}
        <div className="p-5 border-b border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-400 tracking-wider">
              [STEP 1: SELECT PEER FROM ACTIVE ROTATION LIST]
            </span>
            <span className="text-zinc-500 text-[11px]">
              Available Rotation: {eligiblePeers.length} Peers
            </span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {eligiblePeers.map((peer) => {
              const isSelected = selectedPeerId === peer.id;
              const isEnemy = peer.relationshipStatus === 'Enemy';

              return (
                <div
                  key={peer.id}
                  onClick={() => {
                    if (!isProcessing) {
                      sound.playClick();
                      setSelectedPeerId(peer.id);
                    }
                  }}
                  className={`p-3 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-emerald-500 bg-[#121c2e] shadow-sm'
                      : 'border-zinc-800/90 bg-[#0d1320] hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-400'
                          : 'border-zinc-700 bg-zinc-900'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 bg-emerald-400 rounded-xs" />}
                    </div>
                    <div>
                      <span className="font-bold text-zinc-100">{peer.name}</span>
                      <span className="text-zinc-500 ml-2">"{peer.alias}"</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-[11px] text-zinc-400 font-mono shrink-0">
                    <span>Rank: <strong className="text-zinc-200">{peer.rankTitle}</strong></span>
                    <span>Liquidity: <strong className="text-emerald-400">{formatNaira(peer.liquidCash)}</strong></span>
                    <span>Legacy: <strong className="text-amber-400">{peer.publicLegacy}%</strong></span>
                    <span>Exposure: <strong className={peer.launderingExposure > 60 ? 'text-red-400' : 'text-zinc-300'}>{peer.launderingExposure}%</strong></span>
                    {isEnemy && (
                      <span className="text-red-400 font-bold">[{peer.enmityTimerYears}y ENMITY]</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STEP 2: ALLOCATE ESCROW RE-BANKROLLING COMMITMENT */}
        <div className="p-5 border-b border-zinc-800/80 space-y-4">
          <div className="text-xs font-bold text-emerald-400 tracking-wider">
            [STEP 2: ALLOCATE ESCROW RE-BANKROLLING COMMITMENT]
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Staked Cash Slider */}
            <div className="bg-[#0e1422] p-4 rounded-lg border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  Staked Cash for Joint Plazas
                </span>
                <span className="font-bold text-emerald-400 text-sm">
                  {formatNaira(stakedCash)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setStakedCash((prev) => Math.max(0, prev - 10_000_000))}
                  className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-bold"
                >
                  [ - ]
                </button>
                <input
                  type="range"
                  min="0"
                  max={Math.max(50_000_000, player.liquidCash)}
                  step="5000000"
                  value={stakedCash}
                  disabled={isProcessing}
                  onChange={(e) => setStakedCash(Number(e.target.value))}
                  className="flex-1 accent-emerald-500 cursor-pointer"
                />
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() =>
                    setStakedCash((prev) =>
                      Math.min(player.liquidCash, prev + 10_000_000)
                    )
                  }
                  className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-bold"
                >
                  [ + ]
                </button>
              </div>
              <div className="text-[10px] text-zinc-500">
                Available Wallet: {formatNaira(player.liquidCash)}
              </div>
            </div>

            {/* Staked City Boys Deployments Slider */}
            <div className="bg-[#0e1422] p-4 rounded-lg border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  Staked [City Boys] Deployments
                </span>
                <span className="font-bold text-amber-400 text-sm">
                  {formatNumber(stakedMuscle)} Units
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setStakedMuscle((prev) => Math.max(0, prev - 50))}
                  className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-bold"
                >
                  [ - ]
                </button>
                <input
                  type="range"
                  min="0"
                  max={Math.max(250, player.cityBoysCount)}
                  step="25"
                  value={stakedMuscle}
                  disabled={isProcessing}
                  onChange={(e) => setStakedMuscle(Number(e.target.value))}
                  className="flex-1 accent-amber-500 cursor-pointer"
                />
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() =>
                    setStakedMuscle((prev) =>
                      Math.min(player.cityBoysCount, prev + 50)
                    )
                  }
                  className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-bold"
                >
                  [ + ]
                </button>
              </div>
              <div className="text-[10px] text-zinc-500">
                Available Muscle: {formatNumber(player.cityBoysCount)} Units
              </div>
            </div>
          </div>
        </div>

        {/* ACTION MATRIX MATRIX */}
        <div className="p-5 space-y-4">
          <div className="text-xs font-bold text-zinc-400 tracking-wider">
            ACTION MATRIX MATRIX
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* BUTTON 1: PROPOSE COALITION (btn_propose_alliance) */}
            <button
              id="btn_propose_alliance"
              type="button"
              disabled={!canPropose || isProcessing}
              onClick={handleProposeClick}
              className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                canPropose && !isProcessing
                  ? 'border-emerald-500 text-emerald-400 hover:bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.15)] cursor-pointer'
                  : 'border-zinc-800 text-zinc-600 bg-zinc-900/40 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider">
                  BUTTON: PROPOSE COALITION
                </span>
                {isProcessing && (
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                )}
              </div>
              <div className="text-[11px] text-zinc-400 mt-2 font-mono">
                ID: <span className="text-emerald-300">btn_propose_alliance</span>
              </div>
              <div className="text-[10px] text-zinc-500 mt-1">
                Style: Neon Green Border · Action: Fires System Logic
              </div>
            </button>

            {/* BUTTON 2: OVERRIDE BYPASS (btn_bribe_judiciary) */}
            <button
              id="btn_bribe_judiciary"
              type="button"
              disabled={!hasHighLeverage || overrideBypassActive || isProcessing}
              onClick={handleOverrideBypass}
              className={`p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                hasHighLeverage && !overrideBypassActive && !isProcessing
                  ? 'border-amber-500 text-amber-400 hover:bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.15)] cursor-pointer'
                  : 'border-zinc-800/80 text-zinc-600 bg-zinc-900/30 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider">
                  BUTTON: OVERRIDE BYPASS
                </span>
                {overrideBypassActive && (
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                )}
              </div>
              <div className="text-[11px] text-zinc-400 mt-2 font-mono">
                ID: <span className="text-amber-300">btn_bribe_judiciary</span>
              </div>
              <div className="text-[10px] text-zinc-500 mt-1">
                Style: Neon Amber Border · Clout: {player.politicalClout}% {hasHighLeverage ? '(Unlocked >60%)' : '(Locked: Need Clout >60%)'}
              </div>
            </button>
          </div>
        </div>

        {/* STATUS TICKER */}
        <div className="bg-[#0e1422] border-t border-zinc-800/90 px-5 py-3 text-xs flex items-center gap-2">
          <span className="font-bold text-zinc-400 uppercase tracking-wider">
            STATUS TICKER:
          </span>
          <span className="text-amber-400 truncate font-mono">
            {statusMessage}
          </span>
        </div>
      </div>
    </div>
  );
};
