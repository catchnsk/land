/**
 * Dynamic Analysis Builder
 *
 * Constructs a full PropertyAnalysis from user-supplied input
 * (typically parsed from a listing URL + form fields).
 *
 * When live API data is unavailable, we apply conservative county-based
 * estimates for flood zone, tax records, and comparable sales.
 * Every estimated field is clearly flagged in dataSourceNotes.
 */

import type {
  Property,
  TaxRecord,
  FloodRecord,
  ComparableProperty,
  PropertyAnalysis,
  DataSourceNote,
  StateCode,
  PropertyType,
  ListingSource,
} from '@/types';
import { computeRiskScore } from './scoringEngine';
import { buildRecommendation } from './recommendationEngine';

// ── FL County defaults ────────────────────────────────────────────────────────

interface CountyDefaults {
  millageRate: number;          // per $1,000 assessed
  assessmentRatio: number;      // assessed / market value ratio
  femaZone: string;             // conservative default
  floodRisk: FloodRecord['floodRisk'];
  sfha: boolean;
  hurricaneExposure: FloodRecord['hurricaneExposure'];
  wildfireRisk: FloodRecord['wildfireRisk'];
  schoolRating: number;
  growthTier: 'high' | 'medium' | 'low';
}

const FL_COUNTY_DEFAULTS: Record<string, CountyDefaults> = {
  'Suwannee':    { millageRate: 14.5,  assessmentRatio: 0.72, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'medium', schoolRating: 5, growthTier: 'low' },
  'Marion':      { millageRate: 15.0,  assessmentRatio: 0.73, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'medium', schoolRating: 6, growthTier: 'medium' },
  'Sarasota':    { millageRate: 13.2,  assessmentRatio: 0.82, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 8, growthTier: 'high' },
  'Lee':         { millageRate: 12.4,  assessmentRatio: 0.80, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Collier':     { millageRate: 8.8,   assessmentRatio: 0.85, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 8, growthTier: 'high' },
  'Orange':      { millageRate: 17.6,  assessmentRatio: 0.78, femaZone: 'X',  floodRisk: 'moderate', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 7, growthTier: 'high' },
  'Hillsborough':{ millageRate: 18.4,  assessmentRatio: 0.79, femaZone: 'X',  floodRisk: 'moderate', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 7, growthTier: 'high' },
  'Pinellas':    { millageRate: 17.1,  assessmentRatio: 0.80, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Duval':       { millageRate: 19.2,  assessmentRatio: 0.75, femaZone: 'X',  floodRisk: 'moderate', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 6, growthTier: 'high' },
  'Alachua':     { millageRate: 19.0,  assessmentRatio: 0.74, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'medium', schoolRating: 7, growthTier: 'medium' },
  'Brevard':     { millageRate: 14.8,  assessmentRatio: 0.76, femaZone: 'X',  floodRisk: 'moderate', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Manatee':     { millageRate: 13.7,  assessmentRatio: 0.80, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 7, growthTier: 'high' },
  'Volusia':     { millageRate: 16.2,  assessmentRatio: 0.76, femaZone: 'X',  floodRisk: 'moderate', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 6, growthTier: 'medium' },
  'Polk':        { millageRate: 17.8,  assessmentRatio: 0.74, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'medium', schoolRating: 6, growthTier: 'medium' },
  'Osceola':     { millageRate: 18.5,  assessmentRatio: 0.76, femaZone: 'X',  floodRisk: 'moderate', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 6, growthTier: 'high' },
  'Flagler':     { millageRate: 15.4,  assessmentRatio: 0.75, femaZone: 'X',  floodRisk: 'moderate', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'medium', schoolRating: 7, growthTier: 'medium' },
  'St. Johns':   { millageRate: 11.0,  assessmentRatio: 0.82, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 9, growthTier: 'high' },
  'Charlotte':   { millageRate: 13.9,  assessmentRatio: 0.77, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 6, growthTier: 'medium' },
  'Clay':        { millageRate: 14.8,  assessmentRatio: 0.77, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'low',    schoolRating: 8, growthTier: 'high' },
  'Lake':        { millageRate: 16.5,  assessmentRatio: 0.75, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'medium', schoolRating: 7, growthTier: 'medium' },
  'Citrus':      { millageRate: 15.8,  assessmentRatio: 0.73, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'medium', schoolRating: 5, growthTier: 'low' },
};

const NC_COUNTY_DEFAULTS: Record<string, CountyDefaults> = {
  'Wake':        { millageRate: 10.0,  assessmentRatio: 0.93, femaZone: 'X',  floodRisk: 'minimal',  sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 9, growthTier: 'high' },
  'Mecklenburg': { millageRate: 8.23,  assessmentRatio: 0.91, femaZone: 'X',  floodRisk: 'minimal',  sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 8, growthTier: 'high' },
  'Durham':      { millageRate: 11.68, assessmentRatio: 0.88, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 7, growthTier: 'high' },
  'Henderson':   { millageRate: 8.5,   assessmentRatio: 0.73, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Buncombe':    { millageRate: 9.88,  assessmentRatio: 0.80, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Forsyth':     { millageRate: 11.74, assessmentRatio: 0.85, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Guilford':    { millageRate: 12.59, assessmentRatio: 0.83, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Union':       { millageRate: 8.59,  assessmentRatio: 0.86, femaZone: 'X',  floodRisk: 'minimal',  sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 8, growthTier: 'high' },
  'Brunswick':   { millageRate: 9.92,  assessmentRatio: 0.77, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'New Hanover': { millageRate: 9.82,  assessmentRatio: 0.79, femaZone: 'AE', floodRisk: 'high',     sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Cabarrus':    { millageRate: 8.50,  assessmentRatio: 0.85, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 8, growthTier: 'high' },
  'Iredell':     { millageRate: 7.75,  assessmentRatio: 0.82, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
  'Johnston':    { millageRate: 9.56,  assessmentRatio: 0.80, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 7, growthTier: 'high' },
  'Cumberland':  { millageRate: 11.38, assessmentRatio: 0.78, femaZone: 'X',  floodRisk: 'low',      sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 5, growthTier: 'low' },
  'Dare':        { millageRate: 8.80,  assessmentRatio: 0.78, femaZone: 'VE', floodRisk: 'very_high',sfha: true,  hurricaneExposure: 'high',   wildfireRisk: 'low',    schoolRating: 7, growthTier: 'medium' },
};

// Default if county is unknown
const UNKNOWN_FL_DEFAULT: CountyDefaults = { millageRate: 15.0, assessmentRatio: 0.75, femaZone: 'X', floodRisk: 'low', sfha: false, hurricaneExposure: 'medium', wildfireRisk: 'medium', schoolRating: 6, growthTier: 'medium' };
const UNKNOWN_NC_DEFAULT: CountyDefaults = { millageRate: 10.0, assessmentRatio: 0.80, femaZone: 'X', floodRisk: 'low', sfha: false, hurricaneExposure: 'low',    wildfireRisk: 'low',    schoolRating: 6, growthTier: 'medium' };

function getCountyDefaults(county: string, state: StateCode): CountyDefaults {
  const map = state === 'FL' ? FL_COUNTY_DEFAULTS : NC_COUNTY_DEFAULTS;
  const fallback = state === 'FL' ? UNKNOWN_FL_DEFAULT : UNKNOWN_NC_DEFAULT;
  // fuzzy match: try exact, then partial
  return map[county]
    ?? Object.entries(map).find(([k]) => k.toLowerCase().includes(county.toLowerCase()))?.[1]
    ?? fallback;
}

// ── ZIP → county lookup (partial, common FL/NC ZIPs) ─────────────────────────

const ZIP_COUNTY_MAP: Record<string, { county: string; state: StateCode }> = {
  // FL
  '32060': { county: 'Suwannee',    state: 'FL' },
  '32064': { county: 'Suwannee',    state: 'FL' },
  '34470': { county: 'Marion',      state: 'FL' },
  '34480': { county: 'Marion',      state: 'FL' },
  '34481': { county: 'Marion',      state: 'FL' },
  '34482': { county: 'Marion',      state: 'FL' },
  '34292': { county: 'Sarasota',    state: 'FL' },
  '34293': { county: 'Sarasota',    state: 'FL' },
  '34286': { county: 'Sarasota',    state: 'FL' },
  '33901': { county: 'Lee',         state: 'FL' },
  '33907': { county: 'Lee',         state: 'FL' },
  '34134': { county: 'Lee',         state: 'FL' },
  '34102': { county: 'Collier',     state: 'FL' },
  '34103': { county: 'Collier',     state: 'FL' },
  '32801': { county: 'Orange',      state: 'FL' },
  '33601': { county: 'Hillsborough',state: 'FL' },
  '33701': { county: 'Pinellas',    state: 'FL' },
  '32201': { county: 'Duval',       state: 'FL' },
  '32601': { county: 'Alachua',     state: 'FL' },
  '32901': { county: 'Brevard',     state: 'FL' },
  '34201': { county: 'Manatee',     state: 'FL' },
  '32114': { county: 'Volusia',     state: 'FL' },
  '33801': { county: 'Polk',        state: 'FL' },
  '34741': { county: 'Osceola',     state: 'FL' },
  '32136': { county: 'Flagler',     state: 'FL' },
  '32084': { county: 'St. Johns',   state: 'FL' },
  '33980': { county: 'Charlotte',   state: 'FL' },
  '32043': { county: 'Clay',        state: 'FL' },
  '34711': { county: 'Lake',        state: 'FL' },
  '34428': { county: 'Citrus',      state: 'FL' },
  // NC
  '27513': { county: 'Wake',        state: 'NC' },
  '27601': { county: 'Wake',        state: 'NC' },
  '27701': { county: 'Durham',      state: 'NC' },
  '28201': { county: 'Mecklenburg', state: 'NC' },
  '28792': { county: 'Henderson',   state: 'NC' },
  '28801': { county: 'Buncombe',    state: 'NC' },
  '27101': { county: 'Forsyth',     state: 'NC' },
  '27401': { county: 'Guilford',    state: 'NC' },
  '28110': { county: 'Union',       state: 'NC' },
  '28403': { county: 'New Hanover', state: 'NC' },
  '28401': { county: 'New Hanover', state: 'NC' },
  '28462': { county: 'Brunswick',   state: 'NC' },
  '28025': { county: 'Cabarrus',    state: 'NC' },
  '28677': { county: 'Iredell',     state: 'NC' },
  '27501': { county: 'Johnston',    state: 'NC' },
  '28301': { county: 'Cumberland',  state: 'NC' },
  '27948': { county: 'Dare',        state: 'NC' },
};

function resolveCounty(county: string | undefined, zip: string | undefined, state: StateCode): string {
  if (county && county.trim()) return county.trim();
  if (zip && ZIP_COUNTY_MAP[zip]) return ZIP_COUNTY_MAP[zip].county;
  return state === 'FL' ? 'Unknown FL County' : 'Unknown NC County';
}

// ── Synthetic comps generator ─────────────────────────────────────────────────

function buildSyntheticComps(
  property: Property,
  defaults: CountyDefaults,
): ComparableProperty[] {
  const isLand = property.type === 'vacant_land' || property.type === 'agricultural';
  const price  = property.askingPrice;

  if (isLand && property.acreage) {
    const ppa  = price / property.acreage;
    const acr  = property.acreage;
    return [
      { id: 'sc1', address: `Comp 1 – ${property.address.county} County`, city: property.address.city, state: property.address.state, price: Math.round(ppa * acr * 0.92 / 1000) * 1000, acreage: acr * 0.95, pricePerAcre: Math.round(ppa * 0.92), daysOnMarket: 45,  status: 'sold', soldDate: '2024-03-15', distanceMiles: 1.2, source: 'county' },
      { id: 'sc2', address: `Comp 2 – ${property.address.county} County`, city: property.address.city, state: property.address.state, price: Math.round(ppa * acr * 1.05 / 1000) * 1000, acreage: acr * 1.05, pricePerAcre: Math.round(ppa * 1.00), daysOnMarket: 88,  status: 'active',  distanceMiles: 2.4, source: 'county' },
      { id: 'sc3', address: `Comp 3 – ${property.address.county} County`, city: property.address.city, state: property.address.state, price: Math.round(ppa * acr * 0.88 / 1000) * 1000, acreage: acr * 0.90, pricePerAcre: Math.round(ppa * 0.88), daysOnMarket: 22,  status: 'sold', soldDate: '2024-01-10', distanceMiles: 3.1, source: 'county' },
    ];
  }

  if (property.sqft) {
    const ppsf = price / property.sqft;
    const sf   = property.sqft;
    return [
      { id: 'sc1', address: `Comp 1 – ${property.address.county} County`, city: property.address.city, state: property.address.state, price: Math.round(ppsf * sf * 0.96 / 1000) * 1000, sqft: Math.round(sf * 0.97), bedrooms: property.bedrooms, bathrooms: property.bathrooms, pricePerSqft: Math.round(ppsf * 0.96), daysOnMarket: 12, status: 'sold', soldDate: '2024-04-20', distanceMiles: 0.5, source: 'county' },
      { id: 'sc2', address: `Comp 2 – ${property.address.county} County`, city: property.address.city, state: property.address.state, price: Math.round(ppsf * sf * 1.03 / 1000) * 1000, sqft: Math.round(sf * 1.04), bedrooms: property.bedrooms, bathrooms: property.bathrooms, pricePerSqft: Math.round(ppsf * 1.03), daysOnMarket: 25, status: 'active',  distanceMiles: 0.8, source: 'county' },
      { id: 'sc3', address: `Comp 3 – ${property.address.county} County`, city: property.address.city, state: property.address.state, price: Math.round(ppsf * sf * 0.93 / 1000) * 1000, sqft: Math.round(sf * 0.95), bedrooms: (property.bedrooms ?? 3) - 1, bathrooms: property.bathrooms, pricePerSqft: Math.round(ppsf * 0.93), daysOnMarket: 8,  status: 'sold', soldDate: '2024-02-28', distanceMiles: 1.1, source: 'county' },
    ];
  }

  return [];
}

// ── Main builder ──────────────────────────────────────────────────────────────

export interface UserPropertyInput {
  // Address
  street:      string;
  city:        string;
  county:      string;
  state:       StateCode;
  zip:         string;
  // Property details
  askingPrice: number;
  propertyType: PropertyType;
  acreage?:    number;
  sqft?:       number;
  bedrooms?:   number;
  bathrooms?:  number;
  yearBuilt?:  number;
  zoning?:     string;
  hoa:         boolean;
  hoaFee?:     number;
  cddfee?:     number;
  daysOnMarket?: number;
  description?: string;
  parcelId?:   string;
  // Utilities (optional – default false if unknown)
  hasElectric?: boolean;
  hasWater?:    boolean;
  hasSewer?:    boolean;
  hasWell?:     boolean;
  hasSeptic?:   boolean;
  hasInternet?: boolean;
  hasRoadFrontage?: boolean;
  roadType?:    string;
  // Source
  source:      ListingSource;
  listingUrl?: string;
  sourceId?:   string;  // zpid, MLS ID, etc.
}

export function buildDynamicAnalysis(input: UserPropertyInput): PropertyAnalysis {
  const resolvedCounty = resolveCounty(input.county, input.zip, input.state);
  const defaults = getCountyDefaults(resolvedCounty, input.state);

  // ── Build Property ────────────────────────────────────────────────────────
  const property: Property = {
    id: `custom-${Date.now()}`,
    address: {
      street: input.street,
      city:   input.city,
      county: resolvedCounty,
      state:  input.state,
      zip:    input.zip,
    },
    type:        input.propertyType,
    askingPrice: input.askingPrice,
    acreage:     input.acreage,
    sqft:        input.sqft,
    bedrooms:    input.bedrooms,
    bathrooms:   input.bathrooms,
    yearBuilt:   input.yearBuilt,
    zoning:      input.zoning ?? (input.state === 'FL' ? 'A-1 / RSF (verify with county)' : 'RA / R-20 (verify with county)'),
    zoningDescription: 'Zoning not verified — confirm with county planning office',
    hoa:    input.hoa,
    hoaFee: input.hoaFee,
    cddfee: input.cddfee,
    utilities: {
      electric: input.hasElectric ?? false,
      water:    input.hasWater    ?? false,
      sewer:    input.hasSewer    ?? false,
      gas:      false,
      well:     input.hasWell     ?? false,
      septic:   input.hasSeptic   ?? false,
      internet: input.hasInternet ?? false,
    },
    source:       input.source,
    listingUrl:   input.listingUrl,
    daysOnMarket: input.daysOnMarket ?? 0,
    priceHistory: [
      { date: new Date().toISOString().split('T')[0], price: input.askingPrice, event: 'listed' },
    ],
    images: [],
    description: input.description
      ?? `${input.propertyType === 'vacant_land' ? `${input.acreage ?? '?'}-acre parcel` : `${input.sqft?.toLocaleString() ?? '?'} sqft home`} in ${input.city}, ${resolvedCounty} County, ${input.state}. Details entered manually — verify all information with county records.`,
    parcelId: input.parcelId ?? input.sourceId,
    coordinates: { lat: 0, lng: 0 },  // Would be geocoded in production
    roadFrontage: input.hasRoadFrontage ?? true,
    roadType: input.roadType,
    schoolRating: defaults.schoolRating,
    walkScore: 20,
    features: [],
    nearbyAmenities: [],
  };

  // ── Build TaxRecord (estimated from county millage) ───────────────────────
  const assessedValue  = Math.round(input.askingPrice * defaults.assessmentRatio / 1000) * 1000;
  const annualTax      = Math.round(assessedValue * defaults.millageRate / 1000);
  const effectiveRate  = parseFloat(((annualTax / input.askingPrice) * 100).toFixed(2));

  const taxRecord: TaxRecord = {
    propertyId:       property.id,
    assessedValue,
    marketValue:      input.askingPrice,
    annualTax,
    taxYear:          2024,
    effectiveTaxRate: effectiveRate,
    exemptions:       input.state === 'FL'
      ? ['Homestead exemption ($50,000) available for primary residence']
      : ['Homestead exclusion may apply for owners 65+ or disabled'],
    taxHistory: [
      { year: 2022, assessedValue: Math.round(assessedValue * 0.88), annualTax: Math.round(annualTax * 0.88) },
      { year: 2023, assessedValue: Math.round(assessedValue * 0.94), annualTax: Math.round(annualTax * 0.94) },
      { year: 2024, assessedValue, annualTax },
    ],
    countyMillageRate: defaults.millageRate,
    notes: `Estimated from ${resolvedCounty} County millage rate (${defaults.millageRate}/1,000). Verify actual tax with county property appraiser.`,
  };

  // ── Build FloodRecord (county defaults) ───────────────────────────────────
  const estimatedInsurance = defaults.sfha
    ? Math.round(input.askingPrice * 0.010)
    : 0;

  const floodRecord: FloodRecord = {
    propertyId:          property.id,
    femaZone:            defaults.femaZone,
    floodRisk:           defaults.floodRisk,
    specialFloodHazardArea: defaults.sfha,
    insuranceRequired:   defaults.sfha,
    estimatedAnnualInsurance: estimatedInsurance,
    wetlandsOnsite:      false,
    hurricaneExposure:   defaults.hurricaneExposure,
    wildfireRisk:        defaults.wildfireRisk,
    droughtRisk:         'low',
    tornadoRisk:         input.state === 'NC' ? 'medium' : 'low',
    notes: `County-level flood default for ${resolvedCounty}. This is an estimate only — look up the exact parcel on FEMA's Flood Map Service Center (msc.fema.gov) using the property address.`,
  };

  // ── Build Comps ───────────────────────────────────────────────────────────
  const comparables = buildSyntheticComps(property, defaults);

  // ── Score + Recommend ─────────────────────────────────────────────────────
  const riskScore     = computeRiskScore(property, taxRecord, floodRecord, comparables);
  const recommendation = buildRecommendation(property, taxRecord, floodRecord, riskScore, comparables);

  // ── Data Source Notes ─────────────────────────────────────────────────────
  const sourceNameMap: Record<string, string> = {
    zillow: 'Zillow', land_com: 'Land.com', realtor: 'Realtor.com',
    redfin: 'Redfin', homes_com: 'Homes.com', loopnet: 'LoopNet',
    county: 'County Records', manual: 'Manual Entry', agent: 'Agent Listing',
  };
  const sourceName = sourceNameMap[input.source] ?? input.source;

  const dataSourceNotes: DataSourceNote[] = [
    {
      source: sourceName,
      dataType: 'user_provided',
      description: `Address and listing details extracted from ${sourceName} URL / manual entry`,
      lastUpdated: new Date().toISOString(),
    },
    {
      source: 'FEMA Flood Map (Estimated)',
      dataType: 'estimated',
      description: `Flood zone defaulted to county average for ${resolvedCounty}. Verify at msc.fema.gov`,
    },
    {
      source: `${resolvedCounty} County Tax Estimate`,
      dataType: 'estimated',
      description: `Annual tax estimated using county millage rate ${defaults.millageRate}/1,000. Verify with county property appraiser.`,
    },
    {
      source: 'Synthetic Comparable Sales',
      dataType: 'estimated',
      description: 'Comps generated from asking price ±. Connect MLS/ATTOM API for real comps.',
    },
    {
      source: 'Risk Engine',
      dataType: 'estimated',
      description: 'All risk scores are model-generated estimates for educational purposes.',
    },
  ];

  return { property, taxRecord, floodRecord, riskScore, comparables, recommendation, dataSourceNotes };
}
