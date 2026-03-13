import Link from 'next/link';
import {
  Search, BarChart3, Shield, TrendingUp, MapPin, FileText,
  CheckCircle, ArrowRight, Zap, Star, Award
} from 'lucide-react';
import {
  flVacantLandAnalysis,
  flResidentialAnalysis,
  ncLandAnalysis,
  ncResidentialAnalysis,
} from '@/data/mockProperties';
import PropertyCard from '@/components/property/PropertyCard';

export default function HomePage() {
  const samples = [
    flVacantLandAnalysis,
    flResidentialAnalysis,
    ncLandAnalysis,
    ncResidentialAnalysis,
  ];

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 25% 50%, white 1px, transparent 1px), radial-gradient(circle at 75% 20%, white 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/20 border border-gold-400/30 text-gold-300 text-sm font-medium mb-6">
              <Star className="w-4 h-4" />
              Florida &amp; North Carolina Specialists
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-5">
              Make Smarter Land &amp; Property Decisions in{' '}
              <span className="text-gold-400">Florida and North Carolina</span>
            </h1>

            <p className="text-lg sm:text-xl text-brand-200 leading-relaxed mb-8 max-w-2xl">
              Analyze listings from Zillow, Land.com, Realtor sites, county records, flood zones,
              taxes, and local market risk before you buy. Get an expert recommendation — in minutes.
            </p>

            {/* CTA Row */}
            <div className="flex flex-wrap gap-3">
              <Link href="/analyze" className="btn-gold text-base px-6 py-3">
                <Search className="w-5 h-5" />
                Analyze a Property
              </Link>
              <Link href="/compare" className="btn-secondary text-base px-6 py-3 bg-white/10 border-white/20 text-white hover:bg-white/20">
                <BarChart3 className="w-5 h-5" />
                Compare Properties
              </Link>
              <Link href="/report/fl-001" className="btn-secondary text-base px-6 py-3 bg-transparent border-white/20 text-white hover:bg-white/10">
                <FileText className="w-5 h-5" />
                View Sample Report
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ─────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { label: 'Risk Factors Analyzed', value: '20+' },
              { label: 'Score Categories', value: '7' },
              { label: 'Counties Covered', value: 'FL + NC' },
              { label: 'Data Sources', value: '8+' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-2xl sm:text-3xl font-bold text-brand-600">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle text-lg">Get an expert-level property analysis in 3 steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: <Search className="w-6 h-6" />,
                title: 'Submit Your Property',
                desc: 'Paste a Zillow, Land.com, or Realtor.com URL — or enter the address manually. We also accept parcel IDs and raw listing details.',
              },
              {
                step: '02',
                icon: <Shield className="w-6 h-6" />,
                title: 'Risk &amp; Data Engine',
                desc: 'Our engine cross-checks flood zones, taxes, utilities, zoning, comparable sales, HOA, hurricane risk, and 15+ other factors specific to FL and NC.',
              },
              {
                step: '03',
                icon: <Award className="w-6 h-6" />,
                title: 'Expert Recommendation',
                desc: 'Receive a 0–100 investment score, a Strong Buy–to–Avoid rating, suggested offer range, hidden risks, and a downloadable buyer report.',
              },
            ].map(item => (
              <div key={item.step} className="relative bg-white rounded-2xl p-6 shadow-card border border-gray-100">
                <div className="absolute -top-4 left-6 w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                  {item.step}
                </div>
                <div className="mt-2 mb-4 flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 text-brand-600">
                  {item.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: item.desc }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm font-semibold text-gold-600 uppercase tracking-wider mb-2">
                Comprehensive Analysis
              </p>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Everything a Smart Buyer Needs to Know
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                We built this tool for first-time buyers, land investors, out-of-state buyers,
                and families comparing multiple listings. Every analysis includes state-specific
                intelligence for Florida and North Carolina.
              </p>
              <ul className="space-y-3">
                {[
                  'FEMA flood zone classification & insurance cost estimates',
                  'Hurricane, wildfire, wetlands & environmental risk scoring',
                  'County property tax analysis with exemption guidance',
                  'Comparable sales analysis (comps) with price benchmarking',
                  'Zoning, buildability, utility readiness assessment',
                  'HOA / CDD fee analysis and impact modeling',
                  'Investment score (0–100) with fully explained weights',
                  'Suggested offer range and negotiation guidance',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/analyze" className="btn-primary mt-6">
                Start Your Analysis <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Feature cards */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: <MapPin className="w-5 h-5" />, title: 'FL Specific',   desc: 'Flood, hurricane, CDD, coastal & wetland intelligence for every FL county.' },
                { icon: <TrendingUp className="w-5 h-5" />, title: 'NC Specific', desc: 'Mountain vs. coastal risk, septic, slope, and RTP growth corridor analysis.' },
                { icon: <Shield className="w-5 h-5" />, title: 'Risk Engine',   desc: '20+ risk factors scored with color-coded Low / Caution / High indicators.' },
                { icon: <BarChart3 className="w-5 h-5" />, title: 'Compare Up to 5', desc: 'Side-by-side comparison table with best value, lowest risk, and top growth highlights.' },
                { icon: <Zap className="w-5 h-5" />, title: 'Instant Score',   desc: 'Weighted 7-category scoring model with full score breakdown transparency.' },
                { icon: <FileText className="w-5 h-5" />, title: 'PDF-Ready Report', desc: 'Print-friendly buyer report with all data, maps, comps, and recommendations.' },
              ].map(card => (
                <div key={card.title} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center mb-3">
                    {card.icon}
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-1">{card.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Sample Properties ─────────────────────────────────────────── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Sample Analyses</h2>
              <p className="section-subtitle">Four realistic examples — two FL, two NC</p>
            </div>
            <Link href="/compare" className="btn-secondary hidden sm:flex">
              Compare All 4 <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {samples.map(analysis => (
              <PropertyCard
                key={analysis.property.id}
                property={analysis.property}
                score={analysis.riskScore.overallScore}
                recommendation={analysis.recommendation.recommendation}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Who is this for ───────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">Who This Is For</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { emoji: '🏡', title: 'First-Time Buyers',       desc: 'Navigate the complexity of FL and NC real estate with clear, plain-English analysis and risk scoring.' },
              { emoji: '🌾', title: 'Land Investors',          desc: 'Evaluate vacant parcels for buildability, land banking potential, utility access, and growth corridors.' },
              { emoji: '✈️', title: 'Out-of-State Buyers',     desc: 'Understand local flood zones, insurance markets, and county-specific quirks before you fly out to see a property.' },
              { emoji: '👨‍👩‍👧', title: 'Families',             desc: 'Get school ratings, safety indicators, amenity scores, and long-term appreciation context for primary residence decisions.' },
              { emoji: '📊', title: 'Investment Analysts',     desc: 'Model tax efficiency, cap rates, holding costs, and resale liquidity — all in one place.' },
              { emoji: '🔍', title: 'Multi-Listing Shoppers',  desc: 'Compare 2–5 properties side-by-side to find the best value, lowest risk, and strongest long-term hold.' },
            ].map(item => (
              <div key={item.title} className="flex items-start gap-4 p-5 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-3xl flex-shrink-0">{item.emoji}</span>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-1">{item.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Disclaimer ────────────────────────────────────────────────── */}
      <section className="py-8 bg-amber-50 border-t border-amber-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-amber-800">
            <strong>Educational Use Only:</strong> This tool provides educational and investment-support
            insights, not legal, tax, lending, survey, title, or engineering advice. All data shown
            may be estimated or simulated. Always verify with licensed real estate professionals,
            title companies, surveyors, and county offices before making any real estate decision.
          </p>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-r from-brand-600 to-brand-800 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Analyze Your Next Property?
          </h2>
          <p className="text-brand-200 mb-8 text-lg">
            Paste a URL, enter an address, or fill in the details manually. Get your analysis in seconds.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/analyze" className="btn-gold text-base px-8 py-3">
              <Search className="w-5 h-5" />
              Analyze a Property
            </Link>
            <Link href="/compare" className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20 text-base px-8 py-3">
              <BarChart3 className="w-5 h-5" />
              Compare Properties
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
