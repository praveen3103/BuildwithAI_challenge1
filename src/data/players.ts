import { Player } from '../types';

// ─── CSK Bowlers ─────────────────────────────────────────────────────────────
export const cskBowlers: Player[] = [
  { id: 'jadeja', name: 'Ravindra Jadeja', shortName: 'Jadeja', initials: 'RJ', type: 'allround', battingHand: 'L', bowlingStyle: 'SlowLeft', economy: 7.1, wicketsThisInnings: 1, oversBowled: 3 },
  { id: 'pathirana', name: 'Matheesha Pathirana', shortName: 'Pathirana', initials: 'MP', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 8.4, wicketsThisInnings: 2, oversBowled: 3 },
  { id: 'theekshana', name: 'Maheesh Theekshana', shortName: 'Theekshana', initials: 'MT', type: 'bowl', battingHand: 'R', bowlingStyle: 'OffSpin', economy: 7.8, wicketsThisInnings: 0, oversBowled: 3 },
  { id: 'bravo', name: 'Tushar Deshpande', shortName: 'Deshpande', initials: 'TD', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 9.2, wicketsThisInnings: 0, oversBowled: 2 },
  { id: 'mukesh', name: 'Mukesh Choudhary', shortName: 'M. Choudhary', initials: 'MC', type: 'bowl', battingHand: 'L', bowlingStyle: 'FastMedium', economy: 8.9, wicketsThisInnings: 0, oversBowled: 2 },
];

// ─── MI Bowlers ───────────────────────────────────────────────────────────────
export const miBowlers: Player[] = [
  { id: 'bumrah', name: 'Jasprit Bumrah', shortName: 'Bumrah', initials: 'JB', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 6.8, wicketsThisInnings: 1, oversBowled: 3 },
  { id: 'boult', name: 'Trent Boult', shortName: 'Boult', initials: 'TB', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 8.2, wicketsThisInnings: 1, oversBowled: 3 },
  { id: 'hardik', name: 'Hardik Pandya', shortName: 'Hardik', initials: 'HP', type: 'allround', battingHand: 'R', bowlingStyle: 'FastMedium', economy: 9.1, wicketsThisInnings: 0, oversBowled: 2 },
  { id: 'kartikeya', name: 'Kumar Kartikeya', shortName: 'Kartikeya', initials: 'KK', type: 'bowl', battingHand: 'L', bowlingStyle: 'SlowLeft', economy: 7.5, wicketsThisInnings: 1, oversBowled: 3 },
  { id: 'chawla', name: 'Piyush Chawla', shortName: 'P. Chawla', initials: 'PC', type: 'bowl', battingHand: 'R', bowlingStyle: 'LegSpin', economy: 8.3, wicketsThisInnings: 0, oversBowled: 2 },
];

// ─── RCB Bowlers ──────────────────────────────────────────────────────────────
export const rcbBowlers: Player[] = [
  { id: 'siraj', name: 'Mohammed Siraj', shortName: 'Siraj', initials: 'MS', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 7.9, wicketsThisInnings: 2, oversBowled: 3 },
  { id: 'hazlewood', name: 'Josh Hazlewood', shortName: 'Hazlewood', initials: 'JH', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 7.2, wicketsThisInnings: 1, oversBowled: 3 },
  { id: 'swapnil', name: 'Swapnil Singh', shortName: 'Swapnil', initials: 'SS', type: 'bowl', battingHand: 'R', bowlingStyle: 'OffSpin', economy: 8.1, wicketsThisInnings: 0, oversBowled: 2 },
  { id: 'lomror', name: 'Mahipal Lomror', shortName: 'Lomror', initials: 'ML', type: 'allround', battingHand: 'L', bowlingStyle: 'SlowLeft', economy: 9.3, wicketsThisInnings: 0, oversBowled: 2 },
  { id: 'raza', name: 'Sikandar Raza', shortName: 'Raza', initials: 'SR', type: 'allround', battingHand: 'R', bowlingStyle: 'OffSpin', economy: 8.5, wicketsThisInnings: 1, oversBowled: 3 },
];

// ─── GT Bowlers ───────────────────────────────────────────────────────────────
export const gtBowlers: Player[] = [
  { id: 'shami', name: 'Mohammed Shami', shortName: 'Shami', initials: 'SH', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 7.4, wicketsThisInnings: 2, oversBowled: 3 },
  { id: 'rashid', name: 'Rashid Khan', shortName: 'Rashid', initials: 'RK', type: 'bowl', battingHand: 'R', bowlingStyle: 'LegSpin', economy: 6.5, wicketsThisInnings: 1, oversBowled: 3 },
  { id: 'mohit', name: 'Mohit Sharma', shortName: 'M. Sharma', initials: 'MO', type: 'bowl', battingHand: 'R', bowlingStyle: 'Pace', economy: 8.6, wicketsThisInnings: 1, oversBowled: 3 },
  { id: 'noor', name: 'Noor Ahmad', shortName: 'Noor', initials: 'NA', type: 'bowl', battingHand: 'L', bowlingStyle: 'SlowLeft', economy: 7.8, wicketsThisInnings: 0, oversBowled: 2 },
  { id: 'warrier', name: 'Sandeep Warrier', shortName: 'Warrier', initials: 'SW', type: 'bowl', battingHand: 'R', bowlingStyle: 'FastMedium', economy: 9.3, wicketsThisInnings: 0, oversBowled: 2 },
];

// ─── CSK Batsmen ──────────────────────────────────────────────────────────────
export const cskBatsmen: Player[] = [
  { id: 'dhoni', name: 'MS Dhoni', shortName: 'Dhoni', initials: 'MD', type: 'wk', battingHand: 'R' },
  { id: 'du_plessis', name: 'Faf du Plessis', shortName: 'du Plessis', initials: 'FD', type: 'bat', battingHand: 'R' },
];

// ─── MI Batsmen ───────────────────────────────────────────────────────────────
export const miBatsmen: Player[] = [
  { id: 'rohit', name: 'Rohit Sharma', shortName: 'Rohit', initials: 'RS', type: 'bat', battingHand: 'R' },
  { id: 'ishan', name: 'Ishan Kishan', shortName: 'I. Kishan', initials: 'IK', type: 'wk', battingHand: 'L' },
  { id: 'suryakumar', name: 'Suryakumar Yadav', shortName: 'SKY', initials: 'SK', type: 'bat', battingHand: 'R' },
  { id: 'tilak', name: 'Tilak Varma', shortName: 'Tilak', initials: 'TV', type: 'bat', battingHand: 'L' },
];

// ─── KKR Batsmen ──────────────────────────────────────────────────────────────
export const kkrBatsmen: Player[] = [
  { id: 'venk', name: 'Venkatesh Iyer', shortName: 'V. Iyer', initials: 'VI', type: 'allround', battingHand: 'L' },
  { id: 'narine', name: 'Sunil Narine', shortName: 'Narine', initials: 'SN', type: 'allround', battingHand: 'L' },
  { id: 'rinku', name: 'Rinku Singh', shortName: 'Rinku', initials: 'RI', type: 'bat', battingHand: 'L' },
  { id: 'andre', name: 'Andre Russell', shortName: 'Russell', initials: 'AR', type: 'allround', battingHand: 'R' },
];

// ─── RR Batsmen ───────────────────────────────────────────────────────────────
export const rrBatsmen: Player[] = [
  { id: 'buttler', name: 'Jos Buttler', shortName: 'Buttler', initials: 'JB', type: 'wk', battingHand: 'R' },
  { id: 'samson', name: 'Sanju Samson', shortName: 'Samson', initials: 'SS', type: 'wk', battingHand: 'R' },
  { id: 'hetmyer', name: 'Shimron Hetmyer', shortName: 'Hetmyer', initials: 'SH', type: 'bat', battingHand: 'L' },
];
