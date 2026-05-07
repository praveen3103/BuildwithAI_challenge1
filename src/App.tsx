import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Trophy, ChevronRight, Users, BarChart3, Loader2, Zap } from 'lucide-react';

import { GamePhase, MatchScenario, MatchState, FanDecision, TacticalEvaluation, DecisionRecord } from './types';
import { scenarios } from './data/scenarios';
import { simulateOver, applyOverToMatchState, calculateSpeedBonus } from './hooks/useMatchEngine';
import { saveToLeaderboard, getLeaderboard } from './hooks/useLeaderboard';

import Gauge from './components/Gauge';
import BallTracker from './components/BallTracker';
import DecisionPanel from './components/DecisionPanel';
import CaptainReveal from './components/CaptainReveal';
import Leaderboard from './components/Leaderboard';
import MatchLog from './components/MatchLog';

// ─── Username Entry Screen ───────────────────────────────────────────────────
function UsernameScreen({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState('');
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-xl shadow-indigo-500/30 mb-4">
            <span className="text-3xl">🏏</span>
          </div>
          <h1 className="text-4xl font-heading font-bold text-white">Coach<span className="text-indigo-400">Sim</span></h1>
          <p className="text-slate-400 mt-2">IPL Tactical Intelligence Platform</p>
        </div>

        {/* Input */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <label className="block text-sm font-bold text-slate-300">Enter your coaching name</label>
          <input
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            placeholder="e.g. TacticalGenius99"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && name.trim() && onStart(name.trim())}
            maxLength={24}
          />
          <button
            disabled={!name.trim()}
            onClick={() => onStart(name.trim())}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl font-bold text-white transition-colors flex items-center justify-center gap-2"
          >
            Start Coaching <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Quick leaderboard teaser */}
        <Leaderboard />
      </motion.div>
    </div>
  );
}

// ─── Scenario Select Screen ───────────────────────────────────────────────────
function ScenarioScreen({ onSelect }: { onSelect: (s: MatchScenario) => void }) {
  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center pt-6 pb-2">
          <h2 className="text-3xl font-heading font-bold text-white">Choose a Match</h2>
          <p className="text-slate-400 mt-1">Pick an IPL scenario to coach</p>
        </div>
        <div className="space-y-4">
          {scenarios.map((s, i) => (
            <motion.button
              key={s.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => onSelect(s)}
              className="w-full text-left bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-2xl overflow-hidden transition-all group"
            >
              {/* Team header */}
              <div className={`bg-gradient-to-r ${s.team1Color} px-5 py-3 flex items-center justify-between`}>
                <span className="font-heading font-bold text-white text-lg">{s.team1Short}</span>
                <span className="text-white/70 text-sm font-medium">vs</span>
                <span className="font-heading font-bold text-white text-lg">{s.team2Short}</span>
              </div>
              {/* Details */}
              <div className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white">{s.team1} vs {s.team2}</div>
                    <div className="text-slate-400 text-sm mt-0.5">{s.venue}</div>
                  </div>
                  <span className="shrink-0 text-xs font-bold px-2 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">{s.phase}</span>
                </div>
                <p className="text-slate-300 text-sm mt-3 leading-relaxed">{s.situation}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                  <span>{s.totalDecisionWindows} decision windows</span>
                  <span>·</span>
                  <span>{s.pitchConditions}</span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [phase, setPhase] = useState<GamePhase>('username_entry');
  const [username, setUsername] = useState('');
  const [scenario, setScenario] = useState<MatchScenario | null>(null);
  const [matchState, setMatchState] = useState<MatchState | null>(null);
  const [decisionIndex, setDecisionIndex] = useState(0); // 0-based index into captainMoves
  const [fanDecision, setFanDecision] = useState<FanDecision | null>(null);
  const [evaluation, setEvaluation] = useState<TacticalEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [history, setHistory] = useState<DecisionRecord[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [streak, setStreak] = useState(0);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleUsername = (name: string) => { setUsername(name); setPhase('scenario_select'); };

  const handleScenarioSelect = (s: MatchScenario) => {
    setScenario(s);
    setMatchState({ ...s.initialState });
    setDecisionIndex(0);
    setHistory([]);
    setTotalScore(0);
    setStreak(0);
    setPhase('decision_window');
  };

  const handleFanDecision = useCallback(async (decision: FanDecision) => {
    if (!scenario || !matchState) return;
    setFanDecision(decision);
    setIsEvaluating(true);
    setPhase('ai_evaluating');

    const captainMove = scenario.captainMoves[decisionIndex];

    try {
      const res = await fetch('/api/evaluate-tactics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fanDecision: {
            bowler: decision.bowler.shortName,
            bowlingStyle: decision.bowler.bowlingStyle,
            fieldSetup: decision.fieldSetup,
            lineLength: decision.lineLength,
          },
          captainMove: {
            bowler: captainMove.bowler.shortName,
            fieldSetup: captainMove.fieldSetup,
            lineLength: captainMove.lineLength,
          },
          matchContext: {
            score: matchState.score,
            wickets: matchState.wickets,
            target: matchState.target,
            over: matchState.currentOver,
            requiredRate: matchState.requiredRate,
            batsman1: `${matchState.batsman1.shortName} (${matchState.batsman1Runs}* off ${matchState.batsman1Balls}, ${matchState.batsman1.battingHand}H)`,
            batsman2: `${matchState.batsman2.shortName} (${matchState.batsman2Runs}* off ${matchState.batsman2Balls}, ${matchState.batsman2.battingHand}H)`,
            phase: scenario.phase,
            pitchConditions: scenario.pitchConditions,
            venue: scenario.venue,
          },
        }),
      });
      const data = await res.json();
      if (data && typeof data.score === 'number') {
        setEvaluation(data as TacticalEvaluation);
        setPhase('reveal');
      }
    } catch (err) {
      // Fallback evaluation
      setEvaluation({
        score: 65, verdict: 'Acceptable',
        reasoning: 'A solid tactical choice given the match situation.',
        historical_precedent: 'Similar strategies have been effective in IPL death overs historically.',
        win_prob_delta: 2,
      });
      setPhase('reveal');
    } finally {
      setIsEvaluating(false);
    }
  }, [scenario, matchState, decisionIndex]);

  const handleContinue = () => {
    if (!scenario || !matchState || !fanDecision || !evaluation) return;
    const captainMove = scenario.captainMoves[decisionIndex];

    // Calculate bonuses
    const speedBonus = calculateSpeedBonus(fanDecision.decisionTime);
    const newStreak = evaluation.score >= 60 ? streak + 1 : 0;
    const streakBonus = newStreak >= 3 ? 15 : newStreak === 2 ? 8 : 0;
    const totalPoints = evaluation.score + speedBonus + streakBonus;

    setStreak(newStreak);

    // Simulate the over
    const balls = simulateOver(fanDecision.fieldSetup);
    const newMatchState = applyOverToMatchState(matchState, balls);
    const overRuns = balls.reduce((a, b) => a + (b === 'W' || b === '0' ? 0 : b === 'Wd' ? 1 : parseInt(b)), 0);
    const overWickets = balls.filter(b => b === 'W').length;

    const record: DecisionRecord = {
      overNumber: decisionIndex,
      fanDecision, captainDecision: captainMove, evaluation,
      speedBonus, streakBonus, totalPoints, overRuns, overWickets,
    };

    setHistory(prev => [...prev, record]);
    setTotalScore(prev => prev + totalPoints);
    setMatchState(newMatchState);
    setDecisionIndex(prev => prev + 1);
    setPhase('ball_simulation');

    // Auto-advance to next decision or end
    setTimeout(() => {
      if (decisionIndex + 1 >= scenario.totalDecisionWindows) {
        // Match over
        const finalScore = totalScore + totalPoints;
        const verdictRanking = ['Tactical Mastermind', 'Smart Move', 'Acceptable', 'Risky', 'Costly Error'];
        const bestVerdict = [...history.map(r => r.evaluation.verdict), evaluation.verdict]
          .sort((a, b) => verdictRanking.indexOf(a) - verdictRanking.indexOf(b))[0];
        saveToLeaderboard({
          username, totalScore: finalScore, decisions: decisionIndex + 1,
          bestVerdict, scenario: `${scenario.team1Short} vs ${scenario.team2Short}`,
          timestamp: Date.now(),
        });
        setPhase('match_end');
      } else {
        setPhase('decision_window');
        setFanDecision(null);
        setEvaluation(null);
      }
    }, 3500);
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (phase === 'username_entry') return <UsernameScreen onStart={handleUsername} />;
  if (phase === 'scenario_select') return <ScenarioScreen onSelect={handleScenarioSelect} />;
  if (!scenario || !matchState) return null;

  const captainMove = scenario.captainMoves[Math.min(decisionIndex, scenario.captainMoves.length - 1)];
  const winProb = matchState.target > 0
    ? Math.max(10, Math.min(90, 100 - Math.round(((matchState.target - matchState.score) / matchState.target) * 100 + matchState.wickets * 3)))
    : 55;

  // ── Match End Screen ────────────────────────────────────────────────────────
  if (phase === 'match_end') {
    const verdictOrder = ['Tactical Mastermind', 'Smart Move', 'Acceptable', 'Risky', 'Costly Error'];
    const bestVerdict = history.map(r => r.evaluation.verdict).sort((a, b) => verdictOrder.indexOf(a) - verdictOrder.indexOf(b))[0] || 'Acceptable';
    const avgScore = history.length > 0 ? Math.round(history.reduce((a, r) => a + r.evaluation.score, 0) / history.length) : 0;

    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="max-w-lg mx-auto space-y-5">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-indigo-900/60 to-violet-900/60 border border-indigo-500/30 rounded-3xl p-8 text-center">
            <div className="text-5xl mb-3">🏆</div>
            <h2 className="text-3xl font-heading font-bold text-white">{username}</h2>
            <p className="text-indigo-300 mt-1">Match Complete — {scenario.team1Short} vs {scenario.team2Short}</p>
            <div className="text-6xl font-heading font-bold text-white mt-4">{totalScore}</div>
            <div className="text-slate-400 text-sm mt-1">Total Points</div>
            <div className="mt-4 inline-block px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold text-sm">
              Best: {bestVerdict}
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-indigo-500/20">
              <div><div className="text-2xl font-bold text-white">{history.length}</div><div className="text-xs text-slate-400 uppercase tracking-wider">Decisions</div></div>
              <div><div className="text-2xl font-bold text-white">{avgScore}</div><div className="text-xs text-slate-400 uppercase tracking-wider">Avg Score</div></div>
              <div><div className="text-2xl font-bold text-white">{Math.max(...history.map(r => r.streakBonus)) > 0 ? '🔥' : '--'}</div><div className="text-xs text-slate-400 uppercase tracking-wider">Best Streak</div></div>
            </div>
          </motion.div>

          <MatchLog history={history} />
          <Leaderboard currentUsername={username} currentScore={totalScore} />

          <button onClick={() => { setPhase('scenario_select'); }}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-white transition-colors">
            Play Another Match
          </button>
        </div>
      </div>
    );
  }

  // ── Main Match Interface ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">🏏</span>
              <h1 className="text-xl font-heading font-bold text-slate-200">Coach<span className="text-indigo-400">Sim</span></h1>
              <span className="ml-2 inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> LIVE
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-white">
              {scenario.team1Short} <span className="text-slate-500 font-normal">vs</span> {scenario.team2Short}
            </h2>
            <p className="text-slate-500 text-sm">{scenario.venue} · {scenario.phase}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-sm">
              <span className="text-slate-400">Coach:</span> <span className="font-bold text-white">{username}</span>
            </div>
            <div className="bg-indigo-600/20 border border-indigo-500/30 rounded-xl px-4 py-2 text-sm">
              <span className="text-indigo-300 font-bold">{totalScore} pts</span>
            </div>
          </div>
        </header>

        {/* Live scoreboard */}
        <div className={`bg-gradient-to-r ${scenario.team1Color} rounded-2xl p-4 md:p-5`}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-white">
            <div>
              <div className="text-white/70 text-xs uppercase tracking-wider">Score</div>
              <div className="text-3xl font-heading font-bold">{matchState.score}/{matchState.wickets}</div>
              <div className="text-white/70 text-sm">Over {matchState.currentOver}.{matchState.currentBall}</div>
            </div>
            {matchState.target > 0 && (
              <div>
                <div className="text-white/70 text-xs uppercase tracking-wider">Need</div>
                <div className="text-3xl font-heading font-bold">{matchState.target - matchState.score}</div>
                <div className="text-white/70 text-sm">from {(20 - matchState.currentOver) * 6} balls</div>
              </div>
            )}
            <div>
              <div className="text-white/70 text-xs uppercase tracking-wider">RRR</div>
              <div className="text-3xl font-heading font-bold">{matchState.requiredRate > 0 ? matchState.requiredRate.toFixed(1) : matchState.runRate.toFixed(1)}</div>
              <div className="text-white/70 text-sm">{matchState.requiredRate > 0 ? 'Required' : 'Run Rate'}</div>
            </div>
            <div>
              <div className="text-white/70 text-xs uppercase tracking-wider">Partnership</div>
              <div className="text-3xl font-heading font-bold">{matchState.partnership}</div>
              <div className="text-white/70 text-sm">({matchState.partnershipBalls} balls)</div>
            </div>
          </div>
          {/* Batsmen */}
          <div className="flex gap-4 mt-3 pt-3 border-t border-white/20 text-sm text-white/90">
            <span>🏏 {matchState.batsman1.shortName} {matchState.batsman1Runs}* ({matchState.batsman1Balls})</span>
            <span className="text-white/50">·</span>
            <span>{matchState.batsman2.shortName} {matchState.batsman2Runs} ({matchState.batsman2Balls})</span>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Situation + Ball Tracker + Match Log */}
          <div className="lg:col-span-2 space-y-4">
            {/* Situation banner */}
            <div className="bg-slate-900 border border-amber-500/20 rounded-2xl p-4">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">📢 Match Situation</div>
              <p className="text-slate-300 text-sm leading-relaxed">{scenario.situation}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                <span>🏟️ {scenario.pitchConditions}</span>
              </div>
            </div>

            <BallTracker matchState={matchState} overLabel={`Over ${matchState.currentOver + 1} Preview`} />

            {/* Momentum gauges */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Match Momentum</h3>
              <div className="flex justify-around">
                <Gauge value={winProb} label="Win Prob" color="text-indigo-500" />
                <Gauge
                  value={history.length > 0 ? history[history.length - 1].evaluation.score : 50}
                  label="Tactics Score"
                  color={history.length > 0 && history[history.length - 1].evaluation.score >= 70 ? 'text-emerald-500' : 'text-amber-500'}
                />
              </div>
            </div>

            <MatchLog history={history} />
          </div>

          {/* Right: Decision / Reveal / Evaluating */}
          <div className="space-y-4">
            {/* Decision progress */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</span>
                <span className="text-xs text-slate-500">{decisionIndex}/{scenario.totalDecisionWindows}</span>
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: scenario.totalDecisionWindows }, (_, i) => (
                  <div key={i} className={`h-1.5 rounded-full flex-1 transition-all duration-500 ${
                    i < decisionIndex ? 'bg-indigo-500' : i === decisionIndex ? 'bg-amber-400 animate-pulse' : 'bg-slate-800'
                  }`} />
                ))}
              </div>
              <div className="text-xs text-slate-500 mt-2">
                {phase === 'decision_window' ? `Over ${matchState.currentOver + 1} — Make your call!` :
                 phase === 'ai_evaluating' ? 'AI analyzing your tactics…' :
                 phase === 'reveal' ? 'Reveal complete — continue?' :
                 phase === 'ball_simulation' ? 'Simulating the over…' : ''}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {phase === 'decision_window' && (
                <motion.div key="decision" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                  <DecisionPanel
                    scenario={scenario}
                    overNumber={decisionIndex}
                    onLockDecision={handleFanDecision}
                  />
                </motion.div>
              )}

              {phase === 'ai_evaluating' && (
                <motion.div key="evaluating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-8 text-center">
                  <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-white mb-2">AI Tactical Analysis</h3>
                  <p className="text-slate-400 text-sm">Evaluating your strategy against historical IPL data…</p>
                </motion.div>
              )}

              {phase === 'reveal' && fanDecision && evaluation && (
                <motion.div key="reveal" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <CaptainReveal
                    fanDecision={fanDecision}
                    captainMove={captainMove}
                    evaluation={evaluation}
                    speedBonus={calculateSpeedBonus(fanDecision.decisionTime)}
                    streakBonus={streak >= 2 ? (streak >= 3 ? 15 : 8) : 0}
                    totalPoints={evaluation.score + calculateSpeedBonus(fanDecision.decisionTime) + (streak >= 3 ? 15 : streak === 2 ? 8 : 0)}
                    onContinue={handleContinue}
                  />
                </motion.div>
              )}

              {phase === 'ball_simulation' && (
                <motion.div key="simulation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
                  <div className="text-4xl mb-3 animate-bounce">🏏</div>
                  <h3 className="text-lg font-bold text-white mb-2">Simulating Over…</h3>
                  <p className="text-slate-400 text-sm">Watch how the over unfolds based on your field setup.</p>
                  {history.length > 0 && (
                    <div className="mt-4 p-4 bg-slate-800/50 rounded-xl">
                      <div className="flex justify-center gap-2">
                        {history[history.length - 1] && matchState.lastBalls.map((b, i) => (
                          <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                            ${b === 'W' ? 'bg-rose-600 text-white' : b === '6' ? 'bg-violet-600 text-white' : b === '4' ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-white'}`}>
                            {b}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
