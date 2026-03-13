import Link from 'next/link';
import {
  CheckCircle, XCircle, Trophy, TrendingUp, ShieldCheck,
} from 'lucide-react';
import type { PropertyAnalysis } from '@/types';
import { formatCurrency, recommendationColor, floodRiskColor } from '@/lib/utils';
import ScoreGauge from '@/components/ui/ScoreGauge';
import Badge from '@/components/ui/Badge';

interface Props {
  analyses: PropertyAnalysis[];
}

export default function ComparisonTable({ analyses }: Props) {
  if (analyses.length < 2) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p>Add at least 2 properties to compare.</p>
      </div>
    );
  }

  const scores = analyses.map(a => a.riskScore.overallScore);
  const maxScore = Math.max(...scores);
  const minRisk = Math.max(...analyses.map(a =>
    a.riskScore.breakdown.floodEnvironmental + a.riskScore.breakdown.taxesCarryingCost
  ));
  const maxGrowth = Math.max(...analyses.map(a => a.riskScore.breakdown.growthPotential));

  return (
    <div className="space-y-4">
      {/* Winner cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {analyses.map(a => {
          const isTopValue = a.riskScore.overallScore === maxScore;
          const isLowestRisk = (a.riskScore.breakdown.floodEnvironmental + a.riskScore.breakdown.taxesCarryingCost) === minRisk;
          const isTopGrowth = a.riskScore.breakdown.growthPotential === maxGrowth;
          if (!isTopValue && !isLowestRisk && !isTopGrowth) return null;
          return (
            <WinnerCard
              key={a.property.id}
              label={isTopValue ? 'Best Overall Value' : isLowestRisk ? 'Lowest Risk' : 'Best Long-Term Appreciation'}
              icon={isTopValue ? <Trophy className="w-4 h-4" /> : isLowestRisk ? <ShieldCheck className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
              address={a.property.address.street}
              city={`${a.property.address.city}, ${a.property.address.state}`}
              colorClass={isTopValue ? 'border-gold-400 bg-gold-50 text-gold-700' : isLowestRisk ? 'border-green-300 bg-green-50 text-green-700' : 'border-blue-300 bg-blue-50 text-blue-700'}
            />
          );
        })}
      </div>

      {/* Comparison grid */}
      <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-card">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 w-36">Category</th>
              {analyses.map(a => (
                <th key={a.property.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-700 min-w-[160px]">
                  <Link href={`/report/${a.property.id}`} className="hover:text-brand-600 transition-colors">
                    <p className="text-xs font-bold text-gray-800 truncate">{a.property.address.street}</p>
                    <p className="text-xs text-gray-400 font-normal">{a.property.address.city}, {a.property.address.state}</p>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {/* Score */}
            <CompRow label="Investment Score">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center">
                  <div className="flex justify-center">
                    <ScoreGauge score={a.riskScore.overallScore} size="sm" showLabel={false} />
                  </div>
                </td>
              ))}
            </CompRow>

            {/* Recommendation */}
            <CompRow label="Recommendation">
              {analyses.map(a => {
                const c = recommendationColor(a.recommendation.recommendation);
                return (
                  <td key={a.property.id} className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-semibold ${c.bg} ${c.text} ${c.border}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                      {a.recommendation.recommendation}
                    </span>
                  </td>
                );
              })}
            </CompRow>

            {/* Asking Price */}
            <CompRow label="Asking Price">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-sm font-bold text-brand-600">
                  {formatCurrency(a.property.askingPrice)}
                </td>
              ))}
            </CompRow>

            {/* Annual Tax */}
            <CompRow label="Annual Tax">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-sm text-gray-700">
                  {formatCurrency(a.taxRecord.annualTax)}
                  <span className="text-xs text-gray-400 block">({a.taxRecord.effectiveTaxRate.toFixed(2)}%)</span>
                </td>
              ))}
            </CompRow>

            {/* HOA/CDD */}
            <CompRow label="HOA / CDD">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-xs text-gray-700">
                  {a.property.hoa
                    ? `$${a.property.hoaFee}/mo${a.property.cddfee ? ` + $${a.property.cddfee}/yr CDD` : ''}`
                    : <span className="text-green-600 font-medium">None</span>}
                </td>
              ))}
            </CompRow>

            {/* Flood Risk */}
            <CompRow label="Flood Risk">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center">
                  <span className={`inline-block px-2 py-0.5 rounded-full border text-xs font-semibold capitalize ${floodRiskColor(a.floodRecord.floodRisk)}`}>
                    {a.floodRecord.femaZone} — {a.floodRecord.floodRisk.replace('_', ' ')}
                  </span>
                </td>
              ))}
            </CompRow>

            {/* Acreage / Sqft */}
            <CompRow label="Size">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-xs text-gray-700">
                  {a.property.acreage ? `${a.property.acreage} acres` : '—'}
                  {a.property.sqft ? `${a.property.sqft.toLocaleString()} sqft` : ''}
                </td>
              ))}
            </CompRow>

            {/* Suggested offer */}
            <CompRow label="Suggested Offer">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-800">
                  {formatCurrency(a.recommendation.suggestedOfferLow)} –{' '}
                  {formatCurrency(a.recommendation.suggestedOfferHigh)}
                </td>
              ))}
            </CompRow>

            {/* Best use */}
            <CompRow label="Best Use">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-xs text-gray-700">
                  {a.recommendation.bestUseCase}
                </td>
              ))}
            </CompRow>

            {/* Key strength */}
            <CompRow label="Top Strength" shade>
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-xs text-green-700">
                  ✓ {a.recommendation.biggestStrength}
                </td>
              ))}
            </CompRow>

            {/* Key risk */}
            <CompRow label="Top Risk" shade>
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center text-xs text-red-600">
                  ⚠ {a.recommendation.biggestRisk}
                </td>
              ))}
            </CompRow>

            {/* Report link */}
            <CompRow label="Full Report">
              {analyses.map(a => (
                <td key={a.property.id} className="px-4 py-3 text-center">
                  <Link
                    href={`/report/${a.property.id}`}
                    className="text-xs text-brand-600 hover:text-brand-800 font-semibold underline"
                  >
                    View Report →
                  </Link>
                </td>
              ))}
            </CompRow>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CompRow({ label, children, shade }: {
  label: string; children: React.ReactNode; shade?: boolean;
}) {
  return (
    <tr className={shade ? 'bg-gray-25' : ''}>
      <td className="px-4 py-3 text-xs font-semibold text-gray-500 align-top">{label}</td>
      {children}
    </tr>
  );
}

function WinnerCard({ label, icon, address, city, colorClass }: {
  label: string; icon: React.ReactNode; address: string; city: string; colorClass: string;
}) {
  return (
    <div className={`rounded-xl border-2 p-3 ${colorClass}`}>
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span className="text-xs font-bold uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-sm font-semibold truncate">{address}</p>
      <p className="text-xs opacity-70">{city}</p>
    </div>
  );
}
