import React from 'react';
import { motion } from 'motion/react';
import { BallResult, MatchState } from '../types';

interface BallBadgeProps { result: BallResult; idx: number; }
const BallBadge: React.FC<BallBadgeProps> = ({ result, idx }) => {
  const cls =
    result === 'W' ? 'bg-rose-600 text-white shadow-rose-900/50' :
    result === '6' ? 'bg-violet-600 text-white shadow-violet-900/50' :
    result === '4' ? 'bg-indigo-500 text-white shadow-indigo-900/50' :
    result === '0' ? 'bg-slate-800 text-slate-500' :
    result === 'Wd' ? 'bg-amber-600 text-white' :
    'bg-slate-700 text-white';

  return (
    <motion.div
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: idx * 0.07, type: 'spring', stiffness: 300 }}
      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold font-mono shadow-inner ${cls}`}
    >
      {result}
    </motion.div>
  );
};

interface BallTrackerProps {
  matchState: MatchState;
  overLabel?: string;
}

export default function BallTracker({ matchState, overLabel }: BallTrackerProps) {
  const { lastBalls, lastCommentary, currentOver } = matchState;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">
          {overLabel || `Over ${currentOver}`}
        </h3>
        <span className="text-xs font-mono text-slate-500">BALL TRACKER</span>
      </div>

      {/* Ball sequence */}
      <div className="flex flex-wrap gap-2 mb-4 min-h-[44px]">
        {lastBalls.map((ball, idx) => (
          <BallBadge key={`ball-${idx}`} result={ball} idx={idx} />
        ))}
        {/* Pending ball slot */}
        <div className="w-10 h-10 rounded-full border-2 border-dashed border-slate-700 flex items-center justify-center text-slate-600 text-lg font-bold">
          ?
        </div>
      </div>

      {/* Commentary */}
      {lastCommentary && (
        <motion.p
          key={lastCommentary}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-slate-400 text-sm italic border-l-2 border-indigo-500/40 pl-3 leading-relaxed"
        >
          {lastCommentary}
        </motion.p>
      )}

      {/* Over stats row */}
      <div className="flex gap-4 mt-4 pt-4 border-t border-slate-800/60">
        {[
          { label: 'Runs', value: lastBalls.reduce((a, b) => a + (b === 'W' || b === '0' ? 0 : b === 'Wd' ? 1 : parseInt(b)), 0) },
          { label: 'Wickets', value: lastBalls.filter(b => b === 'W').length },
          { label: 'Dots', value: lastBalls.filter(b => b === '0').length },
          { label: 'Boundaries', value: lastBalls.filter(b => b === '4' || b === '6').length },
        ].map(stat => (
          <div key={stat.label} className="text-center">
            <div className="text-white font-bold text-lg font-mono">{stat.value}</div>
            <div className="text-slate-500 text-xs uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
