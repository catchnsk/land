import { Receipt, TrendingUp } from 'lucide-react';
import type { TaxRecord } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface Props {
  tax: TaxRecord;
  state: 'FL' | 'NC';
}

export default function TaxSection({ tax, state }: Props) {
  const rateColor = tax.effectiveTaxRate < 1.0
    ? 'text-green-600' : tax.effectiveTaxRate < 1.5
    ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="space-y-4">
      {/* Key figures */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatBox label="Annual Tax" value={formatCurrency(tax.annualTax)} emphasis />
        <StatBox label="Assessed Value" value={formatCurrency(tax.assessedValue)} />
        <StatBox label="Market Value" value={formatCurrency(tax.marketValue)} />
        <StatBox label="Effective Rate" value={`${tax.effectiveTaxRate.toFixed(2)}%`} colorClass={rateColor} />
      </div>

      {/* Tax History Chart (simplified bar) */}
      <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-brand-500" />
          <h4 className="text-sm font-semibold text-gray-700">Tax History</h4>
        </div>
        <div className="space-y-2">
          {tax.taxHistory.map(entry => {
            const maxTax = Math.max(...tax.taxHistory.map(e => e.annualTax));
            const pct = (entry.annualTax / maxTax) * 100;
            return (
              <div key={entry.year} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-10 flex-shrink-0">{entry.year}</span>
                <div className="flex-1 h-5 bg-gray-100 rounded overflow-hidden">
                  <div
                    className="h-full bg-brand-400 rounded transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-gray-700 w-16 text-right">
                  {formatCurrency(entry.annualTax)}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Assessed: {formatCurrency(tax.taxHistory.at(-1)?.assessedValue ?? 0)} ({tax.taxYear})
        </p>
      </div>

      {/* Exemptions */}
      {tax.exemptions.length > 0 && (
        <div className="bg-green-50 border border-green-100 rounded-lg p-3">
          <p className="text-xs font-semibold text-green-800 mb-1">Available Exemptions</p>
          <ul className="text-xs text-green-700 space-y-0.5">
            {tax.exemptions.map((e, i) => (
              <li key={i} className="flex items-start gap-1"><span>✓</span>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {/* State-specific notes */}
      {state === 'FL' && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800">
          <strong>Florida Note:</strong> Homestead exemption reduces assessed value by $50,000 for primary residents.
          Save-Our-Homes cap limits annual assessment increases to 3%. Non-homestead investment properties have no cap.
        </div>
      )}
      {state === 'NC' && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800">
          <strong>North Carolina Note:</strong> NC has no estate or inheritance tax. Present-Use Value program
          available for qualifying agricultural or forestry parcels – can dramatically reduce tax burden.
        </div>
      )}

      {/* Millage / notes */}
      <div className="text-xs text-gray-500">
        <p>County millage / tax rate: {tax.countyMillageRate} per $1,000 assessed value</p>
        {tax.notes && <p className="mt-1 italic">{tax.notes}</p>}
      </div>
    </div>
  );
}

function StatBox({
  label, value, emphasis, colorClass,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  colorClass?: string;
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-100 p-3 text-center shadow-sm">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`text-base font-bold ${colorClass ?? (emphasis ? 'text-brand-600' : 'text-gray-800')}`}>
        {value}
      </p>
    </div>
  );
}
