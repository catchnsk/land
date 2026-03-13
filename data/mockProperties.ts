import type {
  Property,
  TaxRecord,
  FloodRecord,
  ComparableProperty,
  PropertyAnalysis,
  DataSourceNote,
} from '@/types';
import { computeRiskScore } from '@/lib/engines/scoringEngine';
import { buildRecommendation } from '@/lib/engines/recommendationEngine';

// ─────────────────────────────────────────────
// Sample Property 1 – FL Vacant Land
// Marion County, Ocala Area
// ─────────────────────────────────────────────

export const flVacantLandProperty: Property = {
  id: 'fl-001',
  address: {
    street: '4821 NW 120th Ave',
    city: 'Ocala',
    county: 'Marion',
    state: 'FL',
    zip: '34482',
  },
  type: 'vacant_land',
  askingPrice: 45000,
  acreage: 5.0,
  zoning: 'A-1',
  zoningDescription: 'Agricultural – Single Family Residential Allowed',
  hoa: false,
  utilities: {
    electric: false,
    water: false,
    sewer: false,
    gas: false,
    well: false,
    septic: false,
    internet: false,
  },
  source: 'land_com',
  listingUrl: '#',
  daysOnMarket: 62,
  priceHistory: [
    { date: '2024-01-10', price: 52000, event: 'listed' },
    { date: '2024-02-28', price: 48000, event: 'reduced' },
    { date: '2024-04-15', price: 45000, event: 'reduced' },
  ],
  images: [
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
  ],
  description:
    'Beautiful 5-acre parcel in Marion County near the Ocala National Forest corridor. Mostly high and dry upland with a mix of pines and oaks. Paved county road frontage. No wetlands on site. Adjacent to established horse farms. Ideal for custom home, mobile home, or long-term hold.',
  parcelId: '13570-000-00',
  coordinates: { lat: 29.2108, lng: -82.1401 },
  roadFrontage: true,
  roadType: 'Paved county road',
  schoolRating: 6,
  walkScore: 12,
  features: [
    '5 usable acres (high & dry)',
    'Paved road frontage',
    'A-1 zoning – residential & ag allowed',
    'No HOA or CDD',
    'Adjacent to horse country',
    'Near Ocala National Forest',
  ],
  nearbyAmenities: [
    'Ocala city center (18 miles)',
    'World Equestrian Center (22 miles)',
    'Ocala Regional Medical Center (20 miles)',
    'I-75 interchange (15 miles)',
  ],
};

export const flVacantLandTax: TaxRecord = {
  propertyId: 'fl-001',
  assessedValue: 28000,
  marketValue: 44000,
  annualTax: 420,
  taxYear: 2024,
  effectiveTaxRate: 0.93,
  exemptions: [],
  taxHistory: [
    { year: 2022, assessedValue: 22000, annualTax: 330 },
    { year: 2023, assessedValue: 25000, annualTax: 375 },
    { year: 2024, assessedValue: 28000, annualTax: 420 },
  ],
  countyMillageRate: 15.0,
  notes: 'Marion County. Agricultural classification may reduce taxes further if actively farmed.',
};

export const flVacantLandFlood: FloodRecord = {
  propertyId: 'fl-001',
  femaZone: 'X',
  floodRisk: 'low',
  specialFloodHazardArea: false,
  nearestWaterBody: 'Orange Lake (8 mi)',
  distanceToWaterFt: 42240,
  insuranceRequired: false,
  estimatedAnnualInsurance: 0,
  wetlandsOnsite: false,
  hurricaneExposure: 'low',
  wildfireRisk: 'medium',
  droughtRisk: 'low',
  tornadoRisk: 'low',
  notes:
    'FEMA Zone X – minimal flood hazard. Interior Marion County provides strong hurricane buffer. Wildfire risk medium due to proximity to pine forest areas.',
};

export const flVacantLandComps: ComparableProperty[] = [
  { id: 'c1', address: '5104 NW 130th Ave', city: 'Ocala', state: 'FL', price: 41000, acreage: 4.7, daysOnMarket: 45, pricePerAcre: 8723, status: 'sold', soldDate: '2024-02-10', distanceMiles: 1.2, zoning: 'A-1', source: 'land_com' },
  { id: 'c2', address: '3890 NW 105th St', city: 'Ocala', state: 'FL', price: 55000, acreage: 5.5, daysOnMarket: 90, pricePerAcre: 10000, status: 'active', distanceMiles: 2.8, zoning: 'A-1', source: 'zillow' },
  { id: 'c3', address: '2200 NW 115th Ave', city: 'Reddick', state: 'FL', price: 38500, acreage: 5.0, daysOnMarket: 31, pricePerAcre: 7700, status: 'sold', soldDate: '2023-11-20', distanceMiles: 3.4, zoning: 'A-1', source: 'realtor' },
  { id: 'c4', address: '6750 NW 125th Blvd', city: 'Ocala', state: 'FL', price: 49500, acreage: 5.2, daysOnMarket: 18, pricePerAcre: 9519, status: 'pending', distanceMiles: 1.7, zoning: 'A-1', source: 'zillow' },
];

// ─────────────────────────────────────────────
// Sample Property 2 – FL Residential
// Sarasota County
// ─────────────────────────────────────────────

export const flResidentialProperty: Property = {
  id: 'fl-002',
  address: {
    street: '1847 Coral Trace Blvd',
    city: 'Venice',
    county: 'Sarasota',
    state: 'FL',
    zip: '34292',
  },
  type: 'residential',
  askingPrice: 389000,
  acreage: 0.18,
  sqft: 1870,
  bedrooms: 3,
  bathrooms: 2,
  yearBuilt: 2004,
  zoning: 'RSF-2',
  zoningDescription: 'Residential Single Family',
  hoa: true,
  hoaFee: 275,
  cddfee: 1200,
  utilities: {
    electric: true,
    water: true,
    sewer: true,
    gas: false,
    well: false,
    septic: false,
    internet: true,
  },
  source: 'zillow',
  listingUrl: '#',
  daysOnMarket: 22,
  priceHistory: [
    { date: '2023-09-01', price: 420000, event: 'listed' },
    { date: '2023-11-15', price: 410000, event: 'reduced' },
    { date: '2023-12-20', price: 420000, event: 'relisted' },
    { date: '2024-03-10', price: 399000, event: 'reduced' },
    { date: '2024-06-01', price: 389000, event: 'reduced' },
  ],
  images: [
    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800',
    'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800',
  ],
  description:
    '3/2 pool home in gated Coral Trace community. Tile throughout, updated kitchen, screened lanai with heated pool. Minutes from Venice Beach and downtown Venice. HOA includes lawn care and community amenities. CDD fee applies.',
  parcelId: '0421-03-0062',
  coordinates: { lat: 27.0998, lng: -82.4168 },
  roadFrontage: true,
  roadType: 'Private HOA road',
  schoolRating: 8,
  walkScore: 28,
  features: [
    '1,870 sq ft heated',
    'Screened pool & lanai',
    'Updated kitchen with granite',
    'Tile floors throughout',
    'Gated community',
    'Hurricane shutters',
  ],
  nearbyAmenities: [
    'Venice Beach (4.2 miles)',
    'Downtown Venice (3.5 miles)',
    'Sarasota Memorial Hospital (14 miles)',
    'I-75 (6 miles)',
    'Publix Supermarket (1.8 miles)',
  ],
};

export const flResidentialTax: TaxRecord = {
  propertyId: 'fl-002',
  assessedValue: 321000,
  marketValue: 388000,
  annualTax: 4240,
  taxYear: 2024,
  effectiveTaxRate: 1.09,
  exemptions: ['No homestead (investor owned)'],
  taxHistory: [
    { year: 2022, assessedValue: 285000, annualTax: 3760 },
    { year: 2023, assessedValue: 305000, annualTax: 4010 },
    { year: 2024, assessedValue: 321000, annualTax: 4240 },
  ],
  countyMillageRate: 13.2,
  notes:
    'Sarasota County. Homestead exemption could reduce assessed value by $50,000 and save ~$660/yr if primary residence. CDD fees are separate and collected on the tax bill.',
};

export const flResidentialFlood: FloodRecord = {
  propertyId: 'fl-002',
  femaZone: 'AE',
  floodRisk: 'high',
  specialFloodHazardArea: true,
  baseFloodElevation: 8,
  nearestWaterBody: 'Curry Creek (0.4 mi)',
  distanceToWaterFt: 2112,
  insuranceRequired: true,
  estimatedAnnualInsurance: 3200,
  wetlandsOnsite: false,
  wetlandsPercent: 0,
  hurricaneExposure: 'high',
  wildfireRisk: 'low',
  droughtRisk: 'low',
  tornadoRisk: 'low',
  notes:
    'FEMA Zone AE – base flood elevation 8 ft. Flood insurance mandatory for mortgage. Hurricane Ian caused significant flooding in this zip code (2022). Sellers should provide elevation certificate.',
};

export const flResidentialComps: ComparableProperty[] = [
  { id: 'c5', address: '1723 Venetian Cir', city: 'Venice', state: 'FL', price: 372000, sqft: 1820, bedrooms: 3, bathrooms: 2, daysOnMarket: 18, pricePerSqft: 204, status: 'sold', soldDate: '2024-04-05', distanceMiles: 0.6, source: 'zillow' },
  { id: 'c6', address: '2005 Coral Trace Blvd', city: 'Venice', state: 'FL', price: 405000, sqft: 1950, bedrooms: 3, bathrooms: 2, daysOnMarket: 34, pricePerSqft: 208, status: 'active', distanceMiles: 0.2, source: 'realtor' },
  { id: 'c7', address: '812 Aqualane Dr', city: 'Venice', state: 'FL', price: 359000, sqft: 1790, bedrooms: 3, bathrooms: 2, daysOnMarket: 9, pricePerSqft: 201, status: 'sold', soldDate: '2024-03-22', distanceMiles: 1.1, source: 'redfin' },
  { id: 'c8', address: '3341 Matecumbe Key Rd', city: 'Venice', state: 'FL', price: 420000, sqft: 2080, bedrooms: 4, bathrooms: 2, daysOnMarket: 55, pricePerSqft: 202, status: 'active', distanceMiles: 1.8, source: 'zillow' },
];

// ─────────────────────────────────────────────
// Sample Property 3 – NC Mountain Land
// Henderson County, near Hendersonville
// ─────────────────────────────────────────────

export const ncLandProperty: Property = {
  id: 'nc-001',
  address: {
    street: 'Tract 4 Bear Creek Rd',
    city: 'Hendersonville',
    county: 'Henderson',
    state: 'NC',
    zip: '28792',
  },
  type: 'vacant_land',
  askingPrice: 89000,
  acreage: 10.3,
  zoning: 'RA-20',
  zoningDescription: 'Residential-Agricultural – 20,000 sq ft minimum lot',
  hoa: false,
  utilities: {
    electric: true,
    water: false,
    sewer: false,
    gas: false,
    well: false,
    septic: false,
    internet: false,
  },
  source: 'land_com',
  listingUrl: '#',
  daysOnMarket: 112,
  priceHistory: [
    { date: '2023-10-01', price: 105000, event: 'listed' },
    { date: '2024-01-15', price: 95000, event: 'reduced' },
    { date: '2024-04-01', price: 89000, event: 'reduced' },
  ],
  images: [
    'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800',
    'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800',
  ],
  description:
    '10.3 acres of beautiful mountain land in Henderson County with long-range layered mountain views. Mixed hardwood forest with small seasonal creek. Electric at road. Steep terrain on 40% of parcel; 4–5 usable acres for building. Gravel road with easement access. Perc test needed for septic.',
  parcelId: '9999-12-3456',
  coordinates: { lat: 35.3182, lng: -82.4857 },
  roadFrontage: false,
  roadType: 'Gravel easement road (shared with 2 parcels)',
  schoolRating: 7,
  walkScore: 5,
  features: [
    '10.3 acres mountain property',
    'Long-range layered views',
    'Electric at road',
    'Mixed hardwood forest',
    'Small seasonal creek',
    'Near DuPont State Forest',
  ],
  nearbyAmenities: [
    'Hendersonville downtown (9 miles)',
    'Asheville Regional Airport (28 miles)',
    'DuPont State Recreational Forest (3 miles)',
    'Blue Ridge Parkway (15 miles)',
  ],
};

export const ncLandTax: TaxRecord = {
  propertyId: 'nc-001',
  assessedValue: 64000,
  marketValue: 88000,
  annualTax: 544,
  taxYear: 2024,
  effectiveTaxRate: 0.61,
  exemptions: ['Present use value may apply if actively managed for forestry'],
  taxHistory: [
    { year: 2022, assessedValue: 52000, annualTax: 441 },
    { year: 2023, assessedValue: 58000, annualTax: 492 },
    { year: 2024, assessedValue: 64000, annualTax: 544 },
  ],
  countyMillageRate: 8.5,
  notes:
    'Henderson County has low property taxes relative to western NC peers. Present-Use Value program can significantly reduce tax burden for working forestland.',
};

export const ncLandFlood: FloodRecord = {
  propertyId: 'nc-001',
  femaZone: 'X',
  floodRisk: 'low',
  specialFloodHazardArea: false,
  nearestWaterBody: 'Bat Fork Creek (0.8 mi)',
  distanceToWaterFt: 4224,
  insuranceRequired: false,
  estimatedAnnualInsurance: 0,
  wetlandsOnsite: false,
  wetlandsPercent: 2,
  hurricaneExposure: 'low',
  wildfireRisk: 'low',
  droughtRisk: 'low',
  tornadoRisk: 'low',
  notes:
    'Mountain location insulates from coastal flood and hurricane risk. Hillside parcels at risk of slope instability and erosion; engineered foundation may be required. Helene-type storm events can impact mountain flood corridors.',
};

export const ncLandComps: ComparableProperty[] = [
  { id: 'c9', address: 'Lot 7 Ridgecrest Rd', city: 'Hendersonville', state: 'NC', price: 78500, acreage: 9.8, daysOnMarket: 88, pricePerAcre: 8010, status: 'sold', soldDate: '2024-01-30', distanceMiles: 2.3, zoning: 'RA-20', source: 'land_com' },
  { id: 'c10', address: 'Tract 2 Laurel Hollow', city: 'Flat Rock', state: 'NC', price: 99000, acreage: 11.0, daysOnMarket: 145, pricePerAcre: 9000, status: 'active', distanceMiles: 4.1, zoning: 'RA-20', source: 'realtor' },
  { id: 'c11', address: 'TBD Hickory Nut Gap Rd', city: 'Edneyville', state: 'NC', price: 72000, acreage: 8.5, daysOnMarket: 60, pricePerAcre: 8471, status: 'sold', soldDate: '2023-12-15', distanceMiles: 5.6, zoning: 'RA-20', source: 'land_com' },
];

// ─────────────────────────────────────────────
// Sample Property 4 – NC Residential
// Wake County, Cary
// ─────────────────────────────────────────────

export const ncResidentialProperty: Property = {
  id: 'nc-002',
  address: {
    street: '412 Stonegate Park Ln',
    city: 'Cary',
    county: 'Wake',
    state: 'NC',
    zip: '27513',
  },
  type: 'residential',
  askingPrice: 525000,
  acreage: 0.22,
  sqft: 2440,
  bedrooms: 4,
  bathrooms: 3,
  yearBuilt: 2016,
  zoning: 'R-12',
  zoningDescription: 'Residential – 12,000 sq ft minimum lot',
  hoa: true,
  hoaFee: 165,
  utilities: {
    electric: true,
    water: true,
    sewer: true,
    gas: true,
    well: false,
    septic: false,
    internet: true,
  },
  source: 'zillow',
  listingUrl: '#',
  daysOnMarket: 8,
  priceHistory: [
    { date: '2024-06-01', price: 525000, event: 'listed' },
  ],
  images: [
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
    'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
  ],
  description:
    '4BR/3BA craftsman in sought-after Stonegate Park. Open-concept first floor, gourmet kitchen, primary suite with tray ceiling and walk-in closet. Fully fenced backyard, two-car garage. Zoned for top-rated Wake County schools. Walking distance to greenway trail. Minutes to RTP and downtown Cary.',
  parcelId: '0737-84-2211',
  coordinates: { lat: 35.7796, lng: -78.7812 },
  roadFrontage: true,
  roadType: 'City-maintained street',
  schoolRating: 9,
  walkScore: 41,
  features: [
    '2,440 sq ft (4BR / 3BA)',
    'Open concept with 9-ft ceilings',
    'Gourmet kitchen – quartz counters',
    'Primary suite with walk-in closet',
    'Fully fenced backyard',
    'Two-car garage',
    'Top-rated Wake County schools',
  ],
  nearbyAmenities: [
    'RTP / major employers (8 miles)',
    'Downtown Cary (2.5 miles)',
    'WakeMed hospital (9 miles)',
    'Raleigh-Durham Airport (12 miles)',
    'Whole Foods / Trader Joes (2 miles)',
  ],
};

export const ncResidentialTax: TaxRecord = {
  propertyId: 'nc-002',
  assessedValue: 488000,
  marketValue: 523000,
  annualTax: 4880,
  taxYear: 2024,
  effectiveTaxRate: 0.93,
  exemptions: ['Homestead exclusion available for owners 65+ or disabled'],
  taxHistory: [
    { year: 2022, assessedValue: 420000, annualTax: 4200 },
    { year: 2023, assessedValue: 455000, annualTax: 4550 },
    { year: 2024, assessedValue: 488000, annualTax: 4880 },
  ],
  countyMillageRate: 10.0,
  notes:
    'Wake County + Town of Cary combined rate. No state income tax on property. Market values in RTP corridor have increased ~9% YoY over the past 3 years.',
};

export const ncResidentialFlood: FloodRecord = {
  propertyId: 'nc-002',
  femaZone: 'X',
  floodRisk: 'minimal',
  specialFloodHazardArea: false,
  nearestWaterBody: 'Swift Creek (1.1 mi)',
  distanceToWaterFt: 5808,
  insuranceRequired: false,
  estimatedAnnualInsurance: 0,
  wetlandsOnsite: false,
  wetlandsPercent: 0,
  hurricaneExposure: 'low',
  wildfireRisk: 'low',
  droughtRisk: 'low',
  tornadoRisk: 'medium',
  notes:
    'Elevated subdivision, minimal flood exposure. Tornadoes possible in NC piedmont during severe weather events. Standard homeowners insurance adequate; flood insurance optional.',
};

export const ncResidentialComps: ComparableProperty[] = [
  { id: 'c12', address: '385 Waverly Hall Dr', city: 'Cary', state: 'NC', price: 514000, sqft: 2380, bedrooms: 4, bathrooms: 3, daysOnMarket: 5, pricePerSqft: 216, status: 'sold', soldDate: '2024-05-22', distanceMiles: 0.5, source: 'zillow' },
  { id: 'c13', address: '501 Briar Chapel Ct', city: 'Cary', state: 'NC', price: 539000, sqft: 2510, bedrooms: 4, bathrooms: 3, daysOnMarket: 11, pricePerSqft: 215, status: 'active', distanceMiles: 0.9, source: 'redfin' },
  { id: 'c14', address: '228 Millstream Way', city: 'Cary', state: 'NC', price: 498000, sqft: 2300, bedrooms: 3, bathrooms: 3, daysOnMarket: 7, pricePerSqft: 217, status: 'sold', soldDate: '2024-04-30', distanceMiles: 1.2, source: 'realtor' },
  { id: 'c15', address: '610 Ashgrove Ave', city: 'Cary', state: 'NC', price: 555000, sqft: 2650, bedrooms: 4, bathrooms: 3, daysOnMarket: 14, pricePerSqft: 209, status: 'active', distanceMiles: 1.7, source: 'zillow' },
];

// ─────────────────────────────────────────────
// Build Full Analysis Objects
// ─────────────────────────────────────────────

const buildDataSourceNotes = (propertyId: string): DataSourceNote[] => [
  { source: 'User / Manual Entry', dataType: 'user_provided', description: 'Address, asking price, property details', lastUpdated: new Date().toISOString() },
  { source: 'FEMA Flood Map Service', dataType: 'estimated', description: 'Flood zone designation and SFHA status', lastUpdated: '2024-01-01' },
  { source: 'County Property Appraiser', dataType: 'estimated', description: 'Tax assessed value and tax history (simulated)', lastUpdated: '2024-03-01' },
  { source: 'Comparable Listings (Mock)', dataType: 'estimated', description: 'Nearby comps from Zillow, Land.com, Realtor.com (simulated)', lastUpdated: new Date().toISOString() },
  { source: 'Risk Engine', dataType: 'estimated', description: 'All risk scores are model-generated estimates for educational purposes' },
];

export function buildAnalysis(
  property: Property,
  taxRecord: TaxRecord,
  floodRecord: FloodRecord,
  comparables: ComparableProperty[],
): PropertyAnalysis {
  const riskScore = computeRiskScore(property, taxRecord, floodRecord, comparables);
  const recommendation = buildRecommendation(property, taxRecord, floodRecord, riskScore, comparables);
  return {
    property,
    taxRecord,
    floodRecord,
    riskScore,
    comparables,
    recommendation,
    dataSourceNotes: buildDataSourceNotes(property.id),
  };
}

// Pre-built analyses
export const flVacantLandAnalysis: PropertyAnalysis = buildAnalysis(
  flVacantLandProperty,
  flVacantLandTax,
  flVacantLandFlood,
  flVacantLandComps,
);

export const flResidentialAnalysis: PropertyAnalysis = buildAnalysis(
  flResidentialProperty,
  flResidentialTax,
  flResidentialFlood,
  flResidentialComps,
);

export const ncLandAnalysis: PropertyAnalysis = buildAnalysis(
  ncLandProperty,
  ncLandTax,
  ncLandFlood,
  ncLandComps,
);

export const ncResidentialAnalysis: PropertyAnalysis = buildAnalysis(
  ncResidentialProperty,
  ncResidentialTax,
  ncResidentialFlood,
  ncResidentialComps,
);

// Registry map for lookup by ID
export const analysisRegistry: Record<string, PropertyAnalysis> = {
  'fl-001': flVacantLandAnalysis,
  'fl-002': flResidentialAnalysis,
  'nc-001': ncLandAnalysis,
  'nc-002': ncResidentialAnalysis,
};

export const allSampleProperties = [
  flVacantLandProperty,
  flResidentialProperty,
  ncLandProperty,
  ncResidentialProperty,
];
