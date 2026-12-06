import React, { useState, useEffect } from 'react';
import {
  Swords,
  Shield,
  Flame,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Skull,
  Award,
  Zap,
} from 'lucide-react';
import { District, PlayerState } from '../types/game';
import { sound } from '../utils/audio';
import { formatNaira, formatNumber } from '../utils/gameUtils';

interface StreetWarCombatArenaProps {
  player: PlayerState;
  district: District;
  onVictory: () => void;
  onDefeat: () => void;
  onClose: () => void;
}

interface CombatLogEntry {
  id: string;
  sender: 'player' | 'enemy' | 'system';
  text: string;
  damage?: number;
}

export const StreetWarCombatArena: React.FC<StreetWarCombatArenaProps> = ({
  player,
  district,
  onVictory,
  onDefeat,
  onClose,
}) => {
  // Combat stats
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [playerMorale, setPlayerMorale] = useState<number>(100);
  const [enemyHp, setEnemyHp] = useState<number>(100);
  const [enemyMorale, setEnemyMorale] = useState<number>(100);

  const [combatState, setCombatState] = useState<'FIGHTING' | 'VICTORY' | 'DEFEAT'>('FIGHTING');
  const [isActing, setIsActing] = useState<boolean>(false);
  const [combatLogs, setCombatLogs] = useState<CombatLogEntry[]>([
    { id: '1', sender: 'system', text: `Tactical battle line drawn at ${district.name} junction! Rival cartel syndicate advancing behind tire barricades.` },
  ]);

  // Visual animation flags
  const [playerAttackAnim, setPlayerAttackAnim] = useState<boolean>(false);
  const [enemyAttackAnim, setEnemyAttackAnim] = useState<boolean>(false);

  // Automatic Enemy counter-attacks
  useEffect(() => {
    if (combatState !== 'FIGHTING') return;

    const interval = setInterval(() => {
      if (combatState !== 'FIGHTING' || isActing) return;

      // Enemy AI randomly strikes
      const enemyDmg = Math.floor(8 + Math.random() * 12);
      setEnemyAttackAnim(true);
      sound.playCombatHit();

      setTimeout(() => {
        setEnemyAttackAnim(false);
        setPlayerHp((prev) => {
          const next = Math.max(0, prev - enemyDmg);
          if (next <= 0) {
            handleBattleDefeat();
          }
          return next;
        });

        setCombatLogs((prev) => [
          {
            id: String(Date.now()),
            sender: 'enemy',
            text: `Rival cartel unleashes barrage of broken bottles and iron rods! Your [City Boys] take damage.`,
            damage: enemyDmg,
          },
          ...prev.slice(0, 8),
        ]);
      }, 300);
    }, 4500);

    return () => clearInterval(interval);
  }, [combatState, isActing]);

  const handleBattleVictory = () => {
    setCombatState('VICTORY');
    sound.playVictory();
    onVictory();
  };

  const handleBattleDefeat = () => {
    setCombatState('DEFEAT');
    sound.playSiren();
    onDefeat();
  };

  // COMMAND 1: Frontal Agbero Charge
  const handleFrontalCharge = () => {
    if (isActing || combatState !== 'FIGHTING') return;
    setIsActing(true);
    setPlayerAttackAnim(true);
    sound.playCombatHit();

    setTimeout(() => {
      setPlayerAttackAnim(false);
      const dmg = Math.floor(22 + Math.random() * 18);
      const newEnemyHp = Math.max(0, enemyHp - dmg);
      setEnemyHp(newEnemyHp);

      setCombatLogs((prev) => [
        {
          id: String(Date.now()),
          sender: 'player',
          text: `[CITY BOYS] FRONTAL CHARGE! Your street units overwhelm cartel forward lines with heavy blunt batons.`,
          damage: dmg,
        },
        ...prev.slice(0, 8),
      ]);

      if (newEnemyHp <= 0) {
        handleBattleVictory();
      }
      setIsActing(false);
    }, 400);
  };

  // COMMAND 2: Tear Gas & Barricade Push
  const handleTearGasPush = () => {
    if (isActing || combatState !== 'FIGHTING') return;
    setIsActing(true);
    sound.playSiren();

    setTimeout(() => {
      const dmg = Math.floor(14 + Math.random() * 12);
      const newEnemyHp = Math.max(0, enemyHp - dmg);
      const newEnemyMorale = Math.max(0, enemyMorale - 25);
      setEnemyHp(newEnemyHp);
      setEnemyMorale(newEnemyMorale);

      setCombatLogs((prev) => [
        {
          id: String(Date.now()),
          sender: 'player',
          text: `TEAR GAS DEPLOYED! Smoke canisters blind rival syndicate, breaking defensive cohesion.`,
          damage: dmg,
        },
        ...prev.slice(0, 8),
      ]);

      if (newEnemyHp <= 0 || newEnemyMorale <= 0) {
        handleBattleVictory();
      }
      setIsActing(false);
    }, 400);
  };

  // COMMAND 3: Armed Convoy Siren Flank
  const handleConvoyFlank = () => {
    if (isActing || combatState !== 'FIGHTING') return;
    setIsActing(true);
    sound.playSiren();

    setTimeout(() => {
      const dmg = Math.floor(28 + Math.random() * 15);
      const newEnemyHp = Math.max(0, enemyHp - dmg);
      setEnemyHp(newEnemyHp);

      setCombatLogs((prev) => [
        {
          id: String(Date.now()),
          sender: 'player',
          text: `ARMED CONVOY ROARS IN! Heavy Hilux motorcade rams perimeter barricade with flashing sirens.`,
          damage: dmg,
        },
        ...prev.slice(0, 8),
      ]);

      if (newEnemyHp <= 0) {
        handleBattleVictory();
      }
      setIsActing(false);
    }, 450);
  };

  // COMMAND 4: Cash Bribe Defection Strike
  const handleBribeDefection = () => {
    if (isActing || combatState !== 'FIGHTING') return;
    if (player.liquidCash < 150_000) return;
    setIsActing(true);
    sound.playCash();

    setTimeout(() => {
      const dmg = 35;
      const newEnemyHp = Math.max(0, enemyHp - dmg);
      setEnemyHp(newEnemyHp);
      setPlayerHp((prev) => Math.min(100, prev + 15));

      setCombatLogs((prev) => [
        {
          id: String(Date.now()),
          sender: 'player',
          text: `CASH BAGS FLUNG! Frontline cartel enforcers pocket ₦150K cash envelopes and switch sides!`,
          damage: dmg,
        },
        ...prev.slice(0, 8),
      ]);

      if (newEnemyHp <= 0) {
        handleBattleVictory();
      }
      setIsActing(false);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none">
      <div className="w-full max-w-4xl bg-[#090d16] border border-red-800/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col font-mono">
        {/* Arena Header */}
        <div className="bg-red-950/50 border-b border-red-800/80 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-900/40 border border-red-600 rounded-lg">
              <Swords className="w-5 h-5 text-red-400 animate-bounce" />
            </div>
            <div>
              <div className="text-[10px] text-red-400 uppercase tracking-widest font-bold">
                REGIONAL STREET WAR ENGINE · 60% AUTHORITY ODDS
              </div>
              <h2 className="text-base font-extrabold text-zinc-100">
                Active Street Clash: {district.name} Territory
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="text-xs py-1 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded"
          >
            Tactical Retreat
          </button>
        </div>

        {/* The Street Battle Line Stage */}
        <div className="p-6 space-y-6">
          {/* Health & Morale Bars */}
          <div className="grid grid-cols-2 gap-6 bg-zinc-950/80 p-4 rounded-xl border border-zinc-800">
            {/* Player Side */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <Shield className="w-4 h-4" />
                  Your [City Boys] Enforcer Army
                </span>
                <span className="font-bold text-zinc-200">{playerHp}% HP</span>
              </div>
              <div className="w-full bg-zinc-800 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${playerHp}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-400 flex justify-between">
                <span>Muscle: {formatNumber(player.cityBoysCount)} Boys</span>
                <span>Morale: High</span>
              </div>
            </div>

            {/* Enemy Side */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-red-400 flex items-center gap-1.5">
                  <Skull className="w-4 h-4" />
                  Rival Cartel Syndicate
                </span>
                <span className="font-bold text-zinc-200">{enemyHp}% HP</span>
              </div>
              <div className="w-full bg-zinc-800 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-red-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${enemyHp}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-400 flex justify-between">
                <span>Threat: Severe</span>
                <span>Morale: {enemyMorale}%</span>
              </div>
            </div>
          </div>

          {/* Simulated Visual Street Clash Canvas */}
          <div className="relative h-44 rounded-xl overflow-hidden bg-gradient-to-b from-[#111827] to-[#030712] border border-zinc-800 flex items-center justify-between px-12">
            {/* Road Markings */}
            <div className="absolute inset-x-0 h-1 border-b border-dashed border-zinc-700 top-1/2" />

            {/* Burning tire barricade in middle */}
            <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
              <Flame className="w-8 h-8 text-amber-500 animate-pulse" />
              <div className="w-12 h-3 bg-zinc-800 rounded-full mt-1" />
            </div>

            {/* Player Squad Sprites */}
            <div
              className={`flex items-center gap-2 transition-transform duration-200 ${
                playerAttackAnim ? 'translate-x-12 scale-110' : ''
              }`}
            >
              <div className="w-12 h-16 bg-amber-500/20 border-2 border-amber-400 rounded-lg flex flex-col items-center justify-center p-1 shadow-lg">
                <div className="w-5 h-5 bg-amber-400 rounded-full" />
                <div className="text-[8px] font-bold text-amber-300 mt-1 uppercase">LEADER</div>
              </div>
              <div className="space-y-1">
                <div className="w-7 h-7 bg-zinc-800 border border-emerald-500 rounded flex items-center justify-center text-[10px] font-bold text-emerald-400">
                  ⚔️
                </div>
                <div className="w-7 h-7 bg-zinc-800 border border-emerald-500 rounded flex items-center justify-center text-[10px] font-bold text-emerald-400">
                  🛡️
                </div>
              </div>
            </div>

            {/* Enemy Squad Sprites */}
            <div
              className={`flex items-center gap-2 transition-transform duration-200 ${
                enemyAttackAnim ? '-translate-x-12 scale-110' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="w-7 h-7 bg-zinc-800 border border-red-500 rounded flex items-center justify-center text-[10px] font-bold text-red-400">
                  🗡️
                </div>
                <div className="w-7 h-7 bg-zinc-800 border border-red-500 rounded flex items-center justify-center text-[10px] font-bold text-red-400">
                  💣
                </div>
              </div>
              <div className="w-12 h-16 bg-red-500/20 border-2 border-red-500 rounded-lg flex flex-col items-center justify-center p-1 shadow-lg">
                <div className="w-5 h-5 bg-red-500 rounded-full" />
                <div className="text-[8px] font-bold text-red-400 mt-1 uppercase">BOSS</div>
              </div>
            </div>
          </div>

          {/* Real-time Combat Action Matrix */}
          {combatState === 'FIGHTING' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                disabled={isActing}
                onClick={handleFrontalCharge}
                className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-emerald-500/80 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" /> Frontal Push
                </div>
                <p className="text-[10px] text-zinc-400 mt-1 font-sans">
                  Deploy batons & blunt force. Heavy kinetic impact.
                </p>
              </button>

              <button
                type="button"
                disabled={isActing}
                onClick={handleTearGasPush}
                className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-blue-500/80 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" /> Tear Gas Barrage
                </div>
                <p className="text-[10px] text-zinc-400 mt-1 font-sans">
                  Disorient syndicate lines and drop enemy morale.
                </p>
              </button>

              <button
                type="button"
                disabled={isActing}
                onClick={handleConvoyFlank}
                className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-amber-500/80 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> Convoy Flank
                </div>
                <p className="text-[10px] text-zinc-400 mt-1 font-sans">
                  Siren Hilux charge scattering perimeter barricades.
                </p>
              </button>

              <button
                type="button"
                disabled={isActing || player.liquidCash < 150_000}
                onClick={handleBribeDefection}
                className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-purple-500/80 rounded-xl text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                  💰 Bribe Defection
                </div>
                <p className="text-[10px] text-zinc-400 mt-1 font-sans">
                  ₦150K cash. Turn enemy goons into allies mid-fight.
                </p>
              </button>
            </div>
          )}

          {/* Victory / Defeat Result Banners */}
          {combatState === 'VICTORY' && (
            <div className="p-5 rounded-xl border border-emerald-500 bg-emerald-950/30 text-center space-y-3">
              <Award className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-lg font-black text-emerald-400 uppercase">
                SECURITY VICTORY ACHIEVED!
              </h3>
              <p className="text-xs text-zinc-300 max-w-md mx-auto font-sans">
                You successfully defended {district.name} against the advanced criminal cartel! As head of authority:
              </p>
              <div className="text-xs font-bold text-emerald-400 font-mono">
                +2x Public Legacy Multiplier Spike · +₦1,000,000 Cash Payout
              </div>
              <button
                onClick={onClose}
                className="py-2 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Collect Spoils & Return to Grid
              </button>
            </div>
          )}

          {combatState === 'DEFEAT' && (
            <div className="p-5 rounded-xl border border-red-500 bg-red-950/30 text-center space-y-3">
              <XCircle className="w-10 h-10 text-red-400 mx-auto" />
              <h3 className="text-lg font-black text-red-400 uppercase">
                STREET DEFENSE COLLAPSED
              </h3>
              <p className="text-xs text-zinc-300 max-w-md mx-auto font-sans">
                Rival cartel overwhelmed your perimeter lines. Affected civilians must be compensated.
              </p>
              <div className="text-xs font-bold text-red-400 font-mono">
                -2x Public Legacy Drop · -₦1,000,000 Civilian Compensation · Security Allies Defected
              </div>
              <button
                onClick={onClose}
                className="py-2 px-6 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Acknowledge Loss & Withdraw
              </button>
            </div>
          )}

          {/* Live Action Ticker Log */}
          <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-[11px] space-y-1.5 max-h-32 overflow-y-auto font-mono">
            {combatLogs.map((log) => (
              <div
                key={log.id}
                className={
                  log.sender === 'player'
                    ? 'text-emerald-400'
                    : log.sender === 'enemy'
                    ? 'text-red-400'
                    : 'text-zinc-500'
                }
              >
                {log.text} {log.damage ? `[-${log.damage} HP]` : ''}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
