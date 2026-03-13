import {
  TrendingUp, AlertTriangle, CheckCircle, XCircle, ArrowRight, Lightbulb
} from 'lucide-react';
import type { RecommendationResult } from '@/types';
import { formatCurrency, recommendationColor } from '@/lib/utils';
import ScoreGauge from '@/components/ui/ScoreGauge';

interface Props {
  rec: RecommendationResult;
}

const ICONS: Record<string, React.ReactNode> = {
  'Strong Buy':                   <CheckCircle className="w-5 h-5" />,
  'Buy with Caution':             <TrendingUp  className="w-5 h-5" />,
  'Only Buy Below Target Price':  <AlertTriangle className="w-5 h-5" />,
  'Speculative Buy':              <AlertTriangle className="w-5 h-5" />,
  'Avoid':                        <XCircle    className="w-5 h-5" />,
};

export default function RecommendationBox({ rec }: Props) {
  const colors = recommendationColor(rec.recommendation);

  return (
    <div className={`rounded-xl border-2 ${colors.border} ${colors.bg} overflow-hidden`}>
      {/* Header */}
      <div className={`px-6 py-4 border-b ${colors.border}`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={colors.text}>{ICONS[rec.recommendation]}</span>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Final Recommendation</p>
              <h3 className={`text-xl font-bold ${colors.text}`}>{rec.recommendation}</h3>
            </div>
          </div>
          <ScoreGauge score={rec.rating} size="md" />
        </div>
      </div>

      {/* Offer range */}
      <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-gray-100">
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-1">Suggested Offer Range</p>
          <p className="text-lg font-bold text-gray-900">
            {formatCurrency(rec.suggestedOfferLow)} – {formatCurrency(rec.suggestedOfferHigh)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-1">Fair Market Estimate</p>
          <p className="text-lg font-bold text-brand-600">{formatCurrency(rec.fairMarketEstimate)}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-1">Ideal Time Horizon</p>
          <p className="text-lg font-bold text-gray-900">{rec.timeHorizon}</p>
        </div>
      </div>

      {/* Best use / strengths / risks */}
      <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-gray-400 font-medium">Biggest Strength</p>
              <p className="text-sm text-gray-800 font-medium">{rec.biggestStrength}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-gray-400 font-medium">Biggest Risk</p>
              <p className="text-sm text-gray-800 font-medium">{rec.biggestRisk}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Lightbulb className="w-4 h-4 text-gold-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-gray-400 font-medium">Best Use Case</p>
              <p className="text-sm text-gray-800 font-medium">{rec.bestUseCase}</p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-400 font-medium mb-2">Reasons to Buy</p>
          <ul className="space-y-1">
            {rec.reasonsForBuy.map((r, i) => (
              <li key={i} className="flex items-start gap-1.5 text-sm text-gray-700">
                <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Caution & hidden risks */}
      {rec.reasonsForCaution.length > 0 && (
        <div className="px-6 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 font-medium mb-2">Caution Points</p>
            <ul className="space-y-1">
              {rec.reasonsForCaution.map((r, i) => (
                <li key={i} className="flex items-start gap-1.5 text-sm text-gray-700">
                  <span className="text-yellow-500 mt-0.5 flex-shrink-0">⚠</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium mb-2">Hidden Risks to Verify</p>
            <ul className="space-y-1">
              {rec.hiddenRisks.slice(0, 4).map((r, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                  <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Negotiation note */}
      <div className="px-6 py-3 bg-white/50 border-t border-gray-100 rounded-b-xl">
        <p className="text-xs text-gray-500">
          <strong className="text-gray-700">Negotiation Tip:</strong> {rec.negotiationNotes}
        </p>
      </div>
    </div>
  );
}
