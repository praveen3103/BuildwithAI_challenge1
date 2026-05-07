import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { FanDecision, CaptainMove, TacticalEvaluation, TacticalVerdict } from '../types';
import FieldDiagram from './FieldDiagram';

const VERDICT_CONFIG: Record<TacticalVerdict, { color: string; bg: string; border: string; emoji: string }> = {
  'Tactical Mastermind': { color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-500/40', emoji: '🧠' },
  'Smart Move':          { color: 'text-sky-300',     bg: 'bg-sky-500/10',     border: 'border-sky-500/40',     emoji: '💡' },
  'Acceptable':          { color: 'text-amber-300',   bg: 'bg-amber-500/10',   border: 'border-amber-500/40',   emoji: '👍' },
  'Risky':               { color: 'text-orange-300',  bg: 'bg-orange-500/10',  border: 'border-orange-500/40',  emoji: '⚠️' },
  'Costly Error':        { color: 'text-rose-300',    bg: 'bg-rose-500/10',    border: 'border-rose-500/40',    emoji: '❌' },
};

interface CaptainRevealProps {
  fanDecision: FanDecision;
  captainMove: CaptainMove;
  evaluation: TacticalEvaluation;
  totalPoints: number;
  speedBonus: number;
  streakBonus: number;
  onContinue: () => void;
}

export default function CaptainReveal({
  fanDecision, captainMove, evaluation, totalPoints, speedBonus, streakBonus, onContinue
}: CaptainRevealProps) {
  const cfg = VERDICT_CONFIG[evaluation.verdict];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Verdict badge */}
      <div className={`rounded-2xl border p-5 text-center ${cfg.bg} ${cfg.border}`}>
        <div className="text-4xl mb-2">{cfg.emoji}</div>
        <div className={`text-2xl font-heading font-bold ${cfg.color}`}>{evaluation.verdict}</div>
        <div className="text-slate-400 text-sm mt-1">Tactical Score: <span className="font-bold text-white text-lg">{evaluation.score}</span>/100</div>
        {evaluation.bonus && (
          <div className="mt-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">{evaluation.bonus}</div>
        )}
      </div>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-2 gap-3">
        {/* Fan's choice */}
        <div className="bg-indigo-950/60 border border-indigo-500/30 rounded-2xl p-4">
          <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">👤 Your Call</div>
          <div className="space-y-2 text-sm">
            <div>
              <div className="text-slate-500 text-xs">Bowler</div>
              <div className="font-semibold text-white">{fanDecision.bowler.shortName}</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs">Field</div>
              <div className="font-semibold text-indigo-300">{fanDecision.fieldSetup}</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs">Length</div>
              <div className="font-semibold text-indigo-300">{fanDecision.lineLength}</div>
            </div>
          </div>
          <div className="mt-3">
            <FieldDiagram fieldSetup={fanDecision.fieldSetup} accent="#6366f1" />
          </div>
        </div>

        {/* Captain's choice */}
        <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">🏏 Captain</div>
          <div className="space-y-2 text-sm">
            <div>
              <div className="text-slate-500 text-xs">Bowler</div>
              <div className="font-semibold text-white">{captainMove.bowler.shortName}</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs">Field</div>
              <div className="font-semibold text-amber-300">{captainMove.fieldSetup}</div>
            </div>
            <div>
              <div className="text-slate-500 text-xs">Length</div>
              <div className="font-semibold text-amber-300">{captainMove.lineLength}</div>
            </div>
          </div>
          <div className="mt-3">
            <FieldDiagram fieldSetup={captainMove.fieldSetup} accent="#f59e0b" />
          </div>
        </div>
      </div>

      {/* Captain's reasoning */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Captain's Reasoning</div>
        <p className="text-slate-300 text-sm leading-relaxed">{captainMove.captainReasoning}</p>
      </div>

      {/* AI Reasoning */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">🤖 AI Analysis</div>
        <p className="text-slate-300 text-sm leading-relaxed mb-3">{evaluation.reasoning}</p>
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="text-xs font-bold text-slate-400 mb-1">Historical Precedent</div>
          <p className="text-slate-400 text-xs leading-relaxed">{evaluation.historical_precedent}</p>
        </div>
      </div>

      {/* Win probability delta */}
      <div className="flex gap-3">
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
          <div className={`text-lg font-bold font-mono flex items-center justify-center gap-1 ${evaluation.win_prob_delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {evaluation.win_prob_delta >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {evaluation.win_prob_delta >= 0 ? '+' : ''}{evaluation.win_prob_delta}%
          </div>
          <div className="text-xs text-slate-500 uppercase tracking-wider mt-1">Win Prob Δ</div>
        </div>
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
          <div className="text-lg font-bold font-mono text-sky-400">{speedBonus > 0 ? `+${speedBonus}` : '0'}</div>
          <div className="text-xs text-slate-500 uppercase tracking-wider mt-1">Speed Bonus</div>
        </div>
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
          <div className="text-lg font-bold font-mono text-violet-400">{streakBonus > 0 ? `+${streakBonus}` : '0'}</div>
          <div className="text-xs text-slate-500 uppercase tracking-wider mt-1">Streak Bonus</div>
        </div>
      </div>

      {/* Points earned */}
      <motion.div
        initial={{ scale: 0.9 }} animate={{ scale: 1 }}
        className="bg-gradient-to-r from-indigo-900/60 to-violet-900/60 border border-indigo-500/30 rounded-2xl p-4 flex items-center justify-between"
      >
        <span className="text-slate-300 font-medium">Points Earned This Over</span>
        <span className="text-3xl font-heading font-bold text-white">+{totalPoints}</span>
      </motion.div>

      <button
        onClick={onContinue}
        className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-white transition-colors text-base"
      >
        Simulate the Over →
      </button>
    </motion.div>
  );
}
