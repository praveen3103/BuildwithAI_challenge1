import { LeaderboardEntry } from '../types';

const STORAGE_KEY = 'cricketsim_leaderboard';
const MAX_ENTRIES = 20;

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LeaderboardEntry[];
  } catch {
    return [];
  }
}

export function saveToLeaderboard(entry: LeaderboardEntry): LeaderboardEntry[] {
  const existing = getLeaderboard();
  const updated = [...existing, entry]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, MAX_ENTRIES);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function getRank(username: string, score: number): number {
  const board = getLeaderboard();
  const idx = board.findIndex(e => e.username === username && e.totalScore === score);
  return idx === -1 ? board.length : idx + 1;
}
