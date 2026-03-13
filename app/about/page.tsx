import type { Metadata } from 'next';
import Link from 'next/link';
import { BarChart3, Shield, Database, Scale, Eye, Zap } from 'lucide-react';
import { SCORE_WEIGHTS } from '@/types';

export const metadata: Metadata = {
  title: 'Methodology',
  description: 'How Land & Property Advisor scores, ranks, and recommends FL and NC properties.',
};

const LABEL_MAP: Record<string, string> = {
  priceVsComps:           'Price vs. Comparables',
  floodEnvironmental:     'Flood & Environmental Safety',
  taxesCarryingCost:      'Taxes & Carrying Cost',
  growthPotential:        'Growth Potential',
  buildabilityUtilities:  'Buildability & Utilities',
  resaleRentalAppeal:     'Resale / Rental Appeal',
  locationDesirability:   'Location Desirability',
};

const SCORE_DESCRIPTIONS: Record<string, string> = {
  priceVsComps:           'Compares the asking price per acre (land) or per sq ft (residential) against recent comparable sales in the same market. A lower price vs. comps earns a higher score.',
  floodEnvironmental:     'Evaluates FEMA flood zone, hurricane exposure (critical in FL), wildfire risk (relevant in certain FL/NC areas), wetlands presence, and flood insurance cost burden.',
  taxesCarryingCost:      'Scores the effective property tax rate against state and county averages. Adds penalty for high HOA and CDD fees that increase annual carrying cost.',
  growthPotential:        'Derived from county-level growth indicators: employment trends, population growth, infrastructure investment, and proximity to economic drivers (RTP, Sarasota metro, etc.).',
  buildabilityUtilities:  'For vacant land: penalizes missing utilities, easement-only access, and wetlands coverage. For residential: assumes full buildability score by default.',
  resaleRentalAppeal:     'Combines school ratings, neighborhood demand indicators, flood-risk impact on resale liquidity, and price range market depth.',
  locationDesirability:   'School quality, walk score, nearby amenities, and state-level lifestyle desirability (FL sun belt, NC mountains/RTP).',
};

export default function AboutPage() {
  return (
    <div className="page-container space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="section-title text-4xl">Methodology &amp; Data Sources</h1>
        <p className="section-subtitle text-lg mt-2">
          How we score, rank, and recommend properties in Florida and North Carolina.
          Full transparency into every weight, data source, and recommendation rule.
        </p>
      </div>

      {/* Mission */}
      <div className="bg-brand-600 rounded-2xl p-8 text-white" id="about">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold mb-3">Our Mission</h2>
          <p className="text-brand-200 leading-relaxed">
            We built Land &amp; Property Advisor to level the playing field for buyers — especially
            first-timers and out-of-state buyers — who are navigating the complexity of Florida and
            North Carolina real estate without local expertise. Our engine synthesizes flood risk,
            tax data, comparable sales, zoning, utilities, and state-specific factors into a
            single, transparent, explainable score with a clear recommendation.
          </p>
          <p className="text-brand-300 mt-4 text-sm font-medium">
            Important: This tool provides educational and investment-support insights only — not
            legal, tax, lending, survey, title, or engineering advice.
          </p>
        </div>
      </div>

      {/* Scoring model */}
      <div id="scoring">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <BarChart3 className="w-6 h-6 text-brand-600" />
          Scoring Model (0–100)
        </h2>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <p className="text-gray-600">
              Each property is scored across 7 weighted categories. The weighted average produces
              a final 0–100 score. Category scores use data from flood records, tax records, comp
              analysis, and property details. Every score is fully explainable — no black box.
            </p>
          </div>
          <div className="divide-y divide-gray-50">
            {Object.entries(SCORE_WEIGHTS).map(([key, weight]) => (
              <div key={key} className="px-6 py-4 flex gap-4">
                <div className="w-14 h-14 rounded-xl bg-brand-50 flex-shrink-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-brand-600">{(weight * 100).toFixed(0)}%</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900">{LABEL_MAP[key]}</h4>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{SCORE_DESCRIPTIONS[key]}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-gray-50 px-6 py-4">
            <p className="text-xs text-gray-500">
              Total weight: 100%. Each category scored 0–100. Final score = weighted sum.
              Same methodology applies to both vacant land and residential properties.
            </p>
          </div>
        </div>
      </div>

      {/* Recommendation thresholds */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Recommendation Thresholds</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { range: '80–100', label: 'Strong Buy', color: 'bg-green-50 border-green-200 text-green-800', dot: 'bg-green-500', desc: 'Strong fundamentals, favorable pricing, low risk.' },
            { range: '65–79', label: 'Buy with Caution', color: 'bg-blue-50 border-blue-200 text-blue-800', dot: 'bg-blue-500', desc: 'Good investment with manageable identified risks.' },
            { range: '50–64', label: 'Below Target Price', color: 'bg-yellow-50 border-yellow-200 text-yellow-800', dot: 'bg-yellow-500', desc: 'Only viable at a discount from asking price.' },
            { range: '35–49', label: 'Speculative', color: 'bg-orange-50 border-orange-200 text-orange-800', dot: 'bg-orange-500', desc: 'High risk. Experienced investors only with long horizon.' },
            { range: '0–34', label: 'Avoid', color: 'bg-red-50 border-red-200 text-red-800', dot: 'bg-red-500', desc: 'Risk profile not justified at current pricing.' },
          ].map(item => (
            <div key={item.label} className={`rounded-xl border-2 p-4 ${item.color}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                <span className="text-xs font-bold uppercase tracking-wide">{item.range}</span>
              </div>
              <p className="font-bold text-sm mb-1">{item.label}</p>
              <p className="text-xs opacity-75 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* State-specific intelligence */}
      <div id="state-intel">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Shield className="w-6 h-6 text-brand-600" />
          State-Specific Intelligence
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">🌴 Florida</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              {[
                'FEMA flood zone mapping – critical for coastal and many inland parcels',
                'Hurricane category exposure – zones differentiated by coastal proximity',
                'Homestead exemption ($50,000) and Save-Our-Homes cap',
                'CDD (Community Development District) fee analysis',
                'Wetlands / drainage concerns, especially in SW Florida',
                'Sinkhole risk awareness for central FL counties',
                'FL insurance market hardening – Citizens Property Insurance context',
                'Vacant land buildability given wetland and setback rules',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-brand-400 mt-0.5 flex-shrink-0">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">🏔 North Carolina</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              {[
                'Mountain vs. coastal risk differentiation (slope, erosion, storm flooding)',
                'RTP / Wake County growth corridor premium pricing context',
                'Septic feasibility – perc test requirements for vacant land',
                'Present-Use Value tax program (forestry / agriculture)',
                'Henderson County / mountain land access and terrain considerations',
                'Hurricane Helene impact context for mountain flood corridors',
                'Tornado risk in NC piedmont during severe weather events',
                'NC no estate/inheritance tax – favorable for long-term holds',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-brand-400 mt-0.5 flex-shrink-0">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Data sources */}
      <div id="data">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <Database className="w-6 h-6 text-brand-600" />
          Data Sources
        </h2>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Integrated Adapters (Production-Ready)</h3>
              <div className="space-y-3">
                {[
                  { src: 'FEMA Flood Map Service Center', status: 'Adapter ready', note: 'NFHL REST API' },
                  { src: 'Zillow Bridge API', status: 'Adapter ready', note: 'Requires partner program' },
                  { src: 'County Property Appraiser', status: 'Adapter ready', note: 'FL + NC county sites' },
                  { src: 'RESO WebAPI (MLS comps)', status: 'Adapter ready', note: 'Licensed provider needed' },
                  { src: 'Realtor.com / Land.com', status: 'Adapter ready', note: 'API key required' },
                ].map(item => (
                  <div key={item.src} className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0 mt-1.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{item.src}</p>
                      <p className="text-xs text-gray-400">{item.status} · {item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Current Data Status</h3>
              <div className="space-y-3">
                <DataStatusRow color="bg-yellow-400" label="Flood data" status="Estimated / mock" />
                <DataStatusRow color="bg-yellow-400" label="Tax records" status="Estimated / mock" />
                <DataStatusRow color="bg-yellow-400" label="Comparable sales" status="Estimated / mock" />
                <DataStatusRow color="bg-blue-400" label="Property details" status="User-provided / manual" />
                <DataStatusRow color="bg-yellow-400" label="Risk scores" status="Model-generated estimates" />
              </div>
              <p className="mt-4 text-xs text-gray-400 leading-relaxed">
                All data in demo mode is simulated for educational purposes.
                Connect live API keys in .env.local to activate real data feeds.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Limitations */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
          <Eye className="w-6 h-6 text-brand-600" />
          Limitations &amp; What We Don't Replace
        </h2>
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
          <p className="text-amber-800 mb-4 font-medium">
            This tool is designed to help you ask better questions and evaluate more properties faster.
            It does not replace:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              'A licensed real estate agent or buyer\'s agent',
              'Title search and title insurance',
              'Professional property survey and boundary verification',
              'Home inspection by licensed inspector',
              'Wetland delineation survey',
              'Environmental / Phase I assessment',
              'Percolation (perc) test for septic feasibility',
              'Structural or engineering assessment',
              'Licensed appraiser for formal valuation',
              'Legal advice on contract terms or easements',
              'Mortgage lender underwriting review',
              'Insurance agent quotes for actual coverage',
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-amber-800">
                <Scale className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center py-6">
        <h3 className="text-xl font-bold text-gray-900 mb-3">Ready to Try It?</h3>
        <p className="text-gray-500 mb-5">Analyze a sample property or paste your own URL to get started.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/analyze" className="btn-primary">Analyze a Property</Link>
          <Link href="/compare" className="btn-secondary">Compare Properties</Link>
        </div>
      </div>
    </div>
  );
}

function DataStatusRow({ color, label, status }: { color: string; label: string; status: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${color}`} />
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <span className="text-xs text-gray-400">— {status}</span>
    </div>
  );
}
