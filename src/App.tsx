import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  ChevronDown, 
  Activity, 
  Users, 
  ShieldAlert, 
  Target,
  Trophy,
  History,
  Loader2,
  Info
} from 'lucide-react';

// --- Reusable Components ---

function Gauge({ value, max = 100, label, color = "text-emerald-500" }: { value: number, max?: number, label: string, color?: string }) {
  const radius = 80;
  const strokeWidth = 12;
  const normalizedValue = Math.min(Math.max(value, 0), max);
  const percentage = normalizedValue / max;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - percentage * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-28 overflow-hidden flex items-end justify-center">
        <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 200 110">
          {/* Background Arc */}
          <path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className="text-slate-800"
          />
          {/* Foreground Arc */}
          <motion.path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className={color}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>
        <div className="mb-2 flex items-baseline gap-1">
          <span className="text-3xl font-heading font-bold">{Math.round(value)}</span>
          <span className="text-sm font-medium text-slate-400">%</span>
        </div>
      </div>
      <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">{label}</div>
    </div>
  );
}

function StatCard({ title, value, subtext, icon: Icon, trend }: { title: string, value: string, subtext?: string, icon: React.ElementType, trend?: 'up' | 'down' | 'neutral' }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 bg-slate-800/50 rounded-lg">
          <Icon className="w-5 h-5 text-indigo-400" />
        </div>
        {trend && (
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-emerald-500/10 text-emerald-400' : trend === 'down' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'}`}>
            {trend === 'up' ? 'Wicket!' : trend === 'down' ? 'Costly' : 'Steady'}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
        <div className="text-3xl font-heading font-bold text-white tracking-tight">{value}</div>
        {subtext && <div className="text-slate-500 text-xs mt-1 font-mono">{subtext}</div>}
      </div>
    </div>
  );
}

const recentBalls = ['W', '1', '.', '4', '2', '1'];

// --- Main App ---

export default function App() {
  const [bowler, setBowler] = useState("Jasprit Bumrah (Pace)");
  const [fieldingType, setFieldingType] = useState("Attacking");
  const [tacticalScore, setTacticalScore] = useState(75);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationData, setEvaluationData] = useState<{ reasoning?: string, historical_precedent?: string } | null>(null);

  const evaluateTactics = async () => {
    setIsEvaluating(true);
    setEvaluationData(null);
    try {
      const matchState = {
        score: "245/4",
        overs: "62.4",
        partnership: "68",
        batsmen: { batsman1: "V. Kohli 74*", batsman2: "R. Pant 21*" }
      };

      const response = await fetch('/api/evaluate-tactics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bowler, fieldingType, matchState }),
      });
      
      const data = await response.json();
      if (data && typeof data.score === 'number') {
        setTacticalScore(data.score);
        setEvaluationData({
          reasoning: data.reasoning,
          historical_precedent: data.historical_precedent
        });
      }
    } catch (error) {
      console.error("Evaluation failed:", error);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-800 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-8 w-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Target className="text-white w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold font-heading text-slate-200 tracking-tight">Coach<span className="text-indigo-400">Sim</span></h1>
            </div>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">India vs Australia</h2>
            <p className="text-slate-400 mt-2 flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Day 3, 2nd Session • Sydney Cricket Ground
            </p>
          </div>
          
          <div className="flex gap-4">
            <button className="bg-slate-900 border border-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm flex items-center gap-2">
              <History className="w-4 h-4" /> Match Log
            </button>
            <button 
              onClick={evaluateTactics}
              disabled={isEvaluating}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-indigo-500/20 text-sm flex items-center gap-2"
            >
              {isEvaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
              Tactical Timeout
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Match Context */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Scorecard Quick Look */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard title="Current Score" value="245/4" subtext="62.4 Overs" icon={Activity} />
              <StatCard title="Run Rate" value="3.91" subtext="Req: --" icon={BarChart3} />
              <StatCard title="Projected" value="415" subtext="At current RR" icon={Target} />
              <div className="bg-gradient-to-br from-indigo-900/50 to-slate-900 border border-indigo-500/30 rounded-2xl p-5 flex flex-col justify-center">
                <h3 className="text-indigo-300 text-sm font-medium mb-2">Partnership</h3>
                <div className="text-2xl font-bold text-white font-heading">68 <span className="text-sm font-normal text-indigo-200">(112)</span></div>
                <div className="mt-3 flex -space-x-2">
                  <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-xs font-bold">VK</div>
                  <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-700 flex items-center justify-center text-xs font-bold">RP</div>
                </div>
              </div>
            </div>

            {/* Live Play Console */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold font-heading">Over in Progress</h3>
                <span className="text-slate-400 text-sm font-mono tracking-wider">OVER 63</span>
              </div>
              
              <div className="flex flex-wrap gap-3 mb-8">
                {recentBalls.map((result, idx) => (
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    key={idx} 
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold font-mono tracking-tighter shadow-inner
                      ${result === 'W' ? 'bg-rose-500 text-white shadow-rose-900' : 
                        result === '4' || result === '6' ? 'bg-indigo-500 text-white shadow-indigo-900' : 
                        result === '.' ? 'bg-slate-800 text-slate-400' : 'bg-slate-700 text-white'}`}
                  >
                    {result}
                  </motion.div>
                ))}
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold border-2 border-dashed border-slate-700 text-slate-600">
                  ?
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-800 pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-800 p-3 rounded-xl"><Users className="w-6 h-6 text-emerald-400" /></div>
                  <div>
                    <div className="text-slate-400 text-sm">Facing</div>
                    <div className="text-white font-bold font-heading text-lg">V. Kohli (74*)</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-slate-800 p-3 rounded-xl"><ShieldAlert className="w-6 h-6 text-amber-400" /></div>
                  <div>
                    <div className="text-slate-400 text-sm">Bowling</div>
                    <div className="text-white font-bold font-heading text-lg">P. Cummins (2/48)</div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Coaching Analysis */}
            {evaluationData && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-indigo-950/50 border border-indigo-500/20 rounded-3xl p-6 md:p-8"
              >
                 <h3 className="text-lg font-bold font-heading mb-4 flex items-center gap-2 text-indigo-400">
                   <Target className="w-5 h-5" /> Tactical Analysis
                 </h3>
                 <div className="space-y-4 text-slate-300">
                   <p><span className="font-semibold text-white">Reasoning:</span> {evaluationData.reasoning}</p>
                   <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/50 flex items-start gap-3">
                      <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="block font-semibold text-indigo-300 mb-1 text-sm">Historical Precedent</span>
                        <p className="text-sm text-slate-400 leading-relaxed">{evaluationData.historical_precedent}</p>
                      </div>
                   </div>
                 </div>
              </motion.div>
            )}

          </div>

          {/* Right Column: Coaching Decisions */}
          <div className="space-y-6">
            
            {/* Momentum Gauges */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col items-center">
              <h3 className="text-lg font-bold font-heading w-full text-left mb-6">Match Momentum</h3>
              <div className="flex justify-around w-full">
                <Gauge value={68} label="Win Prob" color="text-indigo-500" />
                <Gauge 
                  value={tacticalScore} 
                  label="Tactics Score" 
                  color={tacticalScore >= 70 ? "text-emerald-500" : tacticalScore >= 40 ? "text-amber-500" : "text-rose-500"} 
                />
              </div>
              <div className="w-full grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white font-mono">14%</div>
                  <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Draw</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white font-mono">18%</div>
                  <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Lose</div>
                </div>
              </div>
            </div>

            {/* Tactical Decisions */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-lg font-bold font-heading mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" /> Tactical Commands
              </h3>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Next Bowler Rotation</label>
                  <div className="relative">
                    <select 
                      value={bowler}
                      onChange={(e) => setBowler(e.target.value)}
                      className="w-full appearance-none bg-slate-950 border border-slate-700 text-white py-3 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                    >
                      <option>Jasprit Bumrah (Pace)</option>
                      <option>R Ashwin (Spin)</option>
                      <option>Mohammed Siraj (Pace)</option>
                      <option>Ravindra Jadeja (Spin)</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Field Constraint</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Attacking', 'Balanced', 'Defensive'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setFieldingType(type)}
                        className={`py-2 text-xs font-bold rounded-lg transition-all ${
                          fieldingType === type 
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-800">
                  <button 
                    onClick={evaluateTactics}
                    disabled={isEvaluating}
                    className="w-full bg-slate-100 hover:bg-white text-slate-900 py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isEvaluating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Target className="w-5 h-5 text-indigo-500" />}
                    Deploy Strategy
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

