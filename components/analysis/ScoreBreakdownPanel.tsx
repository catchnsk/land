import type { RiskScore } from '@/types';
import { SCORE_WEIGHTS } from '@/types';
import { ScoreBar } from '@/components/ui/ScoreGauge';
import ScoreGauge from '@/components/ui/ScoreGauge';

const LABEL_MAP: Record<string, string> = {
  priceVsComps:           'Price vs. Comparables',
  floodEnvironmental:     'Flood & Environmental Safety',
  taxesCarryingCost:      'Taxes & Carrying Cost',
  growthPotential:        'Growth Potential',
  buildabilityUtilities:  'Buildability & Utilities',
  resaleRentalAppeal:     'Resale / Rental Appeal',
  locationDesirability:   'Location Desirability',
};

interface Props {
  riskScore: RiskScore;
}

export default function ScoreBreakdownPanel({ riskScore }: Props) {
  const { breakdown, overallScore, pros, cons } = riskScore;

  return (
    <div className="space-y-6">
      {/* Overall + gauge */}
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <ScoreGauge score={overallScore} size="lg" />
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Overall Investment Score</h3>
          <p className="text-sm text-gray-500">
            Weighted score across 7 categories. Higher = better risk-adjusted value.
            Scores 80+ = Strong Buy; 65–79 = Buy with Caution; 50–64 = Below Target Price Only; 35–49 = Speculative; &lt;35 = Avoid.
          </p>
        </div>
      </div>

      {/* Breakdown bars */}
      <div className="space-y-3 bg-gray-50 rounded-xl border border-gray-100 p-4">
        <h4 className="text-sm font-semibold text-gray-700">Score Breakdown</h4>
        {Object.entries(breakdown).map(([key, val]) => (
          <ScoreBar
            key={key}
            label={LABEL_MAP[key] ?? key}
            score={val}
            weight={(SCORE_WEIGHTS as Record<string, number>)[key] ?? 0}
          />
        ))}
      </div>

      {/* Pros & Cons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-green-50 rounded-xl border border-green-100 p-4">
          <h4 className="text-sm font-semibold text-green-800 mb-3">Key Strengths</h4>
          <ul className="space-y-2">
            {pros.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-green-800">
                <span className="flex-shrink-0 mt-0.5">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-red-50 rounded-xl border border-red-100 p-4">
          <h4 className="text-sm font-semibold text-red-800 mb-3">Key Concerns</h4>
          <ul className="space-y-2">
            {cons.map((c, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-red-800">
                <span className="flex-shrink-0 mt-0.5">⚠</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
