/**
 * Zillow Service Adapter – Placeholder
 *
 * This is a structural placeholder for live Zillow data integration.
 * Production implementation would use:
 *   - Zillow Bridge API (official partner program)
 *   - Or a compliant third-party MLS data provider
 *
 * NOTE: Direct scraping of Zillow.com is prohibited by their Terms of Service.
 * All data returned here is simulated for demonstration purposes.
 *
 * DATA STATUS: estimated / mock
 */

import type { Property, ComparableProperty } from '@/types';

export interface ZillowListingData {
  zpid: string;
  address: string;
  price: number;
  zestimate?: number;
  rentZestimate?: number;
  daysOnMarket: number;
  priceHistory: { date: string; price: number; event: string }[];
  bedrooms?: number;
  bathrooms?: number;
  sqft?: number;
  lotSqft?: number;
  yearBuilt?: number;
  zoning?: string;
  taxAnnualAmount?: number;
  hoaFee?: number;
  description?: string;
  photos: string[];
}

/**
 * Stub: In a real implementation this would call the Zillow Bridge API.
 * Returns null until live credentials are configured.
 */
export async function fetchZillowListing(url: string): Promise<ZillowListingData | null> {
  console.warn('[ZillowService] Live API not configured. Returning null for URL:', url);
  return null;
}

/**
 * Stub: Fetch comparable sales from Zillow.
 */
export async function fetchZillowComps(address: string): Promise<ComparableProperty[]> {
  console.warn('[ZillowService] Live comps not available. Returning mock array.');
  return [];
}

export const ZILLOW_SERVICE_STATUS = {
  connected: false,
  dataType: 'estimated' as const,
  message: 'Zillow API adapter not yet configured. Add ZILLOW_API_KEY to .env.local to enable.',
};
