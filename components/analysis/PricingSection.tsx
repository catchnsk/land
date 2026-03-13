'use client';

import { TrendingDown, TrendingUp, Minus, DollarSign } from 'lucide-react';
import type { Property, RecommendationResult } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Props {
  property: Property;
  rec: RecommendationResult;
}

export default function PricingSection({ property, rec }: Props) {
  const { priceHistory, askingPrice } = property;
  const originalPrice = priceHistory[0]?.price ?? askingPrice;
  const totalDrop = originalPrice - askingPrice;
  const dropPct = Math.round((totalDrop / originalPrice) * 100);

  return (
    <div className="space-y-4">
      {/* Price summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <PriceTile label="Asking Price" value={formatCurrency(askingPrice)} highlight />
        <PriceTile label="Fair Market Est." value={formatCurrency(rec.fairMarketEstimate)} />
        <PriceTile label="Original List Price" value={formatCurrency(originalPrice)} />
        <PriceTile
          label="Price Reduction"
          value={totalDrop > 0 ? `-${formatCurrency(totalDrop)} (${dropPct}%)` : 'None'}
          colorClass={totalDrop > 0 ? 'text-green-600' : 'text-gray-500'}
        />
      </div>

      {/* Suggested offer */}
      <div className="rounded-xl border border-brand-100 bg-brand-50 p-4">
        <div className="flex items-center gap-2 mb-3">
          <DollarSign className="w-4 h-4 text-brand-600" />
          <h4 className="text-sm font-semibold text-brand-800">Suggested Offer Range</h4>
        </div>
        <div className="flex items-center gap-4">
          <div>
            <p className="text-xs text-brand-500">Aggressive (low)</p>
            <p className="text-xl font-bold text-brand-700">{formatCurrency(rec.suggestedOfferLow)}</p>
          </div>
          <div className="text-brand-300 text-lg">→</div>
          <div>
            <p className="text-xs text-brand-500">Fair (high)</p>
            <p className="text-xl font-bold text-brand-700">{formatCurrency(rec.suggestedOfferHigh)}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-brand-600 leading-relaxed">{rec.negotiationNotes}</p>
      </div>

      {/* Price history timeline */}
      {priceHistory.length > 1 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Price History</h4>
          <div className="space-y-2">
            {priceHistory.map((entry, idx) => {
              const prev = priceHistory[idx - 1];
              const diff = prev ? entry.price - prev.price : 0;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-lg bg-gray-50 border border-gray-100 px-3 py-2"
                >
                  <div className="w-20 flex-shrink-0 text-xs text-gray-400">{formatDate(entry.date)}</div>
                  <div className="flex-shrink-0">
                    {diff < 0 ? (
                      <TrendingDown className="w-4 h-4 text-green-500" />
                    ) : diff > 0 ? (
                      <TrendingUp className="w-4 h-4 text-red-400" />
                    ) : (
                      <Minus className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <span className="text-xs font-medium text-gray-700 capitalize">{entry.event}</span>
                    {diff !== 0 && (
                      <span className={`ml-2 text-xs ${diff < 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {diff < 0 ? '-' : '+'}
                        {formatCurrency(Math.abs(diff))}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-gray-800">{formatCurrency(entry.price)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Investment outlook */}
      <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Investment Outlook</h4>
        <p className="text-sm text-gray-600 leading-relaxed">{rec.investmentOutlook}</p>
        <p className="mt-2 text-xs text-gray-400">Recommended holding period: {rec.timeHorizon}</p>
      </div>
    </div>
  );
}

function PriceTile({ label, value, highlight, colorClass }: {
  label: string; value: string; highlight?: boolean; colorClass?: string;
}) {
  return (
    <div className={`rounded-lg border p-3 text-center ${highlight ? 'bg-brand-600 border-brand-600' : 'bg-white border-gray-100'}`}>
      <p className={`text-xs mb-1 ${highlight ? 'text-brand-200' : 'text-gray-400'}`}>{label}</p>
      <p className={`text-sm font-bold ${highlight ? 'text-white' : colorClass ?? 'text-gray-800'}`}>{value}</p>
    </div>
  );
}
