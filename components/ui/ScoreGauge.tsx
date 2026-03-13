'use client';

import { cn, scoreColor, scoreBarColor } from '@/lib/utils';

interface ScoreGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
}

export default function ScoreGauge({ score, size = 'md', showLabel = true, label }: ScoreGaugeProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const circumference = 2 * Math.PI * 44; // radius 44
  const offset = circumference - (clampedScore / 100) * circumference;

  const getStrokeColor = () => {
    if (clampedScore >= 80) return '#22c55e';
    if (clampedScore >= 65) return '#3b82f6';
    if (clampedScore >= 50) return '#eab308';
    if (clampedScore >= 35) return '#f97316';
    return '#ef4444';
  };

  const sizeMap = {
    sm: { svgSize: 80,  r: 32, cx: 40, cy: 40, fontSize: 'text-lg', labelSize: 'text-xs' },
    md: { svgSize: 120, r: 44, cx: 60, cy: 60, fontSize: 'text-3xl', labelSize: 'text-xs' },
    lg: { svgSize: 160, r: 60, cx: 80, cy: 80, fontSize: 'text-4xl', labelSize: 'text-sm' },
  };

  const { svgSize, r, cx, cy, fontSize, labelSize } = sizeMap[size];
  const circum = 2 * Math.PI * r;
  const strokeOffset = circum - (clampedScore / 100) * circum;

  return (
    <div className="flex flex-col items-center">
      <div className="relative inline-flex items-center justify-center">
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize * 1.333} ${svgSize * 1.333}`}
          className="-rotate-90"
        >
          {/* Background ring */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={size === 'sm' ? 6 : 8}
          />
          {/* Score arc */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={getStrokeColor()}
            strokeWidth={size === 'sm' ? 6 : 8}
            strokeLinecap="round"
            strokeDasharray={circum}
            strokeDashoffset={strokeOffset}
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold leading-none', fontSize, scoreColor(clampedScore))}>
            {clampedScore}
          </span>
          {showLabel && (
            <span className="text-gray-400 text-xs mt-0.5">/100</span>
          )}
        </div>
      </div>
      {label && (
        <span className={cn('mt-1 text-gray-500 font-medium text-center', labelSize)}>{label}</span>
      )}
    </div>
  );
}

// ── Mini bar score (for breakdown rows) ──────────────────────────────────

interface ScoreBarProps {
  label: string;
  score: number;
  weight: number;
}

export function ScoreBar({ label, score, weight }: ScoreBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{(weight * 100).toFixed(0)}% weight</span>
          <span className={cn('font-semibold', scoreColor(score))}>{score}</span>
        </div>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-700', scoreBarColor(score))}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
