import {
  CheckCircle, XCircle, Zap, Droplets, Wifi, Flame,
  GraduationCap, ShieldCheck,
} from 'lucide-react';
import type { Property, FloodRecord } from '@/types';
import { riskLevelColor } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface Props {
  property: Property;
  flood: FloodRecord;
}

export default function OverviewSection({ property, flood }: Props) {
  const { utilities: u } = property;

  return (
    <div className="space-y-5">
      {/* Description */}
      <p className="text-sm text-gray-700 leading-relaxed">{property.description}</p>

      {/* Features */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Property Features</h4>
        <div className="flex flex-wrap gap-2">
          {property.features.map((f, i) => (
            <span key={i} className="px-2.5 py-1 bg-brand-50 text-brand-700 border border-brand-100 text-xs rounded-full font-medium">
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Utilities grid */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Utilities Status</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <UtilRow icon={<Zap className="w-3.5 h-3.5" />} label="Electric" available={u.electric} />
          <UtilRow icon={<Droplets className="w-3.5 h-3.5" />} label="Public Water" available={u.water} />
          <UtilRow icon={<Droplets className="w-3.5 h-3.5" />} label="Sewer" available={u.sewer} />
          <UtilRow icon={<Flame className="w-3.5 h-3.5" />} label="Natural Gas" available={u.gas} />
          <UtilRow icon={<Droplets className="w-3.5 h-3.5" />} label="Well Available" available={u.well} neutral={!u.water} />
          <UtilRow icon={<Droplets className="w-3.5 h-3.5" />} label="Septic Available" available={u.septic} neutral={!u.sewer} />
          <UtilRow icon={<Wifi className="w-3.5 h-3.5" />} label="Internet" available={u.internet} />
        </div>
      </div>

      {/* Access */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Access &amp; Zoning</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <InfoRow
            label="Road Frontage"
            value={property.roadFrontage ? 'Yes – deeded frontage' : 'No – easement access only'}
            ok={property.roadFrontage}
          />
          <InfoRow label="Road Type" value={property.roadType ?? 'Unknown'} />
          <InfoRow label="Zoning" value={`${property.zoning} — ${property.zoningDescription}`} />
          <InfoRow
            label="HOA"
            value={property.hoa
              ? `Yes – $${property.hoaFee}/mo${property.cddfee ? ` + $${property.cddfee}/yr CDD` : ''}`
              : 'No HOA'}
            ok={!property.hoa}
          />
        </div>
      </div>

      {/* School & walk */}
      <div className="grid grid-cols-2 gap-3">
        {property.schoolRating !== undefined && (
          <div className="rounded-lg border border-gray-100 p-3 bg-gray-50 flex items-center gap-3">
            <GraduationCap className="w-5 h-5 text-brand-400" />
            <div>
              <p className="text-xs text-gray-400">School Rating</p>
              <p className="font-bold text-gray-800">{property.schoolRating}/10</p>
            </div>
          </div>
        )}
        {property.walkScore !== undefined && (
          <div className="rounded-lg border border-gray-100 p-3 bg-gray-50 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-400" />
            <div>
              <p className="text-xs text-gray-400">Walk Score</p>
              <p className="font-bold text-gray-800">{property.walkScore}/100</p>
            </div>
          </div>
        )}
      </div>

      {/* Nearby amenities */}
      {property.nearbyAmenities.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Nearby Amenities</h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {property.nearbyAmenities.map((a, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                <span className="text-brand-400 mt-0.5">•</span> {a}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function UtilRow({ icon, label, available, neutral }: {
  icon: React.ReactNode; label: string; available: boolean; neutral?: boolean;
}) {
  return (
    <div className={`rounded-lg border p-2 flex items-center gap-2 text-xs ${
      available ? 'bg-green-50 border-green-100 text-green-800'
      : neutral ? 'bg-yellow-50 border-yellow-100 text-yellow-700'
      : 'bg-red-50 border-red-100 text-red-700'
    }`}>
      {available
        ? <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 text-green-500" />
        : <XCircle className="w-3.5 h-3.5 flex-shrink-0 text-red-400" />}
      <span className="font-medium">{label}</span>
    </div>
  );
}

function InfoRow({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="bg-gray-50 rounded-lg border border-gray-100 px-3 py-2">
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className={`text-sm font-medium ${ok === true ? 'text-green-700' : ok === false ? 'text-red-600' : 'text-gray-800'}`}>
        {value}
      </p>
    </div>
  );
}
