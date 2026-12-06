import React from 'react';
import { X, BookOpen, Shield, Swords, Scale, Crown, Users } from 'lucide-react';
import { sound } from '../utils/audio';

interface RulesModalProps {
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-zinc-100">
              The Cabals: Core Engine & System Codex
            </h2>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded text-zinc-400 hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto text-xs text-zinc-300">
          {/* Operations Core */}
          <section className="space-y-2">
            <h3 className="font-bold text-amber-400 uppercase tracking-wider text-xs flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              Permanent Dual-Interface Operations Core
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              Every player operates via a permanent dual-interface toggle system from Day 1 to the end:
            </p>
            <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
              <li><strong>The Avatar View:</strong> Active grid map representing physical movement. Inspect projects, buy land, build estates, travel across regions, run field election campaigns, and show face at Judicial Tribunals.</li>
              <li><strong>The Dashboard View:</strong> Data-heavy control terminal used strictly to dish out instructions, manage cash flows, launder dark liquidity, and command [City Boys] muscle registries.</li>
            </ul>
          </section>

          {/* Section 1 */}
          <section className="space-y-2 border-t border-zinc-800 pt-4">
            <h3 className="font-bold text-amber-400 uppercase tracking-wider text-xs flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              Section 1: The Permanent Level-Up Rules
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              To lift the level lock on your dashboard, you must satisfy three conditions simultaneously:
            </p>
            <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
              <li><strong>Condition 1 (The Money Bracket):</strong> Hard, liquid cash required to qualify for the next rank. If low, upgrade is hard-locked.</li>
              <li><strong>Condition 2 (The Public Legacy / Economy Shield):</strong> Spend cash on infrastructure (Farming, Digital Banking, Tech, Hospitals, Roads, Solar) to buy public approval and royalties. <strong>Pushing Public Legacy to 80%+ triggers the Sovereign Pass</strong>, waiving manual risk avoidance and stopping audits cold!</li>
              <li><strong>Condition 3 (Market Dominance):</strong> Capture designated map sectors or expand your registered [City Boys] muscle pool.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-2 border-t border-zinc-800 pt-4">
            <h3 className="font-bold text-amber-400 uppercase tracking-wider text-xs flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              Section 2: Alliances & The 2-Year Enmity Clock
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              Unlocked at Rank 2 (5 to 11 peer slots). Proposing a coalition triggers algorithmic evaluation:
            </p>
            <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
              <li><strong>Outcome A (The Authority Merger - Yes):</strong> Merges authority, liquidity, and muscle. Sitting Senator/Governor allies grant Court Immunity for up to 3 years!</li>
              <li><strong>Outcome B (The Leaked Betrayal - Backstab):</strong> Red broken-dagger "Traitor" icon stamped on avatar for 48 hours; territories exposed to raids.</li>
              <li><strong>Outcome C (Temporary Rejection Enemy - No):</strong> Target becomes an active Political Enemy for <strong>exactly 2 real server years</strong> (with countdown clock). When the clock hits zero, the threat tag auto-deletes, returning to neutral.</li>
              <li><strong>Private Partnership Bailout:</strong> If you go bankrupt while allied from business failures, partner liquidity siphons keep you afloat!</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-2 border-t border-zinc-800 pt-4">
            <h3 className="font-bold text-amber-400 uppercase tracking-wider text-xs flex items-center gap-2">
              <Swords className="w-4 h-4 text-amber-400" />
              Section 3: The Street War & Crime Wave Option Tree
            </h3>
            <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
              <li><strong>Path 1 (The Shady Peace):</strong> Pocket unrecorded cash instantly. Legacy and audit drop, but protects from enemies and avoids ₦1M loss risk.</li>
              <li><strong>Path 2 (The Courtroom):</strong> Random Court Decision. Favor gives ₦500K + 1x Legacy boost. Disfavor activates aggressive enemies.</li>
              <li><strong>Path 3 (Regional Street War):</strong> Authority grants 60% baseline win probability. Win grants 2x Legacy spike + ₦1,000,000 cash. Loss drops 2x Legacy + ₦1,000,000 civilian payout + loses security allies.</li>
            </ul>
          </section>

          {/* Section 4 & 5 */}
          <section className="space-y-2 border-t border-zinc-800 pt-4">
            <h3 className="font-bold text-amber-400 uppercase tracking-wider text-xs flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" />
              Sections 4 & 5: The Step-Down Clause, Exile, & The Infinite Win
            </h3>
            <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
              <li><strong>Step-Down Clause:</strong> Losing an Impeachment Tribunal drops you back to the rank held before last upgrade, suspends slots, and triggers a City Boys mutiny.</li>
              <li><strong>Total Collapse (Exile / Asylum):</strong> If bankruptcy strikes with zero public approval and no infrastructure royalties, the screen locks into grey template exile.</li>
              <li><strong>Presidential Arena (Aso Rock):</strong> First Term (Years 1–4) grants Total Judicial Immunity. Year 4 requires winning Campaign Conquest. Surviving Year 8 triggers <strong>THE INFINITE WIN</strong>: remain Supreme Cabal or choose Voluntary Prestige Reset with a permanent victory badge!</li>
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/60 flex justify-end">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="py-2 px-5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded-lg transition-colors"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
