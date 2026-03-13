/**
 * County Tax / Property Appraiser Service – Placeholder
 *
 * Production implementation would integrate with:
 *   - Florida: Individual county property appraiser websites
 *     (e.g., Marion County: mcpafl.org, Sarasota: sc-pa.com)
 *   - North Carolina: County tax assessor offices
 *     (e.g., Wake County: wake.gov/departments/revenue)
 *   - Or a commercial property data aggregator (ATTOM, CoreLogic, etc.)
 *
 * DATA STATUS: estimated / mock
 */

import type { TaxRecord } from '@/types';

export interface CountyTaxLookup {
  parcelId: string;
  ownerName: string;
  legalDescription: string;
  assessedValue: number;
  marketValue: number;
  annualTax: number;
  taxYear: number;
  exemptions: string[];
}

/**
 * Stub: Lookup tax record by parcel ID.
 */
export async function lookupTaxRecord(
  parcelId: string,
  county: string,
  state: 'FL' | 'NC',
): Promise<CountyTaxLookup | null> {
  console.warn('[CountyTaxService] Live API not configured. Returning null for parcel:', parcelId);
  return null;
}

/** FL millage rates by county (approximate 2024 combined rates per $1,000) */
export const FL_MILLAGE_RATES: Record<string, number> = {
  'Marion':      15.0,
  'Sarasota':    13.2,
  'Collier':     8.8,
  'Lee':         12.4,
  'Hillsborough':18.4,
  'Orange':      17.6,
  'Pinellas':    17.1,
  'Duval':       19.2,
  'Brevard':     14.8,
  'Manatee':     13.7,
};

/** NC county tax rates (per $100 assessed, approximate 2024) */
export const NC_TAX_RATES: Record<string, number> = {
  'Wake':        0.60,
  'Mecklenburg': 0.5536,
  'Durham':      0.7076,
  'Henderson':   0.39,
  'Buncombe':    0.4988,
  'Forsyth':     0.7174,
  'Guilford':    0.7550,
  'Union':       0.5575,
};

export const COUNTY_TAX_SERVICE_STATUS = {
  connected: false,
  dataType: 'estimated' as const,
  message: 'County tax API adapter not yet configured. Tax data shown is mock/estimated.',
};
