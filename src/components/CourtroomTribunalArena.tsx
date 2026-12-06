import React, { useState } from 'react';
import {
  Scale,
  Gavel,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Briefcase,
  Award,
} from 'lucide-react';
import { PlayerState } from '../types/game';
import { sound } from '../utils/audio';
import { formatNaira } from '../utils/gameUtils';

interface CourtroomTribunalArenaProps {
  player: PlayerState;
  onAcquittal: () => void;
  onConviction: () => void;
  onClose: () => void;
}

export const CourtroomTribunalArena: React.FC<CourtroomTribunalArenaProps> = ({
  player,
  onAcquittal,
  onConviction,
  onClose,
}) => {
  const [scaleAngle, setScaleAngle] = useState<number>(0); // -45 (Guilty) to +45 (Acquitted)
  const [gavelStriking, setGavelStriking] = useState<boolean>(false);
  const [trialPhase, setTrialPhase] = useState<'HEARING' | 'VERDICT_WON' | 'VERDICT_LOST'>('HEARING');
  const [trialLogs, setTrialLogs] = useState<string[]>([
    'High Court Tribunal in session. Presiding Justice demands formal justification for siphoned capital allocations.',
  ]);

  const sovereignPassActive = player.publicLegacy >= 80;

  const triggerGavelSlam = (cb?: () => void) => {
    setGavelStriking(true);
    sound.playGavel();
    setTimeout(() => {
      setGavelStriking(false);
      if (cb) cb();
    }, 500);
  };

  // ACTION 1: Cite Constitutional Immunity Clause
  const handleCiteImmunity = () => {
    if (trialPhase !== 'HEARING') return;
    triggerGavelSlam();

    if (sovereignPassActive || player.rankId === 'governor' || player.rankId === 'president') {
      setScaleAngle(40);
      setTrialLogs((prev) => [
        'DEFENSE: Cites Section 308 Immunity Clause! The Presiding Justice concurs: "The sitting officeholder is shielded from judicial indictment."',
        ...prev,
      ]);
      setTimeout(() => {
        setTrialPhase('VERDICT_WON');
        sound.playVictory();
        onAcquittal();
      }, 900);
    } else {
      setScaleAngle(-15);
      setTrialLogs((prev) => [
        'PROSECUTOR: "Objection! The defendant holds no constitutional immunity at this rank!" The Bench notes the violation.',
        ...prev,
      ]);
    }
  };

  // ACTION 2: Tender Classified Asset Receipts
  const handleTenderReceipts = () => {
    if (trialPhase !== 'HEARING') return;
    sound.playClick();

    const isFavored = Math.random() * 100 > player.auditRisk * 0.4;
    if (isFavored) {
      setScaleAngle((prev) => Math.min(45, prev + 25));
      setTrialLogs((prev) => [
        'DEFENSE: Tenders audited corporate treasury ledgers. Forensic accounts corroborate infrastructure reinvestment.',
        ...prev,
      ]);
      if (scaleAngle + 25 >= 35) {
        triggerGavelSlam(() => {
          setTrialPhase('VERDICT_WON');
          sound.playVictory();
          onAcquittal();
        });
      }
    } else {
      setScaleAngle((prev) => Math.max(-45, prev - 25));
      setTrialLogs((prev) => [
        'PROSECUTOR: Points out dark liquidity anomalies in Broad Street BDC conduits! Forensic audit discrepancies admitted.',
        ...prev,
      ]);
      if (scaleAngle - 25 <= -35) {
        triggerGavelSlam(() => {
          setTrialPhase('VERDICT_LOST');
          sound.playSiren();
          onConviction();
        });
      }
    }
  };

  // ACTION 3: Motion for Summary Dismissal
  const handleSummaryDismissal = () => {
    if (trialPhase !== 'HEARING') return;
    if (player.liquidCash < 1_000_000) return;
    sound.playCash();

    triggerGavelSlam(() => {
      const roll = Math.random() * 100;
      if (roll >= 40) {
        setScaleAngle(45);
        setTrialLogs((prev) => [
          'SENIOR ADVOCATE: Files preliminary objection on jurisdictional incompetence. The Court quashes all charges with prejudice!',
          ...prev,
        ]);
        setTrialPhase('VERDICT_WON');
        sound.playVictory();
        onAcquittal();
      } else {
        setScaleAngle(-45);
        setTrialLogs((prev) => [
          'BENCH OVERRULES: Preliminary objection dismissed. The court finds gross abuse of office!',
          ...prev,
        ]);
        setTrialPhase('VERDICT_LOST');
        sound.playSiren();
        onConviction();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none">
      <div className="w-full max-w-4xl bg-[#0b0f19] border border-blue-900/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col font-mono text-zinc-300">
        {/* Courtroom Header */}
        <div className="bg-[#0e1628] border-b border-blue-900/80 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-950/80 border border-blue-600 rounded-lg">
              <Scale className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="text-[10px] text-blue-400 uppercase tracking-widest font-bold">
                HIGH COURT JUDICIAL TRIBUNAL · LIVE PROCEEDINGS
              </div>
              <h2 className="text-base font-extrabold text-zinc-100">
                State Judicial Service Commission Courtroom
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
            Leave Court
          </button>
        </div>

        {/* Courtroom Visual Chamber */}
        <div className="p-6 space-y-6">
          {/* Bench Scene */}
          <div className="relative h-52 rounded-xl bg-gradient-to-b from-[#0f172a] to-[#020617] border border-zinc-800 flex flex-col items-center justify-between p-4 overflow-hidden">
            {/* Presiding Judge Bench */}
            <div className="flex flex-col items-center z-10">
              <div className="w-8 h-8 rounded-full bg-zinc-800 border border-amber-500/60 flex items-center justify-center text-xs font-bold text-amber-400">
                ⚖️
              </div>
              <div className="text-xs font-bold text-zinc-200 mt-1 uppercase tracking-wide">
                Honourable Presiding Justice
              </div>
              <div className="text-[10px] text-zinc-500">Coat of Arms Bench</div>
            </div>

            {/* Visual Gavel Strike Animation */}
            <div className="relative my-2 flex items-center justify-center">
              <div
                className={`transition-transform duration-200 ${
                  gavelStriking ? 'rotate-[-35deg] scale-125' : 'rotate-0'
                }`}
              >
                <Gavel className="w-12 h-12 text-amber-500 drop-shadow-[0_0_12px_rgba(245,158,11,0.5)]" />
              </div>
              {gavelStriking && (
                <div className="absolute inset-0 w-16 h-16 rounded-full border-2 border-amber-400 animate-ping" />
              )}
            </div>

            {/* Animated Scale of Justice */}
            <div className="w-full max-w-xs flex items-center justify-between text-xs font-bold px-4">
              <span className="text-emerald-400 font-mono">ACQUITTAL (PASS)</span>
              <div className="w-32 bg-zinc-800 h-2 rounded-full overflow-hidden relative">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{
                    width: `${Math.max(5, Math.min(95, 50 + scaleAngle))}%`,
                  }}
                />
              </div>
              <span className="text-red-400 font-mono">CONVICTION (DEMOTION)</span>
            </div>
          </div>

          {/* Counsel Interaction Matrix */}
          {trialPhase === 'HEARING' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={handleCiteImmunity}
                className="p-3.5 bg-zinc-900/90 hover:bg-zinc-800 border border-blue-500/80 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <Shield className="w-4 h-4" /> Cite Immunity Clause
                </div>
                <p className="text-[11px] text-zinc-400 mt-1 font-sans">
                  Invoke Sovereign Pass or Constitutional immunity shield.
                </p>
              </button>

              <button
                type="button"
                onClick={handleTenderReceipts}
                className="p-3.5 bg-zinc-900/90 hover:bg-zinc-800 border border-amber-500/80 rounded-xl text-left transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" /> Tender Asset Receipts
                </div>
                <p className="text-[11px] text-zinc-400 mt-1 font-sans">
                  Submit audited books to shift the scale toward acquittal.
                </p>
              </button>

              <button
                type="button"
                disabled={player.liquidCash < 1_000_000}
                onClick={handleSummaryDismissal}
                className="p-3.5 bg-zinc-900/90 hover:bg-zinc-800 border border-emerald-500/80 rounded-xl text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" /> SAN Summary Dismissal
                </div>
                <p className="text-[11px] text-zinc-400 mt-1 font-sans">
                  ₦1M Retainer. Senior Advocate moves to quash case.
                </p>
              </button>
            </div>
          )}

          {/* Verdict Won Banner */}
          {trialPhase === 'VERDICT_WON' && (
            <div className="p-5 rounded-xl border border-emerald-500 bg-emerald-950/30 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-lg font-black text-emerald-400 uppercase">
                ALL CHARGES QUASHED & DISMISSED
              </h3>
              <p className="text-xs text-zinc-300 max-w-md mx-auto font-sans">
                The Bench ruled all asset holdings fully lawful. The prosecutor's petitions are struck out with prejudice!
              </p>
              <button
                onClick={onClose}
                className="py-2 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Exit Court Victorious
              </button>
            </div>
          )}

          {/* Verdict Lost Banner */}
          {trialPhase === 'VERDICT_LOST' && (
            <div className="p-5 rounded-xl border border-red-500 bg-red-950/30 text-center space-y-3">
              <XCircle className="w-10 h-10 text-red-400 mx-auto" />
              <h3 className="text-lg font-black text-red-400 uppercase">
                THE STEP-DOWN CLAUSE ENFORCED
              </h3>
              <p className="text-xs text-zinc-300 max-w-md mx-auto font-sans">
                The Judicial Tribunal ruled against you. You are stripped of your political title and dropped back to your previous rank!
              </p>
              <button
                onClick={onClose}
                className="py-2 px-6 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Accept Judgment & Vacate Bench
              </button>
            </div>
          )}

          {/* Proceedings Live Record */}
          <div className="bg-zinc-950 p-3.5 rounded-lg border border-zinc-800 text-[11px] space-y-1 max-h-28 overflow-y-auto font-mono text-zinc-400">
            {trialLogs.map((log, idx) => (
              <div key={idx} className="border-b border-zinc-900 pb-1">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
