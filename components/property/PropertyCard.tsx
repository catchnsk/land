import Link from 'next/link';
import { MapPin, Ruler, Home, Clock, ArrowRight } from 'lucide-react';
import type { Property } from '@/types';
import { formatCurrency, propertyTypeLabel } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface Props {
  property: Property;
  score?: number;
  recommendation?: string;
  showLink?: boolean;
}

export default function PropertyCard({ property, score, recommendation, showLink = true }: Props) {
  const { address, type, askingPrice, acreage, sqft, bedrooms, bathrooms, daysOnMarket } = property;

  const scoreVariant = score === undefined ? 'neutral'
    : score >= 80 ? 'success'
    : score >= 65 ? 'info'
    : score >= 50 ? 'warning'
    : 'danger';

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-card hover:shadow-card-hover transition-shadow overflow-hidden">
      {/* Image */}
      <div className="relative h-40 bg-gray-100 overflow-hidden">
        {property.images[0] ? (
          <img
            src={property.images[0]}
            alt={address.street}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-brand-50">
            <Home className="w-10 h-10 text-brand-200" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1">
          <span className="px-1.5 py-0.5 bg-brand-600 text-white text-xs rounded font-medium">
            {propertyTypeLabel(type)}
          </span>
        </div>
        {score !== undefined && (
          <div className="absolute top-2 right-2">
            <Badge variant={scoreVariant} size="sm" dot>Score: {score}</Badge>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <p className="font-semibold text-gray-900 text-sm truncate">{address.street}</p>
        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3" />
          {address.city}, {address.state} {address.zip}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-lg font-bold text-brand-600">{formatCurrency(askingPrice)}</p>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {daysOnMarket}d
          </p>
        </div>

        <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-500">
          {acreage && (
            <span className="flex items-center gap-1">
              <Ruler className="w-3 h-3" /> {acreage} ac
            </span>
          )}
          {sqft && (
            <span className="flex items-center gap-1">
              <Home className="w-3 h-3" /> {sqft.toLocaleString()} sqft
            </span>
          )}
          {bedrooms && <span>{bedrooms}bd/{bathrooms}ba</span>}
        </div>

        {recommendation && (
          <div className="mt-3">
            <Badge
              variant={
                recommendation === 'Strong Buy' ? 'success'
                : recommendation === 'Buy with Caution' ? 'info'
                : recommendation.includes('Below') ? 'warning'
                : recommendation === 'Avoid' ? 'danger'
                : 'neutral'
              }
              size="sm"
              dot
            >
              {recommendation}
            </Badge>
          </div>
        )}

        {showLink && (
          <Link
            href={`/report/${property.id}`}
            className="mt-3 flex items-center justify-center gap-1 w-full py-2 border border-brand-200 text-brand-600 text-xs font-semibold rounded-lg hover:bg-brand-50 transition-colors"
          >
            View Full Analysis <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
}
