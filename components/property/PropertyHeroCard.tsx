import Image from 'next/image';
import Link from 'next/link';
import {
  MapPin, Ruler, Home, Calendar, Clock, ExternalLink, Tag
} from 'lucide-react';
import type { Property } from '@/types';
import { formatCurrency, propertyTypeLabel } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface Props {
  property: Property;
  score?: number;
}

export default function PropertyHeroCard({ property, score }: Props) {
  const mainImage = property.images[0];
  const { address, type, askingPrice, acreage, sqft, bedrooms, bathrooms, yearBuilt, daysOnMarket } = property;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-card overflow-hidden">
      {/* Image */}
      <div className="relative h-56 sm:h-72 bg-gray-100">
        {mainImage ? (
          <img
            src={mainImage}
            alt={address.street}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-brand-50">
            <Home className="w-16 h-16 text-brand-200" />
          </div>
        )}
        {/* Overlay badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2 py-1 bg-brand-600 text-white text-xs font-semibold rounded-md">
            {propertyTypeLabel(type)}
          </span>
          <span className="px-2 py-1 bg-white/90 text-brand-700 text-xs font-semibold rounded-md border border-brand-100">
            {address.state}
          </span>
        </div>
        {score !== undefined && (
          <div className="absolute top-3 right-3 flex items-center justify-center w-12 h-12 rounded-full bg-white shadow-md border-2 border-gray-100">
            <span className={`text-base font-bold ${score >= 65 ? 'text-green-600' : score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
              {score}
            </span>
          </div>
        )}
        {/* DOM badge */}
        <div className="absolute bottom-3 right-3">
          <span className="flex items-center gap-1 px-2 py-1 bg-black/60 text-white text-xs rounded-md">
            <Clock className="w-3 h-3" /> {daysOnMarket}d on market
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-gray-900 truncate">{address.street}</h2>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              {address.city}, {address.county} County, {address.state} {address.zip}
            </p>
          </div>
          <div className="flex-shrink-0 text-right">
            <p className="text-2xl font-bold text-brand-600">{formatCurrency(askingPrice)}</p>
            {acreage && (
              <p className="text-xs text-gray-400 mt-0.5">
                {formatCurrency(Math.round(askingPrice / acreage))}/acre
              </p>
            )}
            {sqft && (
              <p className="text-xs text-gray-400 mt-0.5">
                ${Math.round(askingPrice / sqft)}/sqft
              </p>
            )}
          </div>
        </div>

        {/* Key stats */}
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600 border-t border-gray-50 pt-4">
          {acreage && (
            <div className="flex items-center gap-1.5">
              <Ruler className="w-4 h-4 text-gray-400" />
              <span>{acreage} acres</span>
            </div>
          )}
          {sqft && (
            <div className="flex items-center gap-1.5">
              <Home className="w-4 h-4 text-gray-400" />
              <span>{sqft.toLocaleString()} sqft</span>
            </div>
          )}
          {bedrooms && (
            <div className="flex items-center gap-1.5">
              <span className="text-gray-400">🛏</span>
              <span>{bedrooms} bd / {property.bathrooms} ba</span>
            </div>
          )}
          {yearBuilt && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>Built {yearBuilt}</span>
            </div>
          )}
          {property.hoa && (
            <Badge variant="warning" size="sm">HOA ${property.hoaFee}/mo</Badge>
          )}
          {property.cddfee && (
            <Badge variant="warning" size="sm">CDD ${ property.cddfee}/yr</Badge>
          )}
          {!property.hoa && (
            <Badge variant="success" size="sm">No HOA</Badge>
          )}
        </div>

        {/* Zoning */}
        <div className="mt-3 flex items-center gap-2">
          <Tag className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">
            <strong>Zoning:</strong> {property.zoning} — {property.zoningDescription}
          </span>
        </div>

        {/* Source & parcel */}
        {property.parcelId && (
          <p className="mt-1 text-xs text-gray-400">Parcel ID: {property.parcelId}</p>
        )}
        {property.listingUrl && property.listingUrl !== '#' && (
          <a
            href={property.listingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs text-brand-500 hover:text-brand-700"
          >
            <ExternalLink className="w-3 h-3" /> View original listing
          </a>
        )}
      </div>
    </div>
  );
}
