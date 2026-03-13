import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import type { RiskFactor } from '@/types';
import { cn, riskLevelColor } from '@/lib/utils';

const RISK_ICONS = {
  low:    <ShieldCheck className="w-4 h-4 text-green-600" />,
  medium: <ShieldQuestion className="w-4 h-4 text-yellow-600" />,
  high:   <ShieldAlert className="w-4 h-4 text-red-600" />,
};

const LEVEL_LABELS = {
  low:    { label: 'Low Risk',    class: 'bg-green-100 text-green-800 border-green-200' },
  medium: { label: 'Caution',     class: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  high:   { label: 'High Risk',   class: 'bg-red-100 text-red-800 border-red-200' },
};

interface Props {
  factors: RiskFactor[];
}

export default function RiskPanel({ factors }: Props) {
  const high   = factors.filter(f => f.level === 'high');
  const medium = factors.filter(f => f.level === 'medium');
  const low    = factors.filter(f => f.level === 'low');

  const ordered = [...high, ...medium, ...low];

  return (
    <div className="space-y-3">
      {/* Summary row */}
      <div className="flex gap-3 flex-wrap">
        <SummaryChip level="high"   count={high.length} />
        <SummaryChip level="medium" count={medium.length} />
        <SummaryChip level="low"    count={low.length} />
      </div>

      {/* Risk factor rows */}
      <div className="space-y-2">
        {ordered.map((factor, i) => (
          <div
            key={i}
            className={cn(
              'rounded-lg border p-3 transition-all',
              LEVEL_LABELS[factor.level].class,
            )}
          >
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 mt-0.5">{RISK_ICONS[factor.level]}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold">{factor.title}</span>
                  <span className={cn('text-xs px-1.5 py-0.5 rounded-full border font-medium', LEVEL_LABELS[factor.level].class)}>
                    {factor.category}
                  </span>
                  {factor.mitigable && (
                    <span className="text-xs text-gray-500 italic">Mitigable</span>
                  )}
                </div>
                <p className="text-xs mt-1 opacity-80 leading-relaxed">{factor.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SummaryChip({ level, count }: { level: 'high' | 'medium' | 'low'; count: number }) {
  const cfg = LEVEL_LABELS[level];
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold', cfg.class)}>
      {RISK_ICONS[level]}
      {count} {cfg.label}
    </span>
  );
}
