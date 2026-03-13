import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, MapPin, Calendar, Tag,
  CheckCircle, AlertTriangle, TrendingUp, Shield
} from 'lucide-react';
import PrintButton from '@/components/ui/PrintButton';
import { analysisRegistry } from '@/data/mockProperties';
import { formatCurrency, formatDate, recommendationColor, propertyTypeLabel } from '@/lib/utils';
import ScoreGauge from '@/components/ui/ScoreGauge';
import { ScoreBar } from '@/components/ui/ScoreGauge';
import RecommendationBox from '@/components/analysis/RecommendationBox';
import FloodSection from '@/components/analysis/FloodSection';
import TaxSection from '@/components/analysis/TaxSection';
import CompsSection from '@/components/analysis/CompsSection';
import RiskPanel from '@/components/analysis/RiskPanel';
import { SCORE_WEIGHTS } from '@/types';

interface PageProps {
  params: { id: string };
}

const LABEL_MAP: Record<string, string> = {
  priceVsComps:           'Price vs. Comparables',
  floodEnvironmental:     'Flood & Environmental Safety',
  taxesCarryingCost:      'Taxes & Carrying Cost',
  growthPotential:        'Growth Potential',
  buildabilityUtilities:  'Buildability & Utilities',
  resaleRentalAppeal:     'Resale / Rental Appeal',
  locationDesirability:   'Location Desirability',
};

export async function generateStaticParams() {
  return Object.keys(analysisRegistry).map(id => ({ id }));
}

export function generateMetadata({ params }: PageProps) {
  const analysis = analysisRegistry[params.id];
  if (!analysis) return { title: 'Property Not Found' };
  const { address } = analysis.property;
  return {
    title: `${address.street}, ${address.city} ${address.state} – Buyer Report`,
    description: `Investment analysis and buyer recommendation for ${address.street}, ${address.city}, ${address.state}`,
  };
}

export default function ReportPage({ params }: PageProps) {
  const analysis = analysisRegistry[params.id];
  if (!analysis) notFound();

  const { property, taxRecord, floodRecord, riskScore, comparables, recommendation, dataSourceNotes } = analysis;
  const { address } = property;
  const recColors = recommendationColor(recommendation.recommendation);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Report header bar */}
      <div className="bg-white border-b border-gray-100 print:hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/analyze" className="flex items-center gap-2 text-sm text-gray-600 hover:text-brand-600">
            <ArrowLeft className="w-4 h-4" /> Back to Analysis
          </Link>
          <div className="flex items-center gap-2">
            <PrintButton />
            <Link href={`/compare`} className="btn-secondary text-xs px-3 py-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Compare
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 print:py-4 print:space-y-6">

        {/* ── Report Cover ───────────────────────────────────────── */}
        <div className="bg-gradient-to-br from-brand-700 to-brand-900 rounded-2xl p-8 text-white print:rounded-none">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-brand-300 text-sm font-medium mb-1">BUYER ANALYSIS REPORT</p>
              <h1 className="text-2xl sm:text-3xl font-bold mb-2 leading-tight">{address.street}</h1>
              <p className="text-brand-200 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                {address.city}, {address.county} County, {address.state} {address.zip}
              </p>
              <div className="flex flex-wrap gap-3 mt-4 text-sm text-brand-200">
                <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" />{propertyTypeLabel(property.type)}</span>
                <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" />Parcel: {property.parcelId ?? 'N/A'}</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Generated: {new Date().toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex-shrink-0 text-center">
              <ScoreGauge score={riskScore.overallScore} size="lg" />
              <p className="text-xs text-brand-300 mt-1">Investment Score</p>
            </div>
          </div>

          {/* Key metrics row */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-brand-600 pt-5">
            <MetricCell label="Asking Price" value={formatCurrency(property.askingPrice)} />
            <MetricCell label="Fair Market Est." value={formatCurrency(recommendation.fairMarketEstimate)} />
            <MetricCell label="Annual Tax" value={formatCurrency(taxRecord.annualTax)} />
            <MetricCell label="FEMA Zone" value={floodRecord.femaZone} />
          </div>
        </div>

        {/* ── Recommendation ────────────────────────────────────── */}
        <section>
          <SectionTitle number="1" title="Expert Recommendation" />
          <RecommendationBox rec={recommendation} />
        </section>

        {/* ── Property Snapshot ─────────────────────────────────── */}
        <section>
          <SectionTitle number="2" title="Property Snapshot" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card overflow-hidden">
            {property.images[0] && (
              <img src={property.images[0]} alt={address.street} className="w-full h-52 object-cover" />
            )}
            <div className="p-6">
              <p className="text-sm text-gray-700 leading-relaxed mb-4">{property.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <SnapshotRow label="Property Type" value={propertyTypeLabel(property.type)} />
                {property.acreage && <SnapshotRow label="Acreage" value={`${property.acreage} acres`} />}
                {property.sqft && <SnapshotRow label="Living Area" value={`${property.sqft.toLocaleString()} sqft`} />}
                {property.bedrooms && <SnapshotRow label="Bedrooms/Baths" value={`${property.bedrooms} / ${property.bathrooms}`} />}
                {property.yearBuilt && <SnapshotRow label="Year Built" value={String(property.yearBuilt)} />}
                <SnapshotRow label="Zoning" value={property.zoning} />
                <SnapshotRow label="Days on Market" value={`${property.daysOnMarket} days`} />
                <SnapshotRow label="Source" value={property.source} />
                <SnapshotRow label="HOA" value={property.hoa ? `$${property.hoaFee}/mo` : 'None'} />
                <SnapshotRow label="Road Frontage" value={property.roadFrontage ? 'Yes – deeded' : 'Easement only'} />
                <SnapshotRow label="Road Type" value={property.roadType ?? 'Unknown'} />
              </div>
            </div>
          </div>
        </section>

        {/* ── Map Placeholder ───────────────────────────────────── */}
        <section>
          <SectionTitle number="3" title="Location Map" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card overflow-hidden">
            <div className="h-48 bg-gradient-to-br from-brand-50 to-brand-100 flex flex-col items-center justify-center text-brand-400">
              <MapPin className="w-10 h-10 mb-2" />
              <p className="text-sm font-medium">
                {property.coordinates.lat.toFixed(4)}°N, {Math.abs(property.coordinates.lng).toFixed(4)}°W
              </p>
              <p className="text-xs mt-1 text-brand-300">{address.city}, {address.county} County, {address.state}</p>
              <p className="text-xs mt-3 text-brand-300">
                Google Maps integration requires API key (configured separately)
              </p>
            </div>
            <div className="p-4 border-t border-gray-50 text-xs text-gray-500">
              Coordinates: {property.coordinates.lat}, {property.coordinates.lng} ·{' '}
              <a href={`https://maps.google.com/?q=${property.coordinates.lat},${property.coordinates.lng}`}
                target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:underline">
                Open in Google Maps
              </a>
            </div>
          </div>
        </section>

        {/* ── Score Breakdown ───────────────────────────────────── */}
        <section>
          <SectionTitle number="4" title="Investment Score Breakdown" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6 space-y-4">
            <div className="flex items-center gap-6">
              <ScoreGauge score={riskScore.overallScore} size="md" />
              <div className="flex-1">
                <p className="text-sm text-gray-600">
                  Weighted across 7 categories. Score reflects risk-adjusted investment value
                  based on price, flood risk, taxes, growth, buildability, resale appeal, and location.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {Object.entries(riskScore.breakdown).map(([key, val]) => (
                <ScoreBar
                  key={key}
                  label={LABEL_MAP[key] ?? key}
                  score={val}
                  weight={(SCORE_WEIGHTS as Record<string, number>)[key] ?? 0}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ── Flood & Environmental ─────────────────────────────── */}
        <section>
          <SectionTitle number="5" title="Flood & Environmental Risk" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6">
            <FloodSection flood={floodRecord} />
          </div>
        </section>

        {/* ── Tax Summary ───────────────────────────────────────── */}
        <section>
          <SectionTitle number="6" title="Property Tax Summary" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6">
            <TaxSection tax={taxRecord} state={property.address.state} />
          </div>
        </section>

        {/* ── Comparable Sales ──────────────────────────────────── */}
        <section>
          <SectionTitle number="7" title="Comparable Listings" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6">
            <CompsSection comps={comparables} subject={property} />
          </div>
        </section>

        {/* ── Risk Factors ──────────────────────────────────────── */}
        <section>
          <SectionTitle number="8" title="Risk Factor Analysis" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6">
            <RiskPanel factors={riskScore.riskFactors} />
          </div>
        </section>

        {/* ── Pros & Cons ───────────────────────────────────────── */}
        <section>
          <SectionTitle number="9" title="Pros & Cons Summary" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-xl border border-green-100 p-5">
              <h4 className="text-sm font-semibold text-green-800 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Strengths
              </h4>
              <ul className="space-y-2">
                {riskScore.pros.map((p, i) => (
                  <li key={i} className="text-sm text-green-800 flex items-start gap-2">
                    <span className="flex-shrink-0 mt-0.5">✓</span>{p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-red-50 rounded-xl border border-red-100 p-5">
              <h4 className="text-sm font-semibold text-red-800 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Concerns
              </h4>
              <ul className="space-y-2">
                {riskScore.cons.map((c, i) => (
                  <li key={i} className="text-sm text-red-800 flex items-start gap-2">
                    <span className="flex-shrink-0 mt-0.5">⚠</span>{c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Investment Outlook ────────────────────────────────── */}
        <section>
          <SectionTitle number="10" title="Investment Outlook" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6">
            <p className="text-sm text-gray-700 leading-relaxed mb-4">{recommendation.investmentOutlook}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <InfoBox label="Best Use Case" value={recommendation.bestUseCase} />
              <InfoBox label="Time Horizon" value={recommendation.timeHorizon} />
              <InfoBox label="Negotiation" value={recommendation.negotiationNotes} small />
            </div>
          </div>
        </section>

        {/* ── Hidden Risks ──────────────────────────────────────── */}
        <section>
          <SectionTitle number="11" title="Hidden Risks to Verify" />
          <div className="bg-amber-50 rounded-xl border border-amber-200 p-5">
            <ul className="space-y-2">
              {recommendation.hiddenRisks.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Data Sources ──────────────────────────────────────── */}
        <section>
          <SectionTitle number="12" title="Data Sources" />
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dataSourceNotes.map((note, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${
                    note.dataType === 'live' ? 'bg-green-500' :
                    note.dataType === 'user_provided' ? 'bg-blue-500' : 'bg-yellow-500'
                  }`} />
                  <div>
                    <span className="font-semibold text-gray-700">{note.source}</span>
                    <span className="text-gray-400"> ({note.dataType.replace('_', ' ')})</span>
                    <span className="block text-gray-500">{note.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Disclaimer ────────────────────────────────────────── */}
        <section className="bg-gray-100 rounded-xl p-5 border border-gray-200">
          <div className="flex items-start gap-2">
            <Shield className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1">Legal Disclaimer</p>
              <p className="text-xs text-gray-500 leading-relaxed">
                This report provides educational and investment-support insights only. It does not constitute
                legal, tax, lending, survey, title, environmental, or engineering advice. All data shown is
                simulated or estimated for educational purposes and may not reflect actual property conditions,
                current market values, or official government records. Always consult licensed real estate
                professionals, attorneys, surveyors, inspectors, title companies, and county offices before
                making any real estate purchase decision. Final legal, title, and property verification is
                required before closing.
              </p>
            </div>
          </div>
        </section>

        {/* ── Print footer ──────────────────────────────────────── */}
        <div className="text-center text-xs text-gray-400 pb-4">
          Land &amp; Property Advisor FL/NC · Educational Use Only · {new Date().toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
        {number}
      </span>
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
    </div>
  );
}

function MetricCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="text-brand-300 text-xs mb-1">{label}</p>
      <p className="text-white font-bold text-sm">{value}</p>
    </div>
  );
}

function SnapshotRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-lg px-3 py-2">
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  );
}

function InfoBox({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`font-medium text-gray-800 ${small ? 'text-xs' : 'text-sm'}`}>{value}</p>
    </div>
  );
}
