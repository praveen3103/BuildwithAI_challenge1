import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Medal } from 'lucide-react';
import { LeaderboardEntry } from '../types';
import { getLeaderboard } from '../hooks/useLeaderboard';

interface LeaderboardProps {
  currentUsername?: string;
  currentScore?: number;
}

const RANK_STYLE: Record<number, { bg: string; border: string; icon: React.ReactNode }> = {
  1: { bg: 'bg-amber-500/10', border: 'border-amber-500/40', icon: <Trophy className="w-4 h-4 text-amber-400" /> },
  2: { bg: 'bg-slate-400/10', border: 'border-slate-400/40', icon: <Medal className="w-4 h-4 text-slate-400" /> },
  3: { bg: 'bg-orange-700/10', border: 'border-orange-700/40', icon: <Medal className="w-4 h-4 text-orange-600" /> },
};

const BADGE_COLORS = ['text-emerald-300', 'text-sky-300', 'text-amber-300', 'text-rose-300'];

export default function Leaderboard({ currentUsername, currentScore }: LeaderboardProps) {
  const entries = getLeaderboard();

  if (entries.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
        <Trophy className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <p className="text-slate-500 text-sm">No entries yet. Be the first!</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-800">
        <Trophy className="w-5 h-5 text-amber-400" />
        <h3 className="font-bold font-heading text-white">Hall of Fame</h3>
        <span className="ml-auto text-xs text-slate-500">{entries.length} coaches</span>
      </div>

      <div className="divide-y divide-slate-800/60">
        {entries.slice(0, 10).map((entry, idx) => {
          const rank = idx + 1;
          const rankStyle = RANK_STYLE[rank] || { bg: '', border: 'border-transparent', icon: null };
          const isCurrentUser = entry.username === currentUsername && entry.totalScore === currentScore;

          return (
            <motion.div
              key={`${entry.username}-${entry.timestamp}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`flex items-center gap-3 px-5 py-3 ${isCurrentUser ? 'bg-indigo-500/10' : ''}`}
            >
              {/* Rank */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border ${rankStyle.border} ${rankStyle.bg}`}>
                {rankStyle.icon || <span className="text-slate-400">{rank}</span>}
              </div>

              {/* User info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-semibold text-sm truncate ${isCurrentUser ? 'text-indigo-300' : 'text-white'}`}>
                    {entry.username}
                  </span>
                  {isCurrentUser && <span className="text-xs text-indigo-400 shrink-0">← You</span>}
                </div>
                <div className="text-xs text-slate-500 truncate">{entry.scenario} · {entry.decisions} decisions</div>
              </div>

              {/* Score */}
              <div className="text-right shrink-0">
                <div className="text-base font-bold font-mono text-white">{entry.totalScore}</div>
                <div className={`text-xs font-medium ${BADGE_COLORS[idx % BADGE_COLORS.length]}`}>
                  {entry.bestVerdict}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
