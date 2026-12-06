import React from 'react';
import { X, Play, Shield, Terminal, ArrowRight, Flame, Scale, Users } from 'lucide-react';
import { sound } from '../utils/audio';

interface ProjectBriefModalProps {
  onClose: () => void;
  onRunTheGrind: () => void;
}

export const ProjectBriefModal: React.FC<ProjectBriefModalProps> = ({
  onClose,
  onRunTheGrind,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header bar */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-500 font-bold">
              MODULE 3: SYSTEM ARCHITECTURE & MANIFESTO
            </span>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hero Section */}
        <div className="p-8 space-y-6 overflow-y-auto">
          <div className="space-y-3 border-b border-zinc-800/80 pb-6">
            <div className="inline-block px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[11px] font-semibold uppercase tracking-wider">
              PROJECT BRIEF: THE CABALS (Continuous Macro-Domination Simulator)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight leading-tight">
              Stop playing small in animated sandboxes. It’s time to control the state.
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-3xl">
              The Cabals is a high-concurrency, data-driven browser strategy simulation game that strips away boring survival loops and delivers pure institutional power manipulation. Move your Avatar across the field to inspect estates, fund campaigns, and clear roads. Toggle your Dashboard terminal to balance siphoned cashflows, deploy your [City Boys] street armies, and dominate the judicial economy.
            </p>

            {/* CALL TO ACTION BUTTON */}
            <div className="pt-2">
              <button
                onClick={() => {
                  sound.playVictory();
                  onRunTheGrind();
                }}
                className="py-3 px-6 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-zinc-950" />
                <span>[ RUN THE GRIND NOW - WEB ONLY - 0 DOWNLOADS ]</span>
              </button>
            </div>
          </div>

          {/* System Architecture & Mechanics Pitch */}
          <div className="space-y-6 pt-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 font-bold">
              🕹️ SYSTEM ARCHITECTURE & MECHANICS PITCH
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* 1. The Dual-Interface Blueprint */}
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-2">
                <h3 className="font-bold text-zinc-200 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-amber-500" />
                  1. The Dual-Interface Blueprint
                </h3>
                <p className="text-zinc-400">
                  Bypassing casual 2D visual tropes with a split-screen toggle framework:
                </p>
                <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-1 text-[11px]">
                  <li><strong>The Field Map (Avatar View):</strong> Interactive map coordinates. Move character to handle real estate, run election cycles, and physically face courtroom tribunals.</li>
                  <li><strong>The Command Deck (Dashboard View):</strong> Low-latency tracking grid for high-frequency transactions—dishing instructions, laundering liquidity, commanding muscle pools.</li>
                </ul>
              </div>

              {/* 2. Symmetrical Risk Tracks */}
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-2">
                <h3 className="font-bold text-zinc-200 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" />
                  2. Symmetrical Risk Tracks
                </h3>
                <p className="text-zinc-400">
                  Spawn at the bottom inside a rented room with 0 peer connections across two modern economic paths:
                </p>
                <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-1 text-[11px]">
                  <li><strong>The Inside Track (Clerk / Civil Servant):</strong> Exploits bureaucratic friction to siphon file fees while keeping internal AUDIT RISK under wraps.</li>
                  <li><strong>The Outside Track (Private Freelancer):</strong> Siphons corporate bid fraud allocations, washes dirty capital for inside allies, managing LAUNDERING EXPOSURE.</li>
                </ul>
              </div>

              {/* 3. Continuous Execution Engine */}
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-2">
                <h3 className="font-bold text-zinc-200 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-emerald-400" />
                  3. The Continuous Execution Engine
                </h3>
                <p className="text-zinc-400">
                  Permanent database rules, fluid task allocations, zero automated calendar wipes.
                </p>
                <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-1 text-[11px]">
                  <li>Players play indefinitely until hitting total depletion, triggering Bankruptcy Reset back to Clerk.</li>
                  <li>Conquer Aso Rock for a historic Presidential Second-Term Re-election to claim permanent victory badge before recycling voluntarily.</li>
                </ul>
              </div>

              {/* 4. Weaponized Law & 60% Regional Security Loop */}
              <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-2">
                <h3 className="font-bold text-zinc-200 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-red-400" />
                  4. Weaponized Law & 60% Security Loop
                </h3>
                <p className="text-zinc-400">
                  No automated player jail. The law strikes through The Step-Down Clause demoting corrupt office holders.
                </p>
                <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-1 text-[11px]">
                  <li>Deploy authority to fight crime waves with a 60% head-of-authority win probability.</li>
                  <li><strong>Win:</strong> Spikes legacy by 2x and awards +₦1,000,000 cash.</li>
                  <li><strong>Loss:</strong> Drops legacy by 2x penalty, triggers ₦1,000,000 civilian damages, and loses security allies.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between">
          <span className="text-[11px] text-zinc-500 font-mono">
            ENGINE STATUS: ONLINE · REAL-TIME STATE DOMINATION SIMULATION
          </span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="py-1.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg transition-colors font-medium"
          >
            Enter Control Terminal
          </button>
        </div>
      </div>
    </div>
  );
};
