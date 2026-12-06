import React, { useState } from 'react';
import {
  SlidersHorizontal,
  DollarSign,
  ShieldCheck,
  ShieldAlert,
  Users,
  Briefcase,
  AlertCircle,
  ArrowUpRight,
  TrendingUp,
  Lock,
  Unlock,
  Building2,
  Check,
} from 'lucide-react';
import {
  District,
  InfrastructureProject,
  LaunderingChannel,
  PlayerEstate,
  PlayerRankId,
  PlayerState,
  PlayerTask,
  SilentLedger,
} from '../types/game';
import { LAUNDERING_CHANNELS, RANKS } from '../data/initialData';
import { calculateSilentLedger, formatNaira, formatNumber } from '../utils/gameUtils';
import { sound } from '../utils/audio';

interface DashboardViewProps {
  player: PlayerState;
  districts: District[];
  infrastructure: InfrastructureProject[];
  estates: PlayerEstate[];
  tasks: PlayerTask[];
  onRecruitCityBoys: (count: number, cost: number) => void;
  onDeployCityBoys: (districtId: string, count: number) => void;
  onLaunderDarkMoney: (channel: LaunderingChannel) => void;
  onDispatchDirective: (type: 'tax_relief' | 'toll_strike' | 'intel_probe') => void;
  onAttemptLevelUp: () => void;
  onSwitchLifecycleTrack: (track: 'INSIDE_BUREAUCRAT' | 'OUTSIDE_FREELANCER') => void;
  onProgressTask: (taskId: string) => void;
  onClaimTaskReward: (taskId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  player,
  districts,
  infrastructure,
  estates,
  tasks,
  onRecruitCityBoys,
  onDeployCityBoys,
  onLaunderDarkMoney,
  onDispatchDirective,
  onAttemptLevelUp,
  onSwitchLifecycleTrack,
  onProgressTask,
  onClaimTaskReward,
}) => {
  const [selectedLaunderChannel, setSelectedLaunderChannel] = useState<string>(LAUNDERING_CHANNELS[0].id);
  const [selectedDeployDistrict, setSelectedDeployDistrict] = useState<string>(districts[0].id);
  const [deployCount, setDeployCount] = useState<number>(50);

  const silentLedger: SilentLedger = calculateSilentLedger(player, districts, infrastructure, estates);
  const currentRank = RANKS[player.rankId];

  // Next rank calculation
  const rankLevels: PlayerRankId[] = [
    'clerk',
    'imam_pastor',
    'lg_chairman',
    'assembly_member',
    'senator',
    'governor',
    'president',
  ];
  const currentIdx = rankLevels.indexOf(player.rankId);
  const isMaxRank = currentIdx >= rankLevels.length - 1;
  const nextRank = !isMaxRank ? RANKS[rankLevels[currentIdx + 1]] : null;

  // Level-up condition checks
  const playerSectorsCount = districts.filter((d) => d.controlledBy === 'Player').length;
  const hasCash = nextRank ? player.liquidCash >= nextRank.requiredCash : true;
  const hasLegacy = nextRank ? player.publicLegacy >= nextRank.requiredLegacy : true;
  const hasMuscleOrSectors = nextRank
    ? player.cityBoysCount >= nextRank.requiredMuscleOrSectors.cityBoys ||
      playerSectorsCount >= nextRank.requiredMuscleOrSectors.sectors
    : true;

  const canLevelUp = nextRank ? hasCash && hasLegacy && hasMuscleOrSectors : false;

  // Sovereign Pass check
  const sovereignPassActive = player.publicLegacy >= 80;

  return (
    <div className="space-y-6">
      {/* Top Ledger Strip: High-density financial metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Hard Liquid Cash */}
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/60 flex flex-col justify-between">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Hard Liquid Cash
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1 tabular-nums">
            {formatNaira(player.liquidCash)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Condition 1 Gate Asset
          </div>
        </div>

        {/* Dark Liquidity (Unlaundered) */}
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/60 flex flex-col justify-between">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Dark Liquidity
          </div>
          <div className="text-xl font-bold font-mono text-amber-400 mt-1 tabular-nums">
            {formatNaira(player.darkLiquidity)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Requires Laundering Run
          </div>
        </div>

        {/* Public Legacy / Economy Shield */}
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            <span>Public Legacy</span>
            {sovereignPassActive && (
              <span className="text-amber-400 font-bold">SOVEREIGN PASS</span>
            )}
          </div>
          <div className="text-xl font-bold font-mono text-zinc-100 mt-1 tabular-nums flex items-baseline gap-1.5">
            <span className={sovereignPassActive ? 'text-amber-400' : 'text-zinc-100'}>
              {player.publicLegacy}%
            </span>
            <span className="text-xs text-zinc-500 font-normal">/ 100%</span>
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 truncate">
            {sovereignPassActive
              ? 'Audits completely waived by popularity'
              : 'Target 80%+ to unlock Sovereign Pass'}
          </div>
        </div>

        {/* Audit Risk & Laundering Exposure */}
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/60 flex flex-col justify-between">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Audit & Laundering Exposure
          </div>
          <div className="text-xl font-bold font-mono mt-1 tabular-nums flex items-baseline gap-2">
            <span className={player.auditRisk > 60 ? 'text-red-400' : 'text-zinc-300'}>
              {player.auditRisk}%
            </span>
            <span className="text-xs text-zinc-500">|</span>
            <span className={player.launderingExposure > 60 ? 'text-red-400' : 'text-zinc-300'}>
              {player.launderingExposure}%
            </span>
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            {sovereignPassActive ? 'Overridden by Public Legacy' : 'Tribunal filing threshold: 65%'}
          </div>
        </div>
      </div>

      {/* SYMMETRICAL RISK TRACKS & POLITICAL CLOUT LEVERAGE */}
      <div className="p-5 rounded-xl border border-zinc-800 bg-[#0B0F19] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-500 font-bold">
                SYMMETRICAL RISK TRACKS
              </span>
              <span className="text-zinc-600">·</span>
              <span className="text-xs text-zinc-400">Startup Lifecycle Origin</span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Every player spawns inside a rented room. Choose between the bureaucratic inside track or the corporate outside track.
            </p>
          </div>

          {/* Political Clout / Leverage Bar */}
          <div className="bg-zinc-900/90 border border-zinc-800 px-3.5 py-2 rounded-lg text-right font-mono">
            <div className="text-[10px] text-zinc-400 uppercase tracking-wider">
              Political Clout (Leverage)
            </div>
            <div className="text-sm font-bold text-amber-400 tabular-nums flex items-center justify-end gap-1.5">
              <span>{player.politicalClout}%</span>
              {player.politicalClout > 60 ? (
                <span className="text-[10px] text-emerald-400 font-sans font-semibold">
                  (BYPASS UNLOCKED &gt;60%)
                </span>
              ) : (
                <span className="text-[10px] text-zinc-500 font-sans">
                  (Need &gt;60% for Override)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Track Selection Switch */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div
            onClick={() => {
              sound.playClick();
              onSwitchLifecycleTrack('INSIDE_BUREAUCRAT');
            }}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              player.lifecycleTrack === 'INSIDE_BUREAUCRAT'
                ? 'border-blue-500 bg-blue-950/20 shadow-md ring-1 ring-blue-500/20'
                : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                The Inside Track (Clerk / Civil Servant)
              </span>
              {player.lifecycleTrack === 'INSIDE_BUREAUCRAT' && (
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-mono font-bold">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-300 mt-1.5">
              Exploits bureaucratic friction to siphon file fees while keeping internal <strong>AUDIT RISK</strong> under wraps.
            </p>
            <div className="mt-2 text-[11px] font-mono text-zinc-500">
              Siphoned Capital: <strong className="text-zinc-200">{formatNaira(player.siphonedCapitalTotal)}</strong>
            </div>
          </div>

          <div
            onClick={() => {
              sound.playClick();
              onSwitchLifecycleTrack('OUTSIDE_FREELANCER');
            }}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              player.lifecycleTrack === 'OUTSIDE_FREELANCER'
                ? 'border-emerald-500 bg-emerald-950/20 shadow-md ring-1 ring-emerald-500/20'
                : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                The Outside Track (Private Freelancer)
              </span>
              {player.lifecycleTrack === 'OUTSIDE_FREELANCER' && (
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono font-bold">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-300 mt-1.5">
              Siphons corporate bid fraud allocations, washes dirty capital for inside allies, managing <strong>LAUNDERING EXPOSURE</strong>.
            </p>
            <div className="mt-2 text-[11px] font-mono text-zinc-500">
              Offshore Velocity: <strong className="text-emerald-400">High Arbitrage</strong>
            </div>
          </div>
        </div>
      </div>

      {/* MODULE 2: CABAL TASK ALLOCATION ENGINE (AUTOMATED TASK SHUFFLER) */}
      <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/70 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-500 font-bold">
                MODULE 2: CabalTaskAllocationEngine
              </span>
              <span className="text-zinc-600">·</span>
              <span className="text-xs text-zinc-400">Deterministic Task Fork</span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Symmetrical target framework generating dynamic task seeds according to Rules 2a & 2b.
            </p>
          </div>
          <div className="text-right text-xs font-mono">
            <span className="text-zinc-500">COMPLETED TASKS: </span>
            <strong className="text-zinc-200">{player.tasksCompletedCount}</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                task.completed
                  ? 'border-emerald-800/80 bg-emerald-950/20'
                  : 'border-zinc-800 bg-[#0d1320]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-amber-400 uppercase font-bold">
                    [{task.type}: {task.entity}]
                  </span>
                  <span className="text-zinc-500">{task.trackFork}</span>
                </div>
                <h4 className="text-sm font-bold text-zinc-100 mt-1">{task.title}</h4>
                <p className="text-xs text-zinc-400 mt-1">{task.description}</p>
                <div className="mt-2 text-xs font-mono text-zinc-400 flex items-center justify-between">
                  <span>Req. Public Legacy: <strong className="text-zinc-200">{task.requiredLegacy}%</strong></span>
                  <span>Progress: <strong className="text-emerald-400">{task.currentProgress} / {task.targetProgress}</strong></span>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-3">
                <div className="text-[11px] font-mono text-emerald-400 font-semibold">
                  +{formatNaira(task.rewardCash)} · +{task.rewardClout}% Clout
                </div>

                {task.completed ? (
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5" /> REWARD CLAIMED
                  </span>
                ) : task.currentProgress >= task.targetProgress ? (
                  <button
                    onClick={() => {
                      sound.playVictory();
                      onClaimTaskReward(task.id);
                    }}
                    className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded transition-colors"
                  >
                    Claim Reward
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      sound.playClick();
                      onProgressTask(task.id);
                    }}
                    className="py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs rounded transition-colors"
                  >
                    Execute Task Step
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 1: PERMANENT LEVEL-UP RULES (THE THREE HARD CONDITIONS) */}
      <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/80 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-500 font-semibold">
                Section 1 Rules
              </span>
              <span className="text-xs text-zinc-500">·</span>
              <span className="text-xs text-zinc-400">Permanent Level-Up Engine</span>
            </div>
            <h2 className="text-lg font-bold text-zinc-100 mt-0.5">
              Current Rank: {currentRank.title}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {isMaxRank
                ? 'You are at the pinnacle of power at Aso Rock. Win re-election in Year 8 for the Infinite Win.'
                : `Next Title: ${nextRank?.title} — All 3 conditions must be met simultaneously.`}
            </p>
          </div>

          {!isMaxRank && nextRank && (
            <button
              onClick={() => {
                sound.playVictory();
                onAttemptLevelUp();
              }}
              disabled={!canLevelUp}
              className={`py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                canLevelUp
                  ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-lg shadow-amber-500/20'
                  : 'bg-zinc-800/80 text-zinc-500 border border-zinc-700/60 cursor-not-allowed'
              }`}
            >
              {canLevelUp ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>Lift Level Lock & Ascend to {nextRank.title}</span>
            </button>
          )}
        </div>

        {/* The 3 Conditions Cards */}
        {!isMaxRank && nextRank && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {/* Condition 1: Money Bracket */}
            <div
              className={`p-4 rounded-xl border ${
                hasCash
                  ? 'border-emerald-800/60 bg-emerald-950/20'
                  : 'border-zinc-800 bg-zinc-950/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Condition 1: Cash Gate
                </span>
                {hasCash ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-zinc-600" />
                )}
              </div>
              <div className="text-sm font-bold text-zinc-100 mt-2 font-mono tabular-nums">
                {formatNaira(player.liquidCash)} / {formatNaira(nextRank.requiredCash)}
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                {hasCash
                  ? 'Hard cash bracket satisfied.'
                  : `Hard-locked. Need ${formatNaira(nextRank.requiredCash - player.liquidCash)} more.`}
              </p>
            </div>

            {/* Condition 2: Public Legacy */}
            <div
              className={`p-4 rounded-xl border ${
                hasLegacy
                  ? 'border-emerald-800/60 bg-emerald-950/20'
                  : 'border-zinc-800 bg-zinc-950/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Condition 2: Public Legacy
                </span>
                {hasLegacy ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-zinc-600" />
                )}
              </div>
              <div className="text-sm font-bold text-zinc-100 mt-2 font-mono tabular-nums">
                {player.publicLegacy}% / {nextRank.requiredLegacy}% Minimum
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                {hasLegacy
                  ? 'Public economy legacy requirements met.'
                  : `Build more infrastructure to boost approval rating.`}
              </p>
            </div>

            {/* Condition 3: Market Dominance */}
            <div
              className={`p-4 rounded-xl border ${
                hasMuscleOrSectors
                  ? 'border-emerald-800/60 bg-emerald-950/20'
                  : 'border-zinc-800 bg-zinc-950/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Condition 3: Dominance
                </span>
                {hasMuscleOrSectors ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-zinc-600" />
                )}
              </div>
              <div className="text-sm font-bold text-zinc-100 mt-2 font-mono tabular-nums">
                {formatNumber(player.cityBoysCount)} Boys or {playerSectorsCount} Sectors
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                Target: {formatNumber(nextRank.requiredMuscleOrSectors.cityBoys)} Boys or {nextRank.requiredMuscleOrSectors.sectors} Sectors
              </p>
            </div>
          </div>
        )}
      </div>

      {/* TWO COLUMN GRID: Silent Ledger & Money Laundering */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SILENT LEDGER ENGINE */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
          <div className="border-b border-zinc-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-amber-500" />
                The Silent Ledger Engine
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Automated continuous accounting of royalties, territory extortion, payroll, and maintenance.
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-500">DAILY RECURRING</span>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            {/* Revenue Rows */}
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400 font-sans">Infrastructure Royalties:</span>
              <span className="text-emerald-400 tabular-nums font-semibold">
                +{formatNaira(silentLedger.dailyInfrastructureRoyalties)}/day
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400 font-sans">Territory Tax & Levy Yield:</span>
              <span className="text-emerald-400 tabular-nums font-semibold">
                +{formatNaira(silentLedger.dailyTerritoryRevenue)}/day
              </span>
            </div>

            {silentLedger.dailyGovernmentSecurityVote > 0 && (
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
                <span className="text-amber-400 font-sans">Sovereign Security Vote:</span>
                <span className="text-amber-400 tabular-nums font-bold">
                  +{formatNaira(silentLedger.dailyGovernmentSecurityVote)}/day
                </span>
              </div>
            )}

            {/* Expense Rows */}
            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400 font-sans">City Boys Muscle Payroll:</span>
              <span className="text-red-400 tabular-nums">
                -{formatNaira(silentLedger.dailyCityBoysPayroll)}/day
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400 font-sans">Estates & Mansions Upkeep:</span>
              <span className="text-red-400 tabular-nums">
                -{formatNaira(silentLedger.dailyEstateMaintenance)}/day
              </span>
            </div>

            {/* Net Total */}
            <div className="flex justify-between items-center pt-3 border-t border-zinc-700 text-sm font-bold">
              <span className="text-zinc-200 font-sans">Net Cashflow Velocity:</span>
              <span
                className={`tabular-nums ${
                  silentLedger.netDailyCashflow >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {silentLedger.netDailyCashflow >= 0 ? '+' : ''}
                {formatNaira(silentLedger.netDailyCashflow)}/day
              </span>
            </div>
          </div>

          {/* Quick Directives */}
          <div className="pt-3 border-t border-zinc-800 space-y-2">
            <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">
              Executive Instructions & Directives:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => onDispatchDirective('tax_relief')}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg transition-colors text-center"
              >
                Disburse Rice Relief
                <span className="block text-[10px] text-zinc-400 font-mono mt-0.5">₦300K · +4% Legacy</span>
              </button>

              <button
                onClick={() => onDispatchDirective('toll_strike')}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg transition-colors text-center"
              >
                Aggressive Park Toll
                <span className="block text-[10px] text-zinc-400 font-mono mt-0.5">+₦650K · -3% Legacy</span>
              </button>

              <button
                onClick={() => onDispatchDirective('intel_probe')}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg transition-colors text-center"
              >
                Private Intel Audit
                <span className="block text-[10px] text-zinc-400 font-mono mt-0.5">₦500K · -8% Audit</span>
              </button>
            </div>
          </div>
        </div>

        {/* MONEY LAUNDERING & DARK LIQUIDITY CONSOLE */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
          <div className="border-b border-zinc-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                Dark Liquidity Laundering Console
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Channel dark unrecorded funds through financial conduits into verified liquid cash.
              </p>
            </div>
            <span className="text-xs font-mono text-amber-400 tabular-nums">
              {formatNaira(player.darkLiquidity)} DARK
            </span>
          </div>

          <div className="space-y-3">
            {LAUNDERING_CHANNELS.map((channel) => {
              const isSelected = selectedLaunderChannel === channel.id;
              const canLaunder = player.darkLiquidity >= channel.ratePerOperation;

              return (
                <div
                  key={channel.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedLaunderChannel(channel.id);
                  }}
                  className={`p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-zinc-800/90'
                      : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-zinc-200">{channel.name}</span>
                    <span className="font-mono text-emerald-400 font-semibold">
                      {channel.cleanPercent}% Clean Return
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{channel.description}</p>
                  <div className="mt-2 pt-1.5 border-t border-zinc-800/80 flex items-center justify-between text-zinc-500 font-mono text-[11px]">
                    <span>Batch: {formatNaira(channel.ratePerOperation)}</span>
                    <span className="text-red-400">+{channel.auditExposureIncrease}% Exposure</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Execute Laundering Operation Button */}
          {(() => {
            const activeChannel = LAUNDERING_CHANNELS.find((c) => c.id === selectedLaunderChannel) || LAUNDERING_CHANNELS[0];
            const hasEnoughDark = player.darkLiquidity >= activeChannel.ratePerOperation;

            return (
              <button
                onClick={() => {
                  sound.playCash();
                  onLaunderDarkMoney(activeChannel);
                }}
                disabled={!hasEnoughDark}
                className={`w-full py-2.5 px-4 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 ${
                  hasEnoughDark
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>
                  Launder {formatNaira(activeChannel.ratePerOperation)} via {activeChannel.name}
                </span>
              </button>
            );
          })()}
        </div>
      </div>

      {/* CITY BOYS MUSCLE REGISTRY & GARRISON DEPLOYMENT */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" />
              [City Boys] Enforcer Registry & Regional Garrisons
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Recruit and dispatch street enforcers across Lagos to collect park revenues, counter rivals, and enforce authority.
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-zinc-400">Total Available Muscle:</span>
            <div className="text-sm font-bold font-mono text-zinc-100 tabular-nums">
              {formatNumber(player.cityBoysCount)} Enforcers
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          {/* Recruitment Card */}
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 font-mono">
              Recruitment Depot
            </h4>
            <p className="text-xs text-zinc-400">
              Sign up street recruits from motor parks and union branches into your private registry.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  sound.playCash();
                  onRecruitCityBoys(50, 250_000);
                }}
                disabled={player.liquidCash < 250_000}
                className="p-2.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-200 text-xs rounded-lg transition-colors text-center"
              >
                <div className="font-bold text-zinc-100">+50 Boys</div>
                <div className="text-[10px] text-zinc-400 font-mono mt-0.5">₦250,000</div>
              </button>

              <button
                onClick={() => {
                  sound.playCash();
                  onRecruitCityBoys(250, 1_200_000);
                }}
                disabled={player.liquidCash < 1_200_000}
                className="p-2.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-200 text-xs rounded-lg transition-colors text-center"
              >
                <div className="font-bold text-zinc-100">+250 Boys</div>
                <div className="text-[10px] text-zinc-400 font-mono mt-0.5">₦1.2M</div>
              </button>

              <button
                onClick={() => {
                  sound.playCash();
                  onRecruitCityBoys(1000, 4_500_000);
                }}
                disabled={player.liquidCash < 4_500_000}
                className="p-2.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-200 text-xs rounded-lg transition-colors text-center"
              >
                <div className="font-bold text-zinc-100">+1,000 Boys</div>
                <div className="text-[10px] text-zinc-400 font-mono mt-0.5">₦4.5M</div>
              </button>
            </div>
          </div>

          {/* Deploy to District Garrison */}
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 font-mono">
              Station Garrisons
            </h4>
            <p className="text-xs text-zinc-400">
              Deploy enforcers to hold a sector to defend against crime waves and claim territory sovereignty.
            </p>
            <div className="flex gap-2">
              <select
                value={selectedDeployDistrict}
                onChange={(e) => setSelectedDeployDistrict(e.target.value)}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (Stationed: {d.cityBoysStationed})
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  sound.playClick();
                  onDeployCityBoys(selectedDeployDistrict, 50);
                }}
                disabled={player.cityBoysCount < 50}
                className="py-2 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold text-xs rounded-lg transition-colors"
              >
                Deploy 50 Boys
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
