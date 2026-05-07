import React from 'react';
import { motion } from 'motion/react';

interface GaugeProps {
  value: number;
  max?: number;
  label: string;
  color?: string;
  size?: 'sm' | 'md';
}

export default function Gauge({ value, max = 100, label, color = 'text-emerald-500', size = 'md' }: GaugeProps) {
  const radius = size === 'sm' ? 55 : 80;
  const strokeWidth = size === 'sm' ? 9 : 12;
  const normalizedValue = Math.min(Math.max(value, 0), max);
  const percentage = normalizedValue / max;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - percentage * circumference;
  const dim = size === 'sm' ? { w: 130, h: 75, vw: 140, vh: 80 } : { w: 200, h: 110, vw: 200, vh: 110 };

  return (
    <div className="flex flex-col items-center">
      <div className={`relative overflow-hidden flex items-end justify-center`}
        style={{ width: dim.w, height: dim.h }}>
        <svg className="absolute top-0 left-0 w-full h-full" viewBox={`0 0 ${dim.vw} ${dim.vh}`}>
          <path
            d={`M ${20 * (dim.vw / 200)} ${90 * (dim.vh / 110)} A ${radius} ${radius} 0 0 1 ${180 * (dim.vw / 200)} ${90 * (dim.vh / 110)}`}
            fill="none" stroke="currentColor" strokeWidth={strokeWidth}
            strokeLinecap="round" className="text-slate-800"
          />
          <motion.path
            d={`M ${20 * (dim.vw / 200)} ${90 * (dim.vh / 110)} A ${radius} ${radius} 0 0 1 ${180 * (dim.vw / 200)} ${90 * (dim.vh / 110)}`}
            fill="none" stroke="currentColor" strokeWidth={strokeWidth}
            strokeLinecap="round" className={color}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        <div className="mb-1 flex items-baseline gap-1">
          <span className={`font-heading font-bold ${size === 'sm' ? 'text-xl' : 'text-3xl'}`}>
            {Math.round(value)}
          </span>
          <span className="text-xs font-medium text-slate-400">%</span>
        </div>
      </div>
      <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">{label}</div>
    </div>
  );
}
