import React from 'react';
import { FieldSetup } from '../types';

interface Position { id: string; x: number; y: number; label: string; }

const ALL_POSITIONS: Position[] = [
  { id: 'wk',     x: 200, y: 272, label: 'WK' },
  { id: 'slip1',  x: 235, y: 258, label: '1st Slip' },
  { id: 'slip2',  x: 258, y: 248, label: '2nd Slip' },
  { id: 'gully',  x: 285, y: 228, label: 'Gully' },
  { id: 'point',  x: 315, y: 195, label: 'Point' },
  { id: 'coverpt',x: 305, y: 162, label: 'Cov Pt' },
  { id: 'cover',  x: 278, y: 138, label: 'Cover' },
  { id: 'midoff', x: 232, y: 110, label: 'Mid-off' },
  { id: 'longoff',x: 280, y: 55,  label: 'Long-off' },
  { id: 'midon',  x: 168, y: 110, label: 'Mid-on' },
  { id: 'longon', x: 120, y: 55,  label: 'Long-on' },
  { id: 'midwkt', x: 105, y: 158, label: 'Mid-wkt' },
  { id: 'deepmw', x: 55,  y: 130, label: 'Deep MW' },
  { id: 'sqleg',  x: 88,  y: 200, label: 'Sq Leg' },
  { id: 'finleg', x: 138, y: 342, label: 'Fine Leg' },
  { id: 'thirdmn',x: 318, y: 92,  label: '3rd Man' },
  { id: 'deepsq', x: 35,  y: 210, label: 'Deep Sq' },
];

const FORMATIONS: Record<FieldSetup, string[]> = {
  Attacking:  ['wk', 'slip1', 'slip2', 'gully', 'point', 'cover', 'midoff', 'midon'],
  Balanced:   ['wk', 'slip1', 'point', 'coverpt', 'midoff', 'midon', 'midwkt', 'sqleg'],
  Defensive:  ['wk', 'finleg', 'thirdmn', 'coverpt', 'midoff', 'midon', 'deepmw', 'deepsq'],
  Death:      ['wk', 'finleg', 'thirdmn', 'longoff', 'longon', 'deepmw', 'deepsq', 'sqleg'],
};

interface FieldDiagramProps { fieldSetup: FieldSetup; accent?: string; }

export default function FieldDiagram({ fieldSetup, accent = '#6366f1' }: FieldDiagramProps) {
  const activeIds = new Set(FORMATIONS[fieldSetup]);

  return (
    <div className="relative w-full aspect-square max-w-[280px] mx-auto select-none">
      <svg viewBox="0 0 400 400" className="w-full h-full">
        {/* Outer boundary oval */}
        <ellipse cx="200" cy="200" rx="188" ry="188" fill="#0f2d1a" stroke="#1a4a2a" strokeWidth="2" />
        {/* 30-yard circle */}
        <ellipse cx="200" cy="200" rx="105" ry="105" fill="none" stroke="#1e5c30" strokeWidth="1.5" strokeDasharray="6 4" />
        {/* Pitch */}
        <rect x="188" y="140" width="24" height="120" rx="3" fill="#2d5a1a" stroke="#3a7025" strokeWidth="1" />
        {/* Stumps batsman end */}
        <line x1="196" y1="248" x2="204" y2="248" stroke="#8adc6e" strokeWidth="2" />
        {/* Stumps bowler end */}
        <line x1="196" y1="152" x2="204" y2="152" stroke="#8adc6e" strokeWidth="2" />
        {/* Crease lines */}
        <line x1="184" y1="246" x2="216" y2="246" stroke="#4a8a35" strokeWidth="1" />
        <line x1="184" y1="154" x2="216" y2="154" stroke="#4a8a35" strokeWidth="1" />

        {/* Fielder positions */}
        {ALL_POSITIONS.map(pos => {
          const isActive = activeIds.has(pos.id);
          const isWK = pos.id === 'wk';
          return (
            <g key={pos.id}>
              <circle
                cx={pos.x} cy={pos.y} r={isWK ? 9 : 8}
                fill={isActive ? accent : '#1e293b'}
                stroke={isActive ? accent : '#334155'}
                strokeWidth={isActive ? 2 : 1}
                opacity={isActive ? 1 : 0.4}
                style={{ transition: 'all 0.4s ease', filter: isActive ? `drop-shadow(0 0 6px ${accent}88)` : 'none' }}
              />
              {isWK && (
                <text x={pos.x} y={pos.y + 4} textAnchor="middle"
                  fill="white" fontSize="7" fontWeight="bold">WK</text>
              )}
              {isActive && !isWK && (
                <text x={pos.x} y={pos.y + 18} textAnchor="middle"
                  fill="#cbd5e1" fontSize="7" fontFamily="monospace">{pos.label}</text>
              )}
            </g>
          );
        })}

        {/* Bowler marker */}
        <circle cx="200" cy="152" r="6" fill="#f59e0b" opacity="0.9" />
        <text x="200" y="144" textAnchor="middle" fill="#fbbf24" fontSize="8" fontWeight="bold">B</text>
      </svg>

      {/* Formation label */}
      <div className="absolute bottom-1 left-0 right-0 text-center">
        <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
          style={{ color: accent, backgroundColor: `${accent}22`, border: `1px solid ${accent}44` }}>
          {fieldSetup}
        </span>
      </div>
    </div>
  );
}
