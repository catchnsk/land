'use client';

import { useState, useEffect } from 'react';
import {
  Search, Link2, Home, ArrowRight, Loader2, Info,
  AlertCircle, CheckCircle2, ExternalLink, ChevronDown, ChevronUp,
} from 'lucide-react';
import { analysisRegistry } from '@/data/mockProperties';
import type { PropertyAnalysis, StateCode, PropertyType, ListingSource } from '@/types';
import { parseInput } from '@/lib/services/inputParser';
import { buildDynamicAnalysis, type UserPropertyInput } from '@/lib/engines/dynamicAnalysis';
import { usePropertyStore } from '@/lib/store/propertyStore';
import PropertyHeroCard from '@/components/property/PropertyHeroCard';
import RecommendationBox from '@/components/analysis/RecommendationBox';
import OverviewSection from '@/components/analysis/OverviewSection';
import PricingSection from '@/components/analysis/PricingSection';
import FloodSection from '@/components/analysis/FloodSection';
import TaxSection from '@/components/analysis/TaxSection';
import CompsSection from '@/components/analysis/CompsSection';
import RiskPanel from '@/components/analysis/RiskPanel';
import ScoreBreakdownPanel from '@/components/analysis/ScoreBreakdownPanel';
import DataSourceBanner from '@/components/ui/DataSourceBanner';
import FavoriteButton from '@/components/ui/FavoriteButton';

type Tab = 'overview' | 'pricing' | 'risk' | 'taxes' | 'flood' | 'comps' | 'recommendation';

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',       label: 'Overview' },
  { key: 'pricing',        label: 'Pricing' },
  { key: 'risk',           label: 'Risk Score' },
  { key: 'taxes',          label: 'Taxes' },
  { key: 'flood',          label: 'Flood & Env' },
  { key: 'comps',          label: 'Comps' },
  { key: 'recommendation', label: 'Recommendation' },
];

const SOURCE_LABELS: Record<string, string> = {
  zillow: 'Zillow', land_com: 'Land.com', realtor: 'Realtor.com',
  redfin: 'Redfin', homes_com: 'Homes.com', agent: 'Agent Listing', manual: 'Manual',
};

interface ConfirmForm {
  street: string; city: string; county: string;
  state: StateCode; zip: string;
  askingPrice: string; acreage: string; sqft: string;
  bedrooms: string; bathrooms: string; yearBuilt: string;
  propertyType: PropertyType;
  hoa: boolean; hoaFee: string; cddfee: string;
  daysOnMarket: string;
  hasElectric: boolean; hasWater: boolean; hasSewer: boolean;
  hasWell: boolean; hasSeptic: boolean;
  hasRoadFrontage: boolean;
  description: string;
}

const EMPTY_FORM: ConfirmForm = {
  street: '', city: '', county: '', state: 'FL', zip: '',
  askingPrice: '', acreage: '', sqft: '', bedrooms: '', bathrooms: '', yearBuilt: '',
  propertyType: 'residential',
  hoa: false, hoaFee: '', cddfee: '',
  daysOnMarket: '',
  hasElectric: true, hasWater: true, hasSewer: true,
  hasWell: false, hasSeptic: false,
  hasRoadFrontage: true,
  description: '',
};

export default function AnalyzePage() {
  const { addToHistory } = usePropertyStore();

  const [inputValue, setInputValue]       = useState('');
  const [loading, setLoading]             = useState(false);
  const [analysis, setAnalysis]           = useState<PropertyAnalysis | null>(null);
  const [activeTab, setActiveTab]         = useState<Tab>('recommendation');

  // URL-parsed state
  const [parsedSource, setParsedSource]   = useState<string>('');
  const [parsedUrl, setParsedUrl]         = useState<string>('');
  const [showConfirmForm, setShowConfirmForm] = useState(false);
  const [showUtilities, setShowUtilities] = useState(false);

  const [form, setForm]                   = useState<ConfirmForm>(EMPTY_FORM);

  // Restore analysis from sessionStorage when arriving from History/Favorites
  useEffect(() => {
    const raw = sessionStorage.getItem('lpa_reopen');
    if (raw) {
      try {
        const restored = JSON.parse(raw) as PropertyAnalysis;
        setAnalysis(restored);
        setActiveTab('recommendation');
      } catch {}
      sessionStorage.removeItem('lpa_reopen');
    }
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────────────

  function applyAnalysis(a: PropertyAnalysis, sourceUrl?: string) {
    setAnalysis(a);
    setActiveTab('recommendation');
    setShowConfirmForm(false);
    setLoading(false);
    // Auto-save to history
    addToHistory(a, sourceUrl);
  }

  function runDynamicAnalysis(f: ConfirmForm, source: ListingSource, url?: string) {
    if (!f.askingPrice || !f.street) return;
    setLoading(true);
    const sourceUrl = url;
    setTimeout(() => {
      const input: UserPropertyInput = {
        street:      f.street,
        city:        f.city,
        county:      f.county,
        state:       f.state,
        zip:         f.zip,
        askingPrice: parseFloat(f.askingPrice.replace(/[,$]/g, '')),
        propertyType: f.propertyType,
        acreage:     f.acreage    ? parseFloat(f.acreage)    : undefined,
        sqft:        f.sqft       ? parseInt(f.sqft)          : undefined,
        bedrooms:    f.bedrooms   ? parseInt(f.bedrooms)      : undefined,
        bathrooms:   f.bathrooms  ? parseFloat(f.bathrooms)   : undefined,
        yearBuilt:   f.yearBuilt  ? parseInt(f.yearBuilt)     : undefined,
        hoa:         f.hoa,
        hoaFee:      f.hoaFee     ? parseFloat(f.hoaFee)     : undefined,
        cddfee:      f.cddfee     ? parseFloat(f.cddfee)     : undefined,
        daysOnMarket: f.daysOnMarket ? parseInt(f.daysOnMarket) : undefined,
        hasElectric: f.hasElectric,
        hasWater:    f.hasWater,
        hasSewer:    f.hasSewer,
        hasWell:     f.hasWell,
        hasSeptic:   f.hasSeptic,
        hasRoadFrontage: f.hasRoadFrontage,
        description: f.description || undefined,
        source,
        listingUrl: url,
      };
      applyAnalysis(buildDynamicAnalysis(input), sourceUrl);
    }, 800);
  }

  // ── URL Search ────────────────────────────────────────────────────────────

  function handleSearch() {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const parsed = parseInput(trimmed);
    setLoading(true);

    // Small delay to show spinner
    setTimeout(() => {
      setLoading(false);

      if (parsed.type === 'url') {
        // We parsed the URL – show confirmation form with pre-filled address
        const addr = parsed.address ?? {};
        setParsedSource(SOURCE_LABELS[parsed.sourceDetected ?? ''] ?? parsed.sourceDetected ?? 'Listing site');
        setParsedUrl(trimmed);
        setForm({
          ...EMPTY_FORM,
          street:  addr.street ?? '',
          city:    addr.city   ?? '',
          state:   addr.state  ?? 'FL',
          zip:     addr.zip    ?? '',
          county:  '',
        });
        setShowConfirmForm(true);
        setAnalysis(null);
        return;
      }

      if (parsed.type === 'address' || parsed.type === 'manual') {
        const addr = parsed.address ?? {};
        setParsedSource('Manual Entry');
        setParsedUrl('');
        setForm({
          ...EMPTY_FORM,
          street: addr.street ?? trimmed,
          city:   addr.city   ?? '',
          state:  addr.state  ?? 'FL',
          zip:    addr.zip    ?? '',
        });
        setShowConfirmForm(true);
        setAnalysis(null);
        return;
      }

      // Parcel ID or unknown – show form
      setForm({ ...EMPTY_FORM });
      setShowConfirmForm(true);
      setAnalysis(null);
    }, 600);
  }

  // ── Sample loader ─────────────────────────────────────────────────────────

  function handleSampleLoad(id: string) {
    setLoading(true);
    setShowConfirmForm(false);
    setTimeout(() => applyAnalysis(analysisRegistry[id]), 500);
  }

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="page-container space-y-8">
      <div>
        <h1 className="section-title">Analyze a Property</h1>
        <p className="section-subtitle">
          Paste a listing URL (Zillow, Land.com, Realtor, Redfin) or enter an address.
          We extract what's in the URL, then you confirm the details before running the analysis.
        </p>
      </div>

      {/* ── Search input ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 space-y-4">
        <div>
          <label className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
            <Link2 className="w-4 h-4 text-brand-500" />
            Paste a Listing URL or Enter an Address
          </label>
          <div className="flex gap-2">
            <input
              className="input-field flex-1"
              placeholder="https://www.zillow.com/homedetails/… or 123 Oak St, Ocala, FL 34480"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} disabled={loading} className="btn-primary px-6 flex-shrink-0">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              {loading ? 'Parsing…' : 'Analyze'}
            </button>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {['Zillow', 'Land.com', 'Realtor.com', 'Redfin', 'Raw Address', 'Parcel ID'].map(s => (
              <span key={s} className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">{s}</span>
            ))}
          </div>
        </div>

        {/* How URL parsing works */}
        <div className="flex items-start gap-2 bg-blue-50 rounded-lg border border-blue-100 px-3 py-2.5">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 leading-relaxed">
            <strong>How it works:</strong> We extract the address from the URL slug (e.g. Zillow encodes
            it as <code className="bg-blue-100 px-1 rounded">7180-Highway-90-Live-Oak-FL-32060</code>).
            Live listing data (price, beds, etc.) must be entered manually since direct API access
            requires a Zillow/Realtor partner agreement. Flood zone and tax data are estimated from
            county defaults — verify with official sources.
          </p>
        </div>

        {/* Samples */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Or load a sample property</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.values(analysisRegistry).map(a => (
              <button
                key={a.property.id}
                onClick={() => handleSampleLoad(a.property.id)}
                className="px-3 py-2 text-left text-xs border border-gray-200 rounded-lg hover:bg-brand-50 hover:border-brand-200 hover:text-brand-700 transition-colors"
              >
                <span className="block font-semibold text-gray-800">
                  {a.property.address.city}, {a.property.address.state}
                </span>
                <span className="text-gray-400">
                  {a.property.type === 'vacant_land' ? 'Land' : 'Residential'} ·{' '}
                  {a.property.acreage ? `${a.property.acreage}ac` : `${a.property.sqft?.toLocaleString()}sqft`}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-3" />
          <p className="text-gray-600 font-medium">Parsing property info…</p>
          <p className="text-sm text-gray-400 mt-1">Extracting address from URL</p>
        </div>
      )}

      {/* ── Confirmation / Detail Form ─────────────────────────────────────── */}
      {showConfirmForm && !loading && (
        <div className="bg-white rounded-2xl border border-brand-200 shadow-card overflow-hidden animate-slide-up">
          {/* Form header */}
          <div className="bg-brand-600 px-6 py-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-300 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold">
                {parsedSource
                  ? `Address extracted from ${parsedSource} URL`
                  : 'Enter Property Details'}
              </p>
              {parsedUrl && (
                <p className="text-brand-200 text-xs mt-0.5 truncate">
                  Source: <a href={parsedUrl} target="_blank" rel="noopener noreferrer"
                    className="underline hover:text-white flex-shrink-0 inline-flex items-center gap-1">
                    {parsedUrl.slice(0, 70)}{parsedUrl.length > 70 ? '…' : ''}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              )}
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Note about why manual input is needed */}
            {parsedSource && parsedSource !== 'Manual Entry' && (
              <div className="flex items-start gap-2 bg-amber-50 rounded-lg border border-amber-200 px-3 py-2.5 text-xs text-amber-800">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                <span>
                  We extracted the address from the {parsedSource} URL.
                  <strong> Price, beds, baths, and acreage are not in the URL</strong> — please fill them in
                  from the listing page. Flood zone and taxes will be estimated from county data.
                </span>
              </div>
            )}

            {/* Address row */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Address</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="form-label">Street Address *</label>
                  <input className="input-field" placeholder="7180 Highway 90"
                    value={form.street} onChange={e => setForm({ ...form, street: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">City *</label>
                  <input className="input-field" placeholder="Live Oak"
                    value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">County</label>
                  <input className="input-field" placeholder="Suwannee (auto-detected from ZIP if left blank)"
                    value={form.county} onChange={e => setForm({ ...form, county: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">State *</label>
                  <select className="input-field" value={form.state}
                    onChange={e => setForm({ ...form, state: e.target.value as StateCode })}>
                    <option value="FL">Florida (FL)</option>
                    <option value="NC">North Carolina (NC)</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">ZIP Code</label>
                  <input className="input-field" placeholder="32060"
                    value={form.zip} onChange={e => setForm({ ...form, zip: e.target.value })} />
                </div>
              </div>
            </div>

            {/* Pricing & type */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Listing Details</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="form-label">Asking Price ($) *</label>
                  <input type="text" className="input-field" placeholder="185,000"
                    value={form.askingPrice}
                    onChange={e => setForm({ ...form, askingPrice: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Property Type *</label>
                  <select className="input-field" value={form.propertyType}
                    onChange={e => setForm({ ...form, propertyType: e.target.value as PropertyType })}>
                    <option value="residential">Residential / Home</option>
                    <option value="vacant_land">Vacant Land</option>
                    <option value="agricultural">Agricultural</option>
                    <option value="commercial">Commercial</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Days on Market</label>
                  <input type="number" className="input-field" placeholder="45"
                    value={form.daysOnMarket}
                    onChange={e => setForm({ ...form, daysOnMarket: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Year Built</label>
                  <input type="number" className="input-field" placeholder="2005"
                    value={form.yearBuilt}
                    onChange={e => setForm({ ...form, yearBuilt: e.target.value })} />
                </div>
              </div>
            </div>

            {/* Size */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Size</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="form-label">Acreage (land)</label>
                  <input type="number" step="0.1" className="input-field" placeholder="5.0"
                    value={form.acreage} onChange={e => setForm({ ...form, acreage: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Sq Ft (home)</label>
                  <input type="number" className="input-field" placeholder="1850"
                    value={form.sqft} onChange={e => setForm({ ...form, sqft: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Bedrooms</label>
                  <input type="number" className="input-field" placeholder="3"
                    value={form.bedrooms} onChange={e => setForm({ ...form, bedrooms: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Bathrooms</label>
                  <input type="number" step="0.5" className="input-field" placeholder="2"
                    value={form.bathrooms} onChange={e => setForm({ ...form, bathrooms: e.target.value })} />
                </div>
              </div>
            </div>

            {/* HOA */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">HOA / Fees</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="flex items-center gap-2 pt-5">
                  <input type="checkbox" id="hoa" checked={form.hoa}
                    onChange={e => setForm({ ...form, hoa: e.target.checked })} className="w-4 h-4 accent-brand-600" />
                  <label htmlFor="hoa" className="text-sm text-gray-700 font-medium">Has HOA</label>
                </div>
                {form.hoa && (
                  <>
                    <div>
                      <label className="form-label">HOA Fee ($/mo)</label>
                      <input type="number" className="input-field" placeholder="200"
                        value={form.hoaFee} onChange={e => setForm({ ...form, hoaFee: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">CDD Fee ($/yr, FL)</label>
                      <input type="number" className="input-field" placeholder="1200"
                        value={form.cddfee} onChange={e => setForm({ ...form, cddfee: e.target.value })} />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Utilities accordion */}
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowUtilities(!showUtilities)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-sm font-medium text-gray-700"
              >
                <span>Utilities &amp; Access (optional)</span>
                {showUtilities ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showUtilities && (
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'hasElectric',     label: 'Electric at site' },
                      { key: 'hasWater',         label: 'Public water' },
                      { key: 'hasSewer',         label: 'Sewer / septic' },
                      { key: 'hasWell',          label: 'Well available' },
                      { key: 'hasRoadFrontage',  label: 'Deeded road frontage' },
                    ] as Array<{ key: keyof ConfirmForm; label: string }>
                  ).map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form[key] as boolean}
                        onChange={e => setForm({ ...form, [key]: e.target.checked })}
                        className="w-4 h-4 accent-brand-600"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="form-label">Listing Description (paste from site — optional)</label>
              <textarea
                className="input-field min-h-[80px] resize-y"
                placeholder="Paste the property description from Zillow/Land.com here for better analysis context…"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => runDynamicAnalysis(form, (parsedSource.toLowerCase().replace('.', '_').replace(' ', '_') as ListingSource) || 'manual', parsedUrl || undefined)}
                disabled={!form.street || !form.askingPrice}
                className="btn-primary flex-1 py-3 text-base"
              >
                {loading
                  ? <><Loader2 className="w-4 h-4 animate-spin" />Running Analysis…</>
                  : <><Search className="w-4 h-4" />Run Full Analysis</>}
              </button>
              <button onClick={() => setShowConfirmForm(false)} className="btn-secondary px-4">
                Cancel
              </button>
            </div>
            <p className="text-xs text-gray-400 text-center">
              Street address and asking price are required. All other fields improve accuracy.
            </p>
          </div>
        </div>
      )}

      {/* ── Results ─────────────────────────────────────────────────────────── */}
      {analysis && !loading && !showConfirmForm && (
        <div className="space-y-6 animate-slide-up">
          <PropertyHeroCard property={analysis.property} score={analysis.riskScore.overallScore} />
          <DataSourceBanner notes={analysis.dataSourceNotes} />

          <div className="bg-white rounded-xl border border-gray-100 shadow-card overflow-hidden">
            <div className="flex overflow-x-auto border-b border-gray-100 px-4 pt-3 gap-1">
              {TABS.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`tab-btn flex-shrink-0 mb-3 ${activeTab === tab.key ? 'tab-btn-active' : 'tab-btn-inactive'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === 'overview' && (
                <OverviewSection property={analysis.property} flood={analysis.floodRecord} />
              )}
              {activeTab === 'pricing' && (
                <PricingSection property={analysis.property} rec={analysis.recommendation} />
              )}
              {activeTab === 'risk' && (
                <div className="space-y-6">
                  <ScoreBreakdownPanel riskScore={analysis.riskScore} />
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Individual Risk Factors</h4>
                    <RiskPanel factors={analysis.riskScore.riskFactors} />
                  </div>
                </div>
              )}
              {activeTab === 'taxes' && (
                <TaxSection tax={analysis.taxRecord} state={analysis.property.address.state} />
              )}
              {activeTab === 'flood' && (
                <FloodSection flood={analysis.floodRecord} />
              )}
              {activeTab === 'comps' && (
                <CompsSection comps={analysis.comparables} subject={analysis.property} />
              )}
              {activeTab === 'recommendation' && (
                <RecommendationBox rec={analysis.recommendation} />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <FavoriteButton analysis={analysis} />
            <button
              onClick={() => { setShowConfirmForm(true); setAnalysis(null); }}
              className="btn-secondary"
            >
              Edit Details &amp; Re-run
            </button>
            <a href="/compare" className="btn-secondary">Compare with Another</a>
            <a href="/history" className="btn-secondary">View History</a>
          </div>
        </div>
      )}
    </div>
  );
}
