/**
 * Scoring Engine
 * Transparent, explainable scoring with weighted categories.
 *
 * Weights:
 *   priceVsComps           20%
 *   floodEnvironmental     20%
 *   taxesCarryingCost      10%
 *   growthPotential        15%
 *   buildabilityUtilities  15%
 *   resaleRentalAppeal     10%
 *   locationDesirability   10%
 *
 * Each sub-score: 0–100
 * Final score: weighted average → 0–100
 */

import type {
  Property,
  TaxRecord,
  FloodRecord,
  ComparableProperty,
  RiskScore,
  ScoreBreakdown,
  RiskFactor,
  SCORE_WEIGHTS,
} from '@/types';
import { SCORE_WEIGHTS as W } from '@/types';

// ── helpers ────────────────────────────────────────────────────────────────

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function avgCompPrice(comps: ComparableProperty[], type: 'land' | 'home'): number | null {
  const relevant = comps.filter(c =>
    type === 'land' ? c.pricePerAcre !== undefined : c.pricePerSqft !== undefined,
  );
  if (!relevant.length) return null;
  return (
    relevant.reduce((s, c) => s + (type === 'land' ? c.pricePerAcre! : c.pricePerSqft!), 0) /
    relevant.length
  );
}

// ── sub-scorers ────────────────────────────────────────────────────────────

function scorePriceVsComps(property: Property, comps: ComparableProperty[]): number {
  const isLand = property.type === 'vacant_land' || property.type === 'agricultural';

  if (isLand && property.acreage) {
    const avgPpa = avgCompPrice(comps, 'land');
    if (!avgPpa) return 60; // neutral if no comps
    const askPpa = property.askingPrice / property.acreage;
    const ratio = askPpa / avgPpa; // 1.0 = at market
    // < 0.85 → great value (90+), > 1.20 → overpriced (<40)
    if (ratio <= 0.75) return 95;
    if (ratio <= 0.85) return 85;
    if (ratio <= 0.95) return 75;
    if (ratio <= 1.05) return 65;
    if (ratio <= 1.15) return 52;
    if (ratio <= 1.25) return 38;
    return 22;
  }

  if (property.sqft) {
    const avgPpsf = avgCompPrice(comps, 'home');
    if (!avgPpsf) return 60;
    const askPpsf = property.askingPrice / property.sqft;
    const ratio = askPpsf / avgPpsf;
    if (ratio <= 0.88) return 90;
    if (ratio <= 0.95) return 78;
    if (ratio <= 1.02) return 67;
    if (ratio <= 1.10) return 55;
    if (ratio <= 1.18) return 42;
    return 28;
  }

  return 55; // neutral default
}

function scoreFloodEnvironmental(flood: FloodRecord, property: Property): number {
  let base = 100;

  // FEMA zone penalty
  const zoneMap: Record<string, number> = {
    X: 0, 'X500': -5, B: -3, C: -2,
    A: -30, AE: -35, AH: -25, AO: -20,
    V: -50, VE: -55,
    D: -15,
  };
  base += zoneMap[flood.femaZone] ?? -20;

  // Hurricane
  if (flood.hurricaneExposure === 'high') base -= 18;
  else if (flood.hurricaneExposure === 'medium') base -= 8;

  // Wildfire
  if (flood.wildfireRisk === 'high') base -= 15;
  else if (flood.wildfireRisk === 'medium') base -= 7;

  // Wetlands
  if (flood.wetlandsOnsite) base -= 10;
  if ((flood.wetlandsPercent ?? 0) > 30) base -= 10;

  // Flood insurance cost burden (high insurance eats ROI)
  const insurance = flood.estimatedAnnualInsurance ?? 0;
  if (insurance > 5000) base -= 12;
  else if (insurance > 3000) base -= 7;
  else if (insurance > 1500) base -= 3;

  return clamp(base);
}

function scoreTaxesCarryingCost(tax: TaxRecord, property: Property): number {
  let base = 100;
  const rate = tax.effectiveTaxRate; // percent

  // Effective rate penalty
  if (rate > 2.5) base -= 30;
  else if (rate > 2.0) base -= 20;
  else if (rate > 1.5) base -= 12;
  else if (rate > 1.0) base -= 5;

  // HOA burden
  const monthlyHoa = property.hoaFee ?? 0;
  const annualHoa = monthlyHoa * 12;
  const annualCdd = property.cddfee ?? 0;
  const totalFees = annualHoa + annualCdd;

  if (totalFees > 6000) base -= 20;
  else if (totalFees > 3600) base -= 12;
  else if (totalFees > 1800) base -= 6;
  else if (totalFees > 600) base -= 3;

  return clamp(base);
}

function scoreGrowthPotential(property: Property): number {
  // Scored by county/location heuristics in mock data
  const growthMap: Record<string, number> = {
    // FL counties
    'Wake':        92, // NC
    'Sarasota':    72,
    'Marion':      65,
    'Henderson':   70,
    // NC counties
    'Mecklenburg': 90,
    'Durham':      88,
    'Buncombe':    80,
    'Forsyth':     70,
  };
  const base = growthMap[property.address.county] ?? 60;

  // DOM penalty – long days on market signals weak demand
  let score = base;
  if (property.daysOnMarket > 180) score -= 12;
  else if (property.daysOnMarket > 90) score -= 6;
  else if (property.daysOnMarket < 14) score += 5;

  return clamp(score);
}

function scoreBuildabilityUtilities(property: Property, flood: FloodRecord): number {
  if (property.type === 'residential') return 85; // already built

  let base = 40; // land starts lower
  const u = property.utilities;

  if (u.electric) base += 15;
  if (u.water) base += 12;
  if (u.sewer) base += 10;
  if (u.gas) base += 5;
  if (u.well) base += 8;   // well available is a plus for land
  if (u.septic) base += 8;

  if (property.roadFrontage) base += 10;
  else base -= 15; // landlocked / easement risk

  // Flood zone limits buildability
  if (flood.specialFloodHazardArea) base -= 15;
  if ((flood.wetlandsPercent ?? 0) > 40) base -= 20;

  return clamp(base);
}

function scoreResaleRentalAppeal(property: Property, tax: TaxRecord, flood: FloodRecord): number {
  let base = 55;

  // State desirability
  if (property.address.state === 'FL') base += 10; // FL rental market strength
  if (property.address.state === 'NC') base += 8;

  // School quality boosts residential appeal
  const sr = property.schoolRating ?? 5;
  base += (sr - 5) * 4;

  // Flood kills resale (especially in FL)
  if (flood.floodRisk === 'high' || flood.floodRisk === 'very_high') base -= 20;
  else if (flood.floodRisk === 'moderate') base -= 8;

  // HOA: moderate is fine; very high can deter some buyers
  if ((property.hoaFee ?? 0) > 400) base -= 8;

  // Price range liquidity: very high-end and very low-end have narrower buyer pools
  if (property.askingPrice > 800000) base -= 8;
  if (property.askingPrice < 20000) base -= 5;

  return clamp(base);
}

function scoreLocationDesirability(property: Property): number {
  let base = 55;

  // State-level desirability
  if (property.address.state === 'FL') base += 8;
  if (property.address.state === 'NC') base += 6;

  // School rating
  const sr = property.schoolRating ?? 5;
  base += (sr - 5) * 3;

  // Walk score proxy
  const ws = property.walkScore ?? 20;
  if (ws > 70) base += 10;
  else if (ws > 40) base += 5;
  else if (ws < 15) base -= 5;

  // Nearby amenities count as proxy
  const amenCount = property.nearbyAmenities.length;
  if (amenCount >= 4) base += 5;

  return clamp(base);
}

// ── risk factor builder ────────────────────────────────────────────────────

function buildRiskFactors(
  property: Property,
  tax: TaxRecord,
  flood: FloodRecord,
  comps: ComparableProperty[],
): RiskFactor[] {
  const factors: RiskFactor[] = [];

  // Flood risk
  if (flood.specialFloodHazardArea) {
    factors.push({
      category: 'Flood',
      level: 'high',
      title: 'FEMA Special Flood Hazard Area',
      description: `This property is in FEMA Zone ${flood.femaZone}. Flood insurance is mandatory if financed. Estimated annual cost: $${(flood.estimatedAnnualInsurance ?? 0).toLocaleString()}.`,
      mitigable: true,
    });
  } else if (flood.floodRisk === 'moderate') {
    factors.push({
      category: 'Flood',
      level: 'medium',
      title: 'Moderate Flood Exposure',
      description: `FEMA Zone ${flood.femaZone}. Not in SFHA but elevated risk. Optional flood insurance recommended.`,
      mitigable: true,
    });
  } else {
    factors.push({
      category: 'Flood',
      level: 'low',
      title: 'Low Flood Risk',
      description: `FEMA Zone ${flood.femaZone}. Minimal flood exposure. Flood insurance not required.`,
      mitigable: false,
    });
  }

  // Hurricane
  if (flood.hurricaneExposure === 'high') {
    factors.push({
      category: 'Hurricane',
      level: 'high',
      title: 'High Hurricane Exposure',
      description: 'Coastal or near-coastal Florida location. Hurricane-rated construction and wind mitigation insurance required.',
      mitigable: true,
    });
  } else if (flood.hurricaneExposure === 'medium') {
    factors.push({
      category: 'Hurricane',
      level: 'medium',
      title: 'Moderate Hurricane Risk',
      description: 'Inland but still subject to tropical storm impacts. Standard wind coverage recommended.',
      mitigable: true,
    });
  }

  // Utilities
  const hasBasicUtils = property.utilities.electric && (property.utilities.water || property.utilities.well);
  if (!hasBasicUtils) {
    const u = property.utilities;
    const missing = [
      !u.electric ? 'electric' : null,
      !u.water && !u.well ? 'water/well' : null,
      !u.sewer && !u.septic ? 'sewer/septic' : null,
    ].filter(Boolean).join(', ');
    factors.push({
      category: 'Utilities',
      level: 'high',
      title: 'No Utilities at Site',
      description: `Missing: ${missing}. Extension costs can range $5,000–$40,000+ per utility depending on distance to lines.`,
      mitigable: true,
    });
  }

  // Road access
  if (!property.roadFrontage) {
    factors.push({
      category: 'Access',
      level: 'medium',
      title: 'No Deeded Road Frontage',
      description: 'Access via easement. Verify easement is recorded, maintained, and allows your intended use. Landlocked parcels can be very difficult to develop or sell.',
      mitigable: true,
    });
  }

  // Tax burden
  if (tax.effectiveTaxRate > 2.0) {
    factors.push({
      category: 'Tax',
      level: 'high',
      title: 'High Effective Tax Rate',
      description: `Effective rate of ${tax.effectiveTaxRate.toFixed(2)}% may create significant carrying cost burden, especially for investment properties.`,
      mitigable: false,
    });
  } else if (tax.effectiveTaxRate > 1.4) {
    factors.push({
      category: 'Tax',
      level: 'medium',
      title: 'Above-Average Tax Rate',
      description: `Rate of ${tax.effectiveTaxRate.toFixed(2)}%. Factor into total cost-of-ownership calculations.`,
      mitigable: false,
    });
  } else {
    factors.push({
      category: 'Tax',
      level: 'low',
      title: 'Favorable Tax Burden',
      description: `Effective rate of ${tax.effectiveTaxRate.toFixed(2)}% is below average. Low carrying cost for investors.`,
      mitigable: false,
    });
  }

  // HOA / CDD
  const totalFees = (property.hoaFee ?? 0) * 12 + (property.cddfee ?? 0);
  if (totalFees > 4800) {
    factors.push({
      category: 'HOA/CDD',
      level: 'medium',
      title: 'High HOA/CDD Fees',
      description: `Annual HOA/CDD fees of $${totalFees.toLocaleString()} add to carrying cost. Verify what is included and review HOA financials.`,
      mitigable: false,
    });
  }

  // Days on market
  if (property.daysOnMarket > 120) {
    factors.push({
      category: 'Market',
      level: 'medium',
      title: 'Extended Days on Market',
      description: `${property.daysOnMarket} days listed signals reduced buyer demand or pricing issues. Potential negotiation leverage.`,
      mitigable: false,
    });
  }

  // Wildfire
  if (flood.wildfireRisk === 'high') {
    factors.push({
      category: 'Wildfire',
      level: 'high',
      title: 'High Wildfire Risk',
      description: 'Area has significant wildfire exposure. Insurance may be difficult or expensive to obtain.',
      mitigable: true,
    });
  } else if (flood.wildfireRisk === 'medium') {
    factors.push({
      category: 'Wildfire',
      level: 'medium',
      title: 'Moderate Wildfire Risk',
      description: 'Some wildfire risk. Defensible space and fire-resistant construction recommended.',
      mitigable: true,
    });
  }

  // Title/easement placeholder
  factors.push({
    category: 'Title',
    level: 'medium',
    title: 'Title / Easement Review Required',
    description: 'Always obtain a title search and title insurance. Easements, liens, and encumbrances may not be visible without a professional title exam.',
    mitigable: true,
  });

  return factors;
}

// ── pros / cons builder ────────────────────────────────────────────────────

function buildPros(property: Property, tax: TaxRecord, flood: FloodRecord, breakdown: ScoreBreakdown): string[] {
  const pros: string[] = [];

  if (breakdown.priceVsComps >= 75) pros.push('Priced at or below comparable market values');
  if (breakdown.floodEnvironmental >= 80) pros.push('Low flood and environmental risk');
  if (!flood.specialFloodHazardArea) pros.push('No mandatory flood insurance requirement');
  if (tax.effectiveTaxRate < 1.0) pros.push(`Very low property taxes (${tax.effectiveTaxRate.toFixed(2)}% effective rate)`);
  if (!property.hoa) pros.push('No HOA restrictions or fees');
  if (property.roadFrontage) pros.push('Deeded road frontage for easy access');
  if (property.utilities.electric && property.utilities.water) pros.push('Public utilities available at site');
  if (breakdown.growthPotential >= 80) pros.push('Located in a high-growth county');
  if ((property.schoolRating ?? 0) >= 8) pros.push(`Excellent school rating (${property.schoolRating}/10)`);
  if (property.daysOnMarket > 90) pros.push('Extended market time creates negotiation opportunity');
  if (property.type === 'vacant_land') pros.push('No existing structure – clean slate for development');
  if (breakdown.locationDesirability >= 75) pros.push('Desirable location with strong lifestyle amenities');

  return pros.slice(0, 6);
}

function buildCons(property: Property, tax: TaxRecord, flood: FloodRecord, breakdown: ScoreBreakdown): string[] {
  const cons: string[] = [];

  if (flood.specialFloodHazardArea) cons.push('Mandatory flood insurance required – adds to annual cost');
  if (flood.hurricaneExposure === 'high') cons.push('High hurricane exposure requires costly wind insurance');
  if (breakdown.priceVsComps < 50) cons.push('Asking price appears above comparable market values');
  if (!property.utilities.electric) cons.push('No electric service at site – extension cost required');
  if (!property.utilities.water && !property.utilities.well) cons.push('No water/well at site – must drill or extend');
  if (!property.roadFrontage) cons.push('No deeded road frontage – access via easement only');
  if (tax.effectiveTaxRate > 1.8) cons.push(`High carrying cost: ${tax.effectiveTaxRate.toFixed(2)}% effective tax rate`);
  if ((property.hoaFee ?? 0) > 300) cons.push(`HOA fee of $${property.hoaFee}/mo limits flexibility`);
  if (property.daysOnMarket > 150) cons.push('Very long time on market – may signal market or title issues');
  if ((property.cddfee ?? 0) > 0) cons.push(`CDD fee of $${property.cddfee}/yr (perpetual)`);
  if (flood.wetlandsOnsite) cons.push('Wetlands on site may limit developable acreage');

  return cons.slice(0, 6);
}

// ── main export ────────────────────────────────────────────────────────────

export function computeRiskScore(
  property: Property,
  tax: TaxRecord,
  flood: FloodRecord,
  comps: ComparableProperty[],
): RiskScore {
  const breakdown: ScoreBreakdown = {
    priceVsComps:           scorePriceVsComps(property, comps),
    floodEnvironmental:     scoreFloodEnvironmental(flood, property),
    taxesCarryingCost:      scoreTaxesCarryingCost(tax, property),
    growthPotential:        scoreGrowthPotential(property),
    buildabilityUtilities:  scoreBuildabilityUtilities(property, flood),
    resaleRentalAppeal:     scoreResaleRentalAppeal(property, tax, flood),
    locationDesirability:   scoreLocationDesirability(property),
  };

  const overallScore = clamp(
    Object.entries(breakdown).reduce((sum, [key, val]) => {
      return sum + val * (W as Record<string, number>)[key];
    }, 0),
  );

  const riskFactors = buildRiskFactors(property, tax, flood, comps);
  const pros = buildPros(property, tax, flood, breakdown);
  const cons = buildCons(property, tax, flood, breakdown);

  return {
    propertyId: property.id,
    overallScore,
    breakdown,
    riskFactors,
    pros,
    cons,
    computedAt: new Date().toISOString(),
  };
}
