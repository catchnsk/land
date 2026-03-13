import { ArrowUpRight, ArrowDownRight, Minus, MapPin } from 'lucide-react';
import type { ComparableProperty, Property } from '@/types';
import { formatCurrency } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface Props {
  comps: ComparableProperty[];
  subject: Property;
}

export default function CompsSection({ comps, subject }: Props) {
  const isLand = subject.type === 'vacant_land' || subject.type === 'agricultural';

  // Averages
  const soldComps = comps.filter(c => c.status === 'sold');
  const avgPrice = soldComps.length
    ? soldComps.reduce((s, c) => s + c.price, 0) / soldComps.length
    : null;
  const avgPpa = isLand
    ? soldComps.filter(c => c.pricePerAcre).reduce((s, c, _, a) => s + c.pricePerAcre! / a.length, 0) || null
    : null;
  const avgPpsf = !isLand
    ? soldComps.filter(c => c.pricePerSqft).reduce((s, c, _, a) => s + c.pricePerSqft! / a.length, 0) || null
    : null;

  const subjectPpa = isLand && subject.acreage
    ? subject.askingPrice / subject.acreage : null;
  const subjectPpsf = !isLand && subject.sqft
    ? subject.askingPrice / subject.sqft : null;

  const priceDiffPct = avgPrice
    ? Math.round(((subject.askingPrice - avgPrice) / avgPrice) * 100)
    : null;

  return (
    <div className="space-y-4">
      {/* Summary vs comps */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {avgPrice && (
          <div className="bg-gray-50 rounded-xl border p-3 text-center">
            <p className="text-xs text-gray-400">Avg Sold Price</p>
            <p className="text-base font-bold text-gray-800 mt-1">{formatCurrency(avgPrice)}</p>
            <p className="text-xs mt-1">
              <PriceDeltaBadge pct={priceDiffPct} />
            </p>
          </div>
        )}
        {isLand && avgPpa && (
          <div className="bg-gray-50 rounded-xl border p-3 text-center">
            <p className="text-xs text-gray-400">Avg Price / Acre (sold)</p>
            <p className="text-base font-bold text-gray-800 mt-1">{formatCurrency(avgPpa)}</p>
            {subjectPpa && (
              <p className="text-xs text-gray-500 mt-1">
                Subject: {formatCurrency(subjectPpa)}/ac
              </p>
            )}
          </div>
        )}
        {!isLand && avgPpsf && (
          <div className="bg-gray-50 rounded-xl border p-3 text-center">
            <p className="text-xs text-gray-400">Avg $/sqft (sold)</p>
            <p className="text-base font-bold text-gray-800 mt-1">${avgPpsf.toFixed(0)}</p>
            {subjectPpsf && (
              <p className="text-xs text-gray-500 mt-1">
                Subject: ${subjectPpsf.toFixed(0)}/sqft
              </p>
            )}
          </div>
        )}
        <div className="bg-gray-50 rounded-xl border p-3 text-center">
          <p className="text-xs text-gray-400">Comp Count</p>
          <p className="text-base font-bold text-gray-800 mt-1">{comps.length}</p>
          <p className="text-xs text-gray-400 mt-1">{soldComps.length} sold</p>
        </div>
      </div>

      {/* Comps table */}
      <div className="overflow-x-auto rounded-xl border border-gray-100">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Address</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">Price</th>
              {isLand ? (
                <>
                  <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">Acres</th>
                  <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">$/Acre</th>
                </>
              ) : (
                <>
                  <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">SqFt</th>
                  <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">$/SqFt</th>
                </>
              )}
              <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">DOM</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">Dist</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {/* Subject property row */}
            <tr className="bg-brand-50">
              <td className="px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-brand-500 flex-shrink-0" />
                  <span className="font-semibold text-brand-700 text-xs truncate max-w-[140px]">
                    {subject.address.street} (Subject)
                  </span>
                </div>
              </td>
              <td className="px-3 py-2 text-right font-bold text-brand-600 text-xs">
                {formatCurrency(subject.askingPrice)}
              </td>
              {isLand ? (
                <>
                  <td className="px-3 py-2 text-right text-xs text-gray-700">{subject.acreage?.toFixed(1)}</td>
                  <td className="px-3 py-2 text-right text-xs text-gray-700">
                    {subjectPpa ? formatCurrency(subjectPpa) : '—'}
                  </td>
                </>
              ) : (
                <>
                  <td className="px-3 py-2 text-right text-xs text-gray-700">{subject.sqft?.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right text-xs text-gray-700">
                    {subjectPpsf ? `$${subjectPpsf.toFixed(0)}` : '—'}
                  </td>
                </>
              )}
              <td className="px-3 py-2 text-right text-xs text-gray-700">{subject.daysOnMarket}d</td>
              <td className="px-3 py-2 text-right text-xs text-gray-400">—</td>
              <td className="px-3 py-2 text-center">
                <Badge variant="info" size="sm">Active (asking)</Badge>
              </td>
            </tr>

            {comps.map(comp => (
              <tr key={comp.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-3 py-2">
                  <p className="text-xs font-medium text-gray-800 truncate max-w-[140px]">{comp.address}</p>
                  <p className="text-xs text-gray-400">{comp.city}, {comp.state}</p>
                </td>
                <td className="px-3 py-2 text-right text-xs font-semibold text-gray-800">
                  {formatCurrency(comp.price)}
                </td>
                {isLand ? (
                  <>
                    <td className="px-3 py-2 text-right text-xs text-gray-600">{comp.acreage?.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right text-xs text-gray-600">
                      {comp.pricePerAcre ? formatCurrency(comp.pricePerAcre) : '—'}
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2 text-right text-xs text-gray-600">{comp.sqft?.toLocaleString()}</td>
                    <td className="px-3 py-2 text-right text-xs text-gray-600">
                      {comp.pricePerSqft ? `$${comp.pricePerSqft.toFixed(0)}` : '—'}
                    </td>
                  </>
                )}
                <td className="px-3 py-2 text-right text-xs text-gray-500">{comp.daysOnMarket}d</td>
                <td className="px-3 py-2 text-right text-xs text-gray-400">{comp.distanceMiles}mi</td>
                <td className="px-3 py-2 text-center">
                  <StatusBadge status={comp.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400 italic">
        Comparable data is simulated for educational purposes. Live comps require MLS data integration.
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: 'active' | 'sold' | 'pending' }) {
  const styles = {
    active:  'bg-green-100 text-green-700 border-green-200',
    sold:    'bg-gray-100 text-gray-600 border-gray-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  };
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-xs font-medium ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function PriceDeltaBadge({ pct }: { pct: number | null }) {
  if (pct === null) return null;
  if (pct > 5) return (
    <span className="inline-flex items-center gap-0.5 text-red-600 font-medium">
      <ArrowUpRight className="w-3 h-3" /> {pct}% above comps
    </span>
  );
  if (pct < -5) return (
    <span className="inline-flex items-center gap-0.5 text-green-600 font-medium">
      <ArrowDownRight className="w-3 h-3" /> {Math.abs(pct)}% below comps
    </span>
  );
  return (
    <span className="inline-flex items-center gap-0.5 text-gray-500">
      <Minus className="w-3 h-3" /> Near market
    </span>
  );
}
