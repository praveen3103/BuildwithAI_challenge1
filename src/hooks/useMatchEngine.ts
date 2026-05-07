import { BallResult, MatchState, FieldSetup } from '../types';

// Weighted random ball outcome based on field setup and batting strength
const OUTCOMES: BallResult[] = ['0', '1', '1', '2', '4', '6', 'W'];

function weightedRandom(weights: number[]): number {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

// Weights: [dot, 1, 1, 2, 4, 6, W]  (two "1" slots to increase probability)
const FIELD_WEIGHTS: Record<FieldSetup, number[]> = {
  Attacking:  [20, 20, 15, 10, 10,  5, 20], // More wickets, fewer boundaries
  Balanced:   [18, 22, 18, 12, 12,  8, 10],
  Defensive:  [12, 20, 20, 15, 15, 13,  5], // More runs, fewer wickets
  Death:      [14, 18, 16, 12, 18, 16,  6], // Death — lots of boundaries
};

export function simulateBall(fieldSetup: FieldSetup): BallResult {
  const weights = FIELD_WEIGHTS[fieldSetup];
  const idx = weightedRandom(weights);
  return OUTCOMES[idx];
}

export function simulateOver(fieldSetup: FieldSetup): BallResult[] {
  const balls: BallResult[] = [];
  for (let i = 0; i < 6; i++) {
    balls.push(simulateBall(fieldSetup));
  }
  return balls;
}

export function applyOverToMatchState(
  state: MatchState,
  balls: BallResult[],
): MatchState {
  let { score, wickets, currentOver, partnership, partnershipBalls,
        batsman1Runs, batsman2Runs, batsman1Balls, batsman2Balls } = state;

  for (const ball of balls) {
    const runs = ball === 'W' ? 0 : ball === 'Wd' ? 1 : parseInt(ball, 10);
    if (ball === 'W') {
      wickets = Math.min(wickets + 1, 10);
      partnership = 0;
      partnershipBalls = 0;
    } else {
      score += runs;
      partnership += runs;
      partnershipBalls++;
      batsman1Runs += runs; // simplified — always striker
      batsman1Balls++;
    }
  }

  const totalBalls = (currentOver + 1) * 6;
  const newRunRate = totalBalls > 0 ? (score / totalBalls) * 6 : 0;
  const ballsLeft = (20 - currentOver - 1) * 6;
  const newRequiredRate = state.target > 0 && ballsLeft > 0
    ? ((state.target - score) / ballsLeft) * 6
    : 0;

  return {
    ...state,
    score,
    wickets,
    currentOver: currentOver + 1,
    currentBall: 0,
    runRate: parseFloat(newRunRate.toFixed(2)),
    requiredRate: parseFloat(newRequiredRate.toFixed(2)),
    partnership,
    partnershipBalls,
    batsman1Runs,
    batsman2Runs,
    batsman1Balls,
    batsman2Balls,
    lastBalls: balls,
    lastCommentary: getCommentary(balls),
  };
}

function getCommentary(balls: BallResult[]): string {
  const total = balls.reduce((acc, b) => {
    if (b === 'W') return acc;
    if (b === 'Wd') return acc + 1;
    return acc + parseInt(b, 10);
  }, 0);
  const wickets = balls.filter(b => b === 'W').length;
  const sixes = balls.filter(b => b === '6').length;
  const fours = balls.filter(b => b === '4').length;

  if (wickets >= 2) return `Double strike over! ${wickets} wickets fell — massive shift in momentum!`;
  if (wickets === 1 && total <= 4) return `Excellent over — wicket + only ${total} runs. Fielding team in control.`;
  if (sixes >= 2) return `Carnage! ${sixes} sixes in the over — batting team taking the attack to the bowler!`;
  if (total >= 18) return `Expensive over — ${total} runs! The bowling team will look to regroup.`;
  if (total <= 4 && wickets === 0) return `Superb over — only ${total} runs conceded. Pressure building on batters.`;
  return `Over complete — ${total} run${total !== 1 ? 's' : ''} scored${fours ? `, ${fours} four${fours > 1 ? 's' : ''}` : ''}.`;
}

export function calculateSpeedBonus(secondsTaken: number): number {
  if (secondsTaken <= 5) return 20;
  if (secondsTaken <= 10) return 10;
  if (secondsTaken <= 15) return 5;
  return 0;
}
