import React from 'react';
import { motion } from 'motion/react';
import { DecisionRecord, TacticalVerdict } from '../types';

const VERDICT_COLOR: Record<TacticalVerdict, string> = {
  'Tactical Mastermind': 'text-emerald-400',
  'Smart Move':          'text-sky-400',
  'Acceptable':          'text-amber-400',
  'Risky':               'text-orange-400',
  'Costly Error':        'text-rose-400',
};

interface MatchLogProps { history: DecisionRecord[]; }

export default function MatchLog({ history }: MatchLogProps) {
  if (history.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center text-slate-500 text-sm">
        No decisions yet — lock in your first tactical move!
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800">
        <h3 className="font-bold font-heading text-white text-sm">📋 Decision History</h3>
      </div>
      <div className="divide-y divide-slate-800/50 max-h-80 overflow-y-auto">
        {[...history].reverse().map((record, idx) => (
          <motion.div
            key={record.overNumber}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="px-5 py-3 flex items-center gap-3"
          >
            {/* Over badge */}
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
              <div className="text-center">
                <div className="text-xs font-bold text-white leading-tight">{record.overNumber + 1}</div>
                <div className="text-[9px] text-slate-500 uppercase leading-tight">Over</div>
              </div>
            </div>

            {/* Decision summary */}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">
                {record.fanDecision.bowler.shortName} · {record.fanDecision.fieldSetup}
              </div>
              <div className={`text-xs font-semibold ${VERDICT_COLOR[record.evaluation.verdict]}`}>
                {record.evaluation.verdict}
              </div>
            </div>

            {/* Over result */}
            <div className="text-center shrink-0">
              <div className="text-xs font-mono text-slate-300">{record.overRuns} runs{record.overWickets > 0 ? `, ${record.overWickets}W` : ''}</div>
              <div className="text-sm font-bold text-white">+{record.totalPoints}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
