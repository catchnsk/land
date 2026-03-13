// ─────────────────────────────────────────────
//  Core Domain Types
// ─────────────────────────────────────────────

export type StateCode = 'FL' | 'NC';

export type PropertyType =
  | 'vacant_land'
  | 'residential'
  | 'commercial'
  | 'agricultural'
  | 'mixed_use';

export type ListingSource =
  | 'zillow'
  | 'land_com'
  | 'realtor'
  | 'redfin'
  | 'homes_com'
  | 'loopnet'
  | 'county'
  | 'manual'
  | 'agent';

export type FloodRiskLevel = 'minimal' | 'low' | 'moderate' | 'high' | 'very_high';
export type RiskLevel = 'low' | 'medium' | 'high';
export type RecommendationType =
  | 'Strong Buy'
  | 'Buy with Caution'
  | 'Only Buy Below Target Price'
  | 'Speculative Buy'
  | 'Avoid';

// ─────────────────────────────────────────────
//  Property
// ─────────────────────────────────────────────

export interface Address {
  street: string;
  city: string;
  county: string;
  state: StateCode;
  zip: string;
}

export interface Utilities {
  electric: boolean;
  water: boolean;
  sewer: boolean;
  gas: boolean;
  well: boolean;
  septic: boolean;
  internet: boolean;
}

export interface PriceHistoryEntry {
  date: string;      // ISO date string
  price: number;
  event: 'listed' | 'reduced' | 'relisted' | 'sold' | 'pending' | 'expired';
}

export interface Property {
  id: string;
  address: Address;
  type: PropertyType;
  askingPrice: number;
  acreage?: number;
  sqft?: number;
  bedrooms?: number;
  bathrooms?: number;
  yearBuilt?: number;
  zoning: string;
  zoningDescription: string;
  hoa: boolean;
  hoaFee?: number;          // monthly
  cddfee?: number;          // FL CDD fee (annual)
  utilities: Utilities;
  source: ListingSource;
  listingUrl?: string;
  daysOnMarket: number;
  priceHistory: PriceHistoryEntry[];
  images: string[];
  description: string;
  parcelId?: string;
  coordinates: { lat: number; lng: number };
  roadFrontage: boolean;
  roadType?: string;
  schoolRating?: number;    // 1–10 GreatSchools-style
  walkScore?: number;
  features: string[];
  nearbyAmenities: string[];
}

// ─────────────────────────────────────────────
//  Tax Record
// ─────────────────────────────────────────────

export interface TaxHistoryEntry {
  year: number;
  assessedValue: number;
  annualTax: number;
}

export interface TaxRecord {
  propertyId: string;
  assessedValue: number;
  marketValue: number;
  annualTax: number;
  taxYear: number;
  effectiveTaxRate: number;   // percentage
  exemptions: string[];
  taxHistory: TaxHistoryEntry[];
  countyMillageRate: number;
  notes: string;
}

// ─────────────────────────────────────────────
//  Flood & Environmental Record
// ─────────────────────────────────────────────

export interface FloodRecord {
  propertyId: string;
  femaZone: string;           // e.g. "AE", "X", "VE", "AH"
  floodRisk: FloodRiskLevel;
  specialFloodHazardArea: boolean;
  baseFloodElevation?: number;  // feet
  nearestWaterBody?: string;
  distanceToWaterFt?: number;
  insuranceRequired: boolean;
  estimatedAnnualInsurance?: number;
  wetlandsOnsite: boolean;
  wetlandsPercent?: number;
  hurricaneExposure: RiskLevel;
  wildfireRisk: RiskLevel;
  droughtRisk: RiskLevel;
  tornadoRisk: RiskLevel;
  notes: string;
}

// ─────────────────────────────────────────────
//  Risk Scoring
// ─────────────────────────────────────────────

export interface RiskFactor {
  category: string;
  level: RiskLevel;
  title: string;
  description: string;
  mitigable: boolean;
}

export interface ScoreBreakdown {
  priceVsComps: number;          // 0–100 (weight 20%)
  floodEnvironmental: number;    // 0–100 (weight 20%)
  taxesCarryingCost: number;     // 0–100 (weight 10%)
  growthPotential: number;       // 0–100 (weight 15%)
  buildabilityUtilities: number; // 0–100 (weight 15%)
  resaleRentalAppeal: number;    // 0–100 (weight 10%)
  locationDesirability: number;  // 0–100 (weight 10%)
}

export const SCORE_WEIGHTS: Record<keyof ScoreBreakdown, number> = {
  priceVsComps:           0.20,
  floodEnvironmental:     0.20,
  taxesCarryingCost:      0.10,
  growthPotential:        0.15,
  buildabilityUtilities:  0.15,
  resaleRentalAppeal:     0.10,
  locationDesirability:   0.10,
};

export interface RiskScore {
  propertyId: string;
  overallScore: number;        // 0–100 weighted
  breakdown: ScoreBreakdown;
  riskFactors: RiskFactor[];
  pros: string[];
  cons: string[];
  computedAt: string;
}

// ─────────────────────────────────────────────
//  Comparable Property
// ─────────────────────────────────────────────

export interface ComparableProperty {
  id: string;
  address: string;
  city: string;
  state: StateCode;
  price: number;
  acreage?: number;
  sqft?: number;
  bedrooms?: number;
  bathrooms?: number;
  daysOnMarket: number;
  pricePerAcre?: number;
  pricePerSqft?: number;
  soldDate?: string;
  status: 'active' | 'sold' | 'pending';
  distanceMiles: number;
  zoning?: string;
  source: ListingSource;
}

// ─────────────────────────────────────────────
//  Recommendation Result
// ─────────────────────────────────────────────

export type BestUseCase =
  | 'Build primary home'
  | 'Vacation / second home'
  | 'Long-term land banking'
  | 'Rental income property'
  | 'Fix and flip'
  | 'Agricultural / homestead'
  | 'Speculative hold'
  | 'Avoid';

export interface RecommendationResult {
  propertyId: string;
  rating: number;              // 0–100
  recommendation: RecommendationType;
  suggestedOfferLow: number;
  suggestedOfferHigh: number;
  fairMarketEstimate: number;
  negotiationNotes: string;
  bestUseCase: BestUseCase;
  biggestRisk: string;
  biggestStrength: string;
  reasonsForBuy: string[];
  reasonsForCaution: string[];
  hiddenRisks: string[];
  investmentOutlook: string;
  timeHorizon: string;
  computedAt: string;
}

// ─────────────────────────────────────────────
//  Aggregated Property Analysis
// ─────────────────────────────────────────────

export interface PropertyAnalysis {
  property: Property;
  taxRecord: TaxRecord;
  floodRecord: FloodRecord;
  riskScore: RiskScore;
  comparables: ComparableProperty[];
  recommendation: RecommendationResult;
  dataSourceNotes: DataSourceNote[];
}

export interface DataSourceNote {
  source: string;
  dataType: 'live' | 'user_provided' | 'estimated';
  description: string;
  lastUpdated?: string;
}

// ─────────────────────────────────────────────
//  Input Parsing
// ─────────────────────────────────────────────

export interface ParsedInput {
  type: 'url' | 'address' | 'parcel_id' | 'manual';
  sourceDetected?: ListingSource;
  rawUrl?: string;
  address?: Partial<Address>;
  parcelId?: string;
  manualData?: Partial<Property>;
}

// ─────────────────────────────────────────────
//  Comparison
// ─────────────────────────────────────────────

export interface ComparisonEntry {
  property: Property;
  analysis: PropertyAnalysis;
  rank?: {
    overallValue: number;
    lowestRisk: number;
    longTermAppreciation: number;
  };
}
