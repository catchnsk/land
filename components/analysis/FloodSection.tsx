import { Droplets, Wind, Flame, CloudRain } from 'lucide-react';
import type { FloodRecord } from '@/types';
import { floodRiskColor, riskLevelColor } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { CardHeader } from '@/components/ui/Card';

const FEMA_ZONE_DESCRIPTIONS: Record<string, string> = {
  'X':    'Minimal flood hazard. Outside the 500-year floodplain.',
  'B':    'Area of moderate flood hazard.',
  'C':    'Area of minimal flood hazard.',
  'X500': 'Area of moderate flood hazard (500-year flood).',
  'A':    'High-risk flood area. Base flood elevations not determined.',
  'AE':   'High-risk flood area. Base flood elevations determined.',
  'AH':   'Flood depths of 1–3 feet in ponding areas.',
  'AO':   'River or stream flood with 1–3 ft average depth.',
  'V':    'Coastal high-hazard area. No base flood elevations determined.',
  'VE':   'Coastal high-hazard area. Base flood elevations determined.',
  'D':    'Undetermined but possible flood hazard.',
};

const RISK_LABELS: Record<string, string> = {
  minimal:  'Minimal',
  low:      'Low',
  moderate: 'Moderate',
  high:     'High',
  very_high:'Very High',
};

interface Props {
  flood: FloodRecord;
}

export default function FloodSection({ flood }: Props) {
  return (
    <div className="space-y-4">
      {/* FEMA Zone */}
      <div className={cn(
        'rounded-xl border p-4',
        floodRiskColor(flood.floodRisk),
      )}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5" />
            <span className="font-bold text-lg">FEMA Zone {flood.femaZone}</span>
          </div>
          <span className={cn('px-3 py-1 rounded-full border text-sm font-semibold', floodRiskColor(flood.floodRisk))}>
            {RISK_LABELS[flood.floodRisk]} Risk
          </span>
        </div>
        <p className="text-sm opacity-80">{FEMA_ZONE_DESCRIPTIONS[flood.femaZone] ?? 'See FEMA flood map for details.'}</p>
        {flood.specialFloodHazardArea && (
          <div className="mt-2 px-3 py-2 bg-red-100 border border-red-300 rounded-lg text-sm text-red-800 font-medium">
            Special Flood Hazard Area (SFHA) — Flood insurance REQUIRED for federally-backed mortgages
          </div>
        )}
        {flood.baseFloodElevation !== undefined && (
          <p className="mt-2 text-sm">
            Base Flood Elevation: <strong>{flood.baseFloodElevation} ft</strong> — Request elevation certificate from seller.
          </p>
        )}
        {flood.estimatedAnnualInsurance !== undefined && flood.estimatedAnnualInsurance > 0 && (
          <p className="mt-1 text-sm">
            Estimated annual flood insurance: <strong>${flood.estimatedAnnualInsurance.toLocaleString()}</strong>
          </p>
        )}
      </div>

      {/* Environmental risks grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <RiskTile
          icon={<Wind className="w-4 h-4" />}
          label="Hurricane"
          level={flood.hurricaneExposure}
        />
        <RiskTile
          icon={<Flame className="w-4 h-4" />}
          label="Wildfire"
          level={flood.wildfireRisk}
        />
        <RiskTile
          icon={<CloudRain className="w-4 h-4" />}
          label="Drought"
          level={flood.droughtRisk}
        />
        <RiskTile
          icon={<Wind className="w-4 h-4" />}
          label="Tornado"
          level={flood.tornadoRisk}
        />
      </div>

      {/* Wetlands */}
      <div className={cn(
        'rounded-lg border px-4 py-3 text-sm',
        flood.wetlandsOnsite
          ? 'bg-orange-50 border-orange-200 text-orange-800'
          : 'bg-green-50 border-green-200 text-green-800',
      )}>
        <strong>Wetlands:</strong>{' '}
        {flood.wetlandsOnsite
          ? `Wetlands present on site (~${flood.wetlandsPercent ?? '?'}% of parcel). May restrict developable area. Army Corps of Engineers 404 permit may be required.`
          : 'No significant wetlands identified on site. Recommend wetland delineation survey if near waterways.'}
      </div>

      {/* Nearest water body */}
      {flood.nearestWaterBody && (
        <p className="text-xs text-gray-500">
          Nearest water body: {flood.nearestWaterBody}{' '}
          {flood.distanceToWaterFt !== undefined && `(~${Math.round(flood.distanceToWaterFt / 5280 * 10) / 10} mi)`}
        </p>
      )}

      {/* Notes */}
      {flood.notes && (
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 text-xs text-gray-600 leading-relaxed">
          <strong>Analyst Notes:</strong> {flood.notes}
        </div>
      )}
    </div>
  );
}

function RiskTile({
  icon,
  label,
  level,
}: {
  icon: React.ReactNode;
  label: string;
  level: 'low' | 'medium' | 'high';
}) {
  return (
    <div className={cn('rounded-lg border p-3 text-center', riskLevelColor(level))}>
      <div className="flex justify-center mb-1">{icon}</div>
      <p className="text-xs font-medium">{label}</p>
      <p className="text-xs font-bold capitalize mt-0.5">{level}</p>
    </div>
  );
}
