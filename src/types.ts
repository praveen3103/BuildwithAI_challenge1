// ─── Player & Match Types ────────────────────────────────────────────────────

export interface Player {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  type: 'bat' | 'bowl' | 'allround' | 'wk';
  battingHand: 'R' | 'L';
  bowlingStyle?: 'Pace' | 'FastMedium' | 'OffSpin' | 'LegSpin' | 'SlowLeft';
  economy?: number;
  wicketsThisInnings?: number;
  oversBowled?: number;
}

export type BallResult = '0' | '1' | '2' | '4' | '6' | 'W' | 'Wd';

export type FieldSetup = 'Attacking' | 'Balanced' | 'Defensive' | 'Death';

export type LineLength = 'Full' | 'Good Length' | 'Short';

export type GamePhase =
  | 'username_entry'
  | 'scenario_select'
  | 'decision_window'
  | 'ai_evaluating'
  | 'reveal'
  | 'ball_simulation'
  | 'match_end';

// ─── Match State ─────────────────────────────────────────────────────────────

export interface MatchState {
  score: number;
  wickets: number;
  currentOver: number;         // e.g. 16 (0-indexed over about to be bowled)
  currentBall: number;         // 0-5
  target: number;
  runRate: number;
  requiredRate: number;
  batsman1: Player;
  batsman2: Player;
  batsman1Runs: number;
  batsman2Runs: number;
  batsman1Balls: number;
  batsman2Balls: number;
  currentBowler: Player;
  partnership: number;
  partnershipBalls: number;
  lastBalls: BallResult[];     // last 6-12 balls for display
  lastCommentary: string;
}

// ─── Scenario ────────────────────────────────────────────────────────────────

export interface CaptainMove {
  overNumber: number;
  bowler: Player;
  fieldSetup: FieldSetup;
  lineLength: LineLength;
  captainReasoning: string;
}

export interface MatchScenario {
  id: string;
  team1: string;               // Batting team
  team2: string;               // Fielding team (fan controls this)
  team1Short: string;
  team2Short: string;
  team1Color: string;          // Tailwind gradient class
  team2Color: string;
  team1Accent: string;         // hex for SVG etc
  team2Accent: string;
  venue: string;
  phase: string;               // "Death Overs", "Middle Overs"
  situation: string;           // Narrative description
  pitchConditions: string;     // "Dew factor, flat pitch"
  initialState: MatchState;
  availableBowlers: Player[];
  captainMoves: CaptainMove[]; // Pre-scripted, one per decision window
  totalDecisionWindows: number;
}

// ─── Fan Decision & Evaluation ───────────────────────────────────────────────

export interface FanDecision {
  bowler: Player;
  fieldSetup: FieldSetup;
  lineLength: LineLength;
  decisionTime: number;        // seconds taken (1-20)
}

export type TacticalVerdict =
  | 'Tactical Mastermind'
  | 'Smart Move'
  | 'Acceptable'
  | 'Risky'
  | 'Costly Error';

export interface TacticalEvaluation {
  score: number;               // 0-100
  verdict: TacticalVerdict;
  reasoning: string;
  historical_precedent: string;
  win_prob_delta: number;      // e.g. +5 or -3
  bonus?: string;              // e.g. "Better than the captain!"
}

export interface DecisionRecord {
  overNumber: number;
  fanDecision: FanDecision;
  captainDecision: CaptainMove;
  evaluation: TacticalEvaluation;
  speedBonus: number;
  streakBonus: number;
  totalPoints: number;
  overRuns: number;
  overWickets: number;
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  username: string;
  totalScore: number;
  decisions: number;
  bestVerdict: string;
  scenario: string;
  timestamp: number;
}
