/**
 * Comparable Properties Service – Placeholder
 *
 * Production implementation would integrate with:
 *   - MLS data via a licensed data provider (RESO WebAPI)
 *   - Zillow Bridge API for Zestimate comps
 *   - Redfin / Realtor.com partner API
 *   - ATTOM or CoreLogic property records
 *
 * DATA STATUS: estimated / mock
 */

import type { ComparableProperty, Property } from '@/types';

export interface CompsSearchParams {
  lat: number;
  lng: number;
  radiusMiles: number;
  propertyType: string;
  minAcreage?: number;
  maxAcreage?: number;
  minSqft?: number;
  maxSqft?: number;
  maxDaysOld?: number; // sold within N days
}

/**
 * Stub: Fetch comparable sales from MLS/aggregator.
 * In production, would return recent sold and active comps nearby.
 */
export async function fetchComparables(
  params: CompsSearchParams,
  property: Property,
): Promise<ComparableProperty[]> {
  console.warn('[CompsService] Live API not configured. Returning empty comps array.');
  return [];
}

/**
 * Helper: Calculate price-per-acre from comps.
 */
export function avgPricePerAcre(comps: ComparableProperty[]): number | null {
  const valid = comps.filter(c => c.pricePerAcre !== undefined && c.pricePerAcre > 0);
  if (!valid.length) return null;
  return valid.reduce((s, c) => s + c.pricePerAcre!, 0) / valid.length;
}

/**
 * Helper: Calculate price-per-sqft from comps.
 */
export function avgPricePerSqft(comps: ComparableProperty[]): number | null {
  const valid = comps.filter(c => c.pricePerSqft !== undefined && c.pricePerSqft > 0);
  if (!valid.length) return null;
  return valid.reduce((s, c) => s + c.pricePerSqft!, 0) / valid.length;
}

export const COMPS_SERVICE_STATUS = {
  connected: false,
  dataType: 'estimated' as const,
  message: 'Comps API adapter not yet configured. Comparable listings shown are mock data.',
};
