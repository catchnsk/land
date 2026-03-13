/**
 * Recommendation Engine
 * Translates a RiskScore into a buyer recommendation with
 * suggested offer price, best use case, and detailed guidance.
 */

import type {
  Property,
  TaxRecord,
  FloodRecord,
  RiskScore,
  ComparableProperty,
  RecommendationResult,
  RecommendationType,
  BestUseCase,
} from '@/types';

// ── label mapping ──────────────────────────────────────────────────────────

export function scoreToRecommendation(score: number): RecommendationType {
  if (score >= 80) return 'Strong Buy';
  if (score >= 65) return 'Buy with Caution';
  if (score >= 50) return 'Only Buy Below Target Price';
  if (score >= 35) return 'Speculative Buy';
  return 'Avoid';
}

// ── offer price calculator ─────────────────────────────────────────────────

function calcFairMarketEstimate(property: Property, comps: ComparableProperty[]): number {
  const isLand = property.type === 'vacant_land' || property.type === 'agricultural';

  if (isLand && property.acreage) {
    const relevant = comps.filter(c => c.pricePerAcre !== undefined);
    if (relevant.length) {
      const avgPpa = relevant.reduce((s, c) => s + c.pricePerAcre!, 0) / relevant.length;
      return Math.round(avgPpa * property.acreage / 1000) * 1000;
    }
    return property.askingPrice * 0.93;
  }

  if (property.sqft) {
    const relevant = comps.filter(c => c.pricePerSqft !== undefined);
    if (relevant.length) {
      const avgPpsf = relevant.reduce((s, c) => s + c.pricePerSqft!, 0) / relevant.length;
      return Math.round((avgPpsf * property.sqft) / 1000) * 1000;
    }
    return property.askingPrice * 0.96;
  }

  return property.askingPrice * 0.95;
}

function calcOfferRange(
  fairMarket: number,
  score: number,
  daysOnMarket: number,
): { low: number; high: number } {
  // Higher score = offer closer to asking; lower score = more aggressive
  let discountLow = 0.07;
  let discountHigh = 0.03;

  if (score >= 80) { discountLow = 0.02; discountHigh = 0.00; }
  else if (score >= 65) { discountLow = 0.05; discountHigh = 0.01; }
  else if (score >= 50) { discountLow = 0.10; discountHigh = 0.04; }
  else if (score >= 35) { discountLow = 0.15; discountHigh = 0.08; }
  else { discountLow = 0.25; discountHigh = 0.15; }

  // Extra leverage from long DOM
  if (daysOnMarket > 180) { discountLow += 0.04; discountHigh += 0.02; }
  else if (daysOnMarket > 90) { discountLow += 0.02; discountHigh += 0.01; }

  const low  = Math.round(fairMarket * (1 - discountLow) / 1000) * 1000;
  const high = Math.round(fairMarket * (1 - discountHigh) / 1000) * 1000;
  return { low, high };
}

// ── best use case logic ────────────────────────────────────────────────────

function determineBestUseCase(
  property: Property,
  flood: FloodRecord,
  score: number,
): BestUseCase {
  if (score < 35) return 'Avoid';

  const isLand = property.type === 'vacant_land' || property.type === 'agricultural';
  const highFlood = flood.floodRisk === 'high' || flood.floodRisk === 'very_high';

  if (isLand) {
    if (score >= 75 && property.utilities.electric && property.roadFrontage) return 'Build primary home';
    if (score >= 65 && !highFlood) return 'Long-term land banking';
    if (score >= 55) return 'Speculative hold';
    return 'Long-term land banking';
  }

  // Residential
  if (property.address.state === 'FL') {
    if (highFlood) return 'Vacation / second home';
    if ((property.schoolRating ?? 0) >= 8) return 'Build primary home';
    return 'Rental income property';
  }

  if (property.address.state === 'NC') {
    if ((property.schoolRating ?? 0) >= 8 && score >= 70) return 'Build primary home';
    if (score >= 65) return 'Rental income property';
  }

  return 'Rental income property';
}

// ── reasoning builder ──────────────────────────────────────────────────────

function buildReasons(
  property: Property,
  tax: TaxRecord,
  flood: FloodRecord,
  riskScore: RiskScore,
): { forBuy: string[]; forCaution: string[]; hidden: string[] } {
  const forBuy: string[] = [];
  const forCaution: string[] = [];
  const hidden: string[] = [];

  const b = riskScore.breakdown;

  // Buy reasons
  if (b.priceVsComps >= 75) forBuy.push('Competitive price relative to comparable sales');
  if (b.floodEnvironmental >= 80) forBuy.push('Low environmental and flood risk');
  if (b.growthPotential >= 75) forBuy.push(`${property.address.county} County has strong growth fundamentals`);
  if (!flood.specialFloodHazardArea) forBuy.push('No mandatory flood insurance required');
  if (tax.effectiveTaxRate < 1.0) forBuy.push('Low property tax carrying cost');
  if (!property.hoa) forBuy.push('No HOA restrictions – full owner control');
  if (b.locationDesirability >= 75) forBuy.push('Highly desirable location with strong lifestyle appeal');
  if (property.daysOnMarket > 90) forBuy.push(`${property.daysOnMarket} days on market creates negotiating leverage`);
  if (b.buildabilityUtilities >= 75) forBuy.push('Site is well-positioned for development or immediate use');
  if ((property.schoolRating ?? 0) >= 8) forBuy.push('Top-rated schools drive consistent buyer demand');

  // Caution reasons
  if (flood.specialFloodHazardArea) forCaution.push('FEMA SFHA designation requires mandatory flood insurance');
  if (flood.hurricaneExposure === 'high') forCaution.push('High hurricane exposure increases long-term insurance costs');
  if (b.priceVsComps < 50) forCaution.push('Asking price is above comparable market values');
  if (!property.utilities.electric) forCaution.push('No electric service – site preparation costs required');
  if (!property.roadFrontage) forCaution.push('Easement-only access – verify rights before closing');
  if (tax.effectiveTaxRate > 1.8) forCaution.push('High effective tax rate increases annual carrying costs');
  if ((property.hoaFee ?? 0) > 300) forCaution.push('Monthly HOA fee limits investment flexibility');
  if ((property.cddfee ?? 0) > 0) forCaution.push('Perpetual CDD fee adds to annual holding cost');

  // Hidden risks
  hidden.push('Always order a Phase I environmental assessment for vacant land');
  hidden.push('Title search required – verify no easements, liens, or encroachments');
  if (property.type === 'vacant_land') {
    hidden.push('Perc test required before any septic system permit can be issued');
    hidden.push('Wetland delineation survey recommended if near water bodies');
  }
  if (flood.hurricaneExposure !== 'low') {
    hidden.push('Wind insurance market hardening in FL – get quotes before closing');
  }
  if (property.address.state === 'FL') {
    hidden.push('Sinkholes are a risk in certain FL counties – check sinkhole coverage');
    hidden.push("Check for prior insurance claims in the property's history (CLUE report)");
  }
  hidden.push('Survey and boundary verification recommended before finalizing offer');
  hidden.push('Building permit availability and septic/utility feasibility should be confirmed with county');

  return {
    forBuy: forBuy.slice(0, 5),
    forCaution: forCaution.slice(0, 5),
    hidden: hidden.slice(0, 6),
  };
}

function buildInvestmentOutlook(property: Property, score: number, flood: FloodRecord): string {
  const state = property.address.state;
  const county = property.address.county;

  if (score >= 80) {
    return `${county} County, ${state} remains one of the stronger growth markets in the region. This property's fundamentals support appreciation over a 5–10 year horizon. Low carrying costs and limited downside risk make this an attractive entry for long-term investors and primary buyers alike.`;
  }
  if (score >= 65) {
    return `${county} County, ${state} shows solid growth indicators. The property has meaningful strengths but investors should weight the caution flags carefully. Suitable for buyers with a 3–7 year horizon who can absorb the identified risks. Target a below-ask entry to build in adequate margin of safety.`;
  }
  if (score >= 50) {
    return `This property requires price concessions to be worthwhile. ${county} County has some market activity, but the risk-to-reward ratio at current asking price is unfavorable. Investors should negotiate aggressively or explore other options with cleaner risk profiles.`;
  }
  if (score >= 35) {
    return `High-risk, speculative position. ${county} County may offer long-term upside but this parcel carries compounding risks that make near-term returns uncertain. Only suitable for experienced investors with deep due diligence capability and long holding horizons.`;
  }
  return `Current risk profile and pricing do not support investment at this time. Multiple significant risk factors overlap in ways that limit exit options and suppress appreciation potential. We recommend exploring alternative properties.`;
}

// ── main export ────────────────────────────────────────────────────────────

export function buildRecommendation(
  property: Property,
  tax: TaxRecord,
  flood: FloodRecord,
  riskScore: RiskScore,
  comps: ComparableProperty[],
): RecommendationResult {
  const fairMarketEstimate = calcFairMarketEstimate(property, comps);
  const { low, high } = calcOfferRange(fairMarketEstimate, riskScore.overallScore, property.daysOnMarket);
  const recommendation = scoreToRecommendation(riskScore.overallScore);
  const bestUseCase = determineBestUseCase(property, flood, riskScore.overallScore);
  const { forBuy, forCaution, hidden } = buildReasons(property, tax, flood, riskScore);

  // Biggest risk / strength from risk factors
  const highRisks = riskScore.riskFactors.filter(f => f.level === 'high');
  const biggestRisk =
    highRisks.length > 0
      ? highRisks[0].title
      : riskScore.riskFactors.find(f => f.level === 'medium')?.title ?? 'Title/easement review needed';

  const biggestStrength = riskScore.pros[0] ?? 'Review property details for positive indicators';

  // Negotiation notes
  const pctBelow = Math.round(((property.askingPrice - fairMarketEstimate) / property.askingPrice) * 100);
  const negotiationNotes =
    pctBelow > 5
      ? `Asking price is approximately ${pctBelow}% above our fair market estimate of $${fairMarketEstimate.toLocaleString()}. Use comparable sales and days on market as leverage points.`
      : pctBelow < -5
      ? `Asking price appears below fair market value – seller may be motivated. Act quickly.`
      : `Asking price is near fair market value. Standard negotiation applies; focus on inspection findings and closing terms.`;

  const timeHorizon =
    recommendation === 'Strong Buy' ? '3–10 years'
    : recommendation === 'Buy with Caution' ? '5–10 years'
    : recommendation === 'Only Buy Below Target Price' ? '7–12 years'
    : recommendation === 'Speculative Buy' ? '10–15 years'
    : 'Not recommended';

  return {
    propertyId: property.id,
    rating: riskScore.overallScore,
    recommendation,
    suggestedOfferLow: low,
    suggestedOfferHigh: high,
    fairMarketEstimate,
    negotiationNotes,
    bestUseCase,
    biggestRisk,
    biggestStrength,
    reasonsForBuy: forBuy,
    reasonsForCaution: forCaution,
    hiddenRisks: hidden,
    investmentOutlook: buildInvestmentOutlook(property, riskScore.overallScore, flood),
    timeHorizon,
    computedAt: new Date().toISOString(),
  };
}
