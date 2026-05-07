import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Clock, Zap, Shield, Target } from 'lucide-react';
import { Player, FieldSetup, LineLength, FanDecision, MatchScenario } from '../types';
import FieldDiagram from './FieldDiagram';

const DECISION_TIME = 20;

const FIELD_META: Record<FieldSetup, { icon: React.ElementType; desc: string; color: string }> = {
  Attacking: { icon: Zap,    desc: '2 slips, gully, close-in ring', color: 'text-rose-400' },
  Balanced:  { icon: Target, desc: 'Ring field, one slip', color: 'text-amber-400' },
  Defensive: { icon: Shield, desc: 'Boundary riders, protect runs', color: 'text-sky-400' },
  Death:     { icon: Target, desc: 'Fine leg, third man, sweepers', color: 'text-emerald-400' },
};

interface DecisionPanelProps {
  scenario: MatchScenario;
  overNumber: number;
  onLockDecision: (decision: FanDecision) => void;
}

export default function DecisionPanel({ scenario, overNumber, onLockDecision }: DecisionPanelProps) {
  const [bowler, setBowler] = useState<Player>(scenario.availableBowlers[0]);
  const [fieldSetup, setFieldSetup] = useState<FieldSetup>('Balanced');
  const [lineLength, setLineLength] = useState<LineLength>('Good Length');
  const [timeLeft, setTimeLeft] = useState(DECISION_TIME);
  const [locked, setLocked] = useState(false);
  const startTime = useRef(Date.now());

  useEffect(() => {
    if (locked) return;
    if (timeLeft <= 0) { handleLock(); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, locked]);

  const handleLock = () => {
    if (locked) return;
    setLocked(true);
    const secondsTaken = Math.round((Date.now() - startTime.current) / 1000);
    onLockDecision({ bowler, fieldSetup, lineLength, decisionTime: Math.min(secondsTaken, DECISION_TIME) });
  };

  const timerPct = (timeLeft / DECISION_TIME) * 100;
  const timerColor = timeLeft > 10 ? '#22c55e' : timeLeft > 5 ? '#f59e0b' : '#ef4444';
  const radius = 22;
  const circ = 2 * Math.PI * radius;
  const FieldIcon = FIELD_META[fieldSetup].icon;

  return (
    <div className="space-y-4">
      {/* Timer ring header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-5">
        <div className="relative shrink-0">
          <svg width="60" height="60" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r={radius} fill="none" stroke="#1e293b" strokeWidth="5" />
            <motion.circle
              cx="30" cy="30" r={radius} fill="none"
              stroke={timerColor}
              strokeWidth="5" strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ - (timerPct / 100) * circ}
              style={{ transformOrigin: '30px 30px', rotate: '-90deg' }}
              transition={{ duration: 0.5 }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold font-mono" style={{ color: timerColor }}>{timeLeft}</span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-bold text-white uppercase tracking-wider">Decision Window — Over {overNumber + 1}</span>
          </div>
          <p className="text-slate-400 text-xs">{locked ? '✅ Decision locked in!' : 'Choose your tactics before the clock runs out!'}</p>
        </div>
      </div>

      {/* Bowler selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          🎳 Bowling Change
        </label>
        <div className="space-y-2">
          {scenario.availableBowlers.map(b => (
            <button
              key={b.id}
              disabled={locked}
              onClick={() => setBowler(b)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left ${
                bowler.id === b.id
                  ? 'bg-indigo-600/20 border-indigo-500 text-white'
                  : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600'
              } disabled:cursor-not-allowed`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${bowler.id === b.id ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                  {b.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold">{b.shortName}</div>
                  <div className="text-xs text-slate-500">{b.bowlingStyle} · {b.oversBowled}/{4} ov</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-mono text-amber-400">{b.economy?.toFixed(1)}</div>
                <div className="text-xs text-slate-500">Econ</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Field Setup + Diagram */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          🏟️ Field Placement
        </label>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {(['Attacking', 'Balanced', 'Defensive', 'Death'] as FieldSetup[]).map(f => {
            const meta = FIELD_META[f];
            const Icon = meta.icon;
            return (
              <button
                key={f}
                disabled={locked}
                onClick={() => setFieldSetup(f)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-bold transition-all ${
                  fieldSetup === f
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600'
                } disabled:cursor-not-allowed`}
              >
                <Icon className={`w-4 h-4 ${fieldSetup === f ? meta.color : 'text-slate-500'}`} />
                {f}
              </button>
            );
          })}
        </div>
        <div className="text-xs text-center text-slate-500 mb-3 italic">{FIELD_META[fieldSetup].desc}</div>
        <FieldDiagram fieldSetup={fieldSetup} />
      </div>

      {/* Line & Length */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          📍 Line & Length
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['Full', 'Good Length', 'Short'] as LineLength[]).map(l => (
            <button
              key={l}
              disabled={locked}
              onClick={() => setLineLength(l)}
              className={`py-3 text-xs font-bold rounded-xl border transition-all ${
                lineLength === l
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600'
              } disabled:cursor-not-allowed`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Lock button */}
      <AnimatePresence>
        {!locked && (
          <motion.button
            initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            onClick={handleLock}
            className="w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 bg-white text-slate-900 hover:bg-slate-100 shadow-lg transition-colors"
          >
            <Target className="w-5 h-5 text-indigo-600" />
            Deploy Strategy!
          </motion.button>
        )}
        {locked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 bg-emerald-600/20 border border-emerald-500 text-emerald-300"
          >
            ✅ Strategy Locked — Awaiting AI Verdict…
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
