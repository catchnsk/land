/**
 * FEMA Flood Zone Service Adapter – Placeholder
 *
 * Production implementation would integrate with:
 *   - FEMA Flood Map Service Center (MSC) API
 *   - National Flood Hazard Layer (NFHL) via FEMA REST API
 *   - First Street Foundation Flood Factor API (paid)
 *   - Risk Factor™ API
 *
 * DATA STATUS: estimated / mock
 */

import type { FloodRecord, FloodRiskLevel } from '@/types';

export interface FemaLookupResult {
  femaZone: string;
  communityName: string;
  panelNumber: string;
  effectiveDate: string;
  sfha: boolean;
  bfe?: number;
}

const ZONE_RISK_MAP: Record<string, FloodRiskLevel> = {
  'X':    'minimal',
  'B':    'low',
  'C':    'low',
  'X500': 'low',
  'A':    'high',
  'AE':   'high',
  'AH':   'moderate',
  'AO':   'moderate',
  'AR':   'high',
  'V':    'very_high',
  'VE':   'very_high',
  'D':    'moderate',
};

export function zoneToRiskLevel(zone: string): FloodRiskLevel {
  return ZONE_RISK_MAP[zone.toUpperCase()] ?? 'moderate';
}

/**
 * Stub: In production, would call FEMA NFHL REST endpoint.
 */
export async function lookupFloodZone(lat: number, lng: number): Promise<FemaLookupResult | null> {
  console.warn('[FloodZoneService] Live FEMA API not configured. Returning null for coordinates:', lat, lng);
  return null;
}

/**
 * Stub: Estimate flood insurance cost based on zone and replacement value.
 * Real implementation would use NFIP rating engine or private insurer API.
 */
export function estimateFloodInsurance(femaZone: string, replacementValue: number): number {
  if (femaZone.startsWith('V')) return Math.round(replacementValue * 0.018);
  if (femaZone.startsWith('A') && femaZone !== 'X') return Math.round(replacementValue * 0.010);
  return 0; // X zone – not required
}

export const FLOOD_SERVICE_STATUS = {
  connected: false,
  dataType: 'estimated' as const,
  message: 'FEMA API adapter not yet configured. Flood data shown is mock/estimated.',
};
