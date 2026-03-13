# Land & Property Advisor – FL / NC

A production-ready smart real estate advisory website for buyers in Florida and North Carolina.
Acts as an expert real estate agent + investment analyst — evaluating listings from multiple sources
against flood data, county taxes, zoning, risk factors, and comparable sales.

---

## Quick Start

```bash
npm install
npm run dev
# → http://localhost:3000
```

```bash
npm run build    # production build
npm run start    # serve production build
npm run type-check  # TypeScript validation
```

---

## Project Structure

```
land/
├── app/                        # Next.js 14 App Router pages
│   ├── page.tsx                # Home page
│   ├── analyze/page.tsx        # Property analysis (search + tabbed results)
│   ├── compare/page.tsx        # Side-by-side comparison (up to 5 properties)
│   ├── report/[id]/page.tsx    # Full printable buyer report
│   ├── about/page.tsx          # Methodology & data sources
│   ├── contact/page.tsx        # Lead capture form
│   ├── layout.tsx              # Root layout (Header + Footer)
│   └── globals.css             # Tailwind + custom styles
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # Sticky nav with mobile menu
│   │   └── Footer.tsx          # Footer with legal disclaimer
│   ├── ui/
│   │   ├── Badge.tsx           # Colored risk/status badges
│   │   ├── Card.tsx            # Card + CardHeader components
│   │   ├── ScoreGauge.tsx      # SVG radial gauge + ScoreBar
│   │   ├── DataSourceBanner.tsx  # Live/estimated/user-provided tags
│   │   └── PrintButton.tsx     # Client component for print action
│   ├── property/
│   │   ├── PropertyHeroCard.tsx  # Full hero with image, stats, badges
│   │   └── PropertyCard.tsx      # Compact card for grids
│   ├── analysis/
│   │   ├── RecommendationBox.tsx   # Strong Buy → Avoid box
│   │   ├── OverviewSection.tsx     # Description, utilities, access, schools
│   │   ├── PricingSection.tsx      # Price history, offer range, outlook
│   │   ├── FloodSection.tsx        # FEMA zone, hurricane, wildfire tiles
│   │   ├── TaxSection.tsx          # Tax history bars, exemptions
│   │   ├── CompsSection.tsx        # Comparable sales table
│   │   ├── RiskPanel.tsx           # Risk factor cards (High/Medium/Low)
│   │   └── ScoreBreakdownPanel.tsx # Gauge + 7-category breakdown bars
│   └── comparison/
│       └── ComparisonTable.tsx     # Multi-property side-by-side table
│
├── lib/
│   ├── engines/
│   │   ├── scoringEngine.ts        # 7-category weighted 0–100 scorer
│   │   └── recommendationEngine.ts # Strong Buy → Avoid + offer range
│   ├── services/                   # Placeholder adapters (plug in live APIs)
│   │   ├── zillowService.ts
│   │   ├── floodZoneService.ts
│   │   ├── countyTaxService.ts
│   │   ├── compsService.ts
│   │   └── inputParser.ts          # URL / address / parcel ID parser
│   └── utils.ts                    # Formatters, color helpers, cn()
│
├── data/
│   └── mockProperties.ts           # 4 sample properties + full analysis objects
│
├── types/
│   └── index.ts                    # All TypeScript interfaces + SCORE_WEIGHTS
│
├── tailwind.config.js              # Brand navy + gold palette
├── next.config.js
├── tsconfig.json
└── package.json
```

---

## Sample Properties

| ID | Location | Type | Asking Price | Score | Recommendation |
|---|---|---|---|---|---|
| `fl-001` | Ocala, Marion County FL | Vacant Land – 5 acres | $45,000 | ~72 | Buy with Caution |
| `fl-002` | Venice, Sarasota County FL | Residential 3/2 – 1,870 sqft | $389,000 | ~54 | Only Buy Below Target |
| `nc-001` | Hendersonville, Henderson County NC | Vacant Land – 10.3 acres | $89,000 | ~62 | Buy with Caution |
| `nc-002` | Cary, Wake County NC | Residential 4/3 – 2,440 sqft | $525,000 | ~82 | Strong Buy |

Preview any report:
- [http://localhost:3000/report/fl-001](http://localhost:3000/report/fl-001) — FL Land
- [http://localhost:3000/report/fl-002](http://localhost:3000/report/fl-002) — FL Home
- [http://localhost:3000/report/nc-001](http://localhost:3000/report/nc-001) — NC Land
- [http://localhost:3000/report/nc-002](http://localhost:3000/report/nc-002) — NC Home

---

## Scoring Model

| Category | Weight | What it measures |
|---|---|---|
| Price vs. Comparables | 20% | Asking $/acre or $/sqft vs recent comps |
| Flood & Environmental | 20% | FEMA zone, hurricane, wildfire, wetlands, insurance cost |
| Taxes & Carrying Cost | 10% | Effective tax rate + HOA/CDD fee burden |
| Growth Potential | 15% | County employment, population, infrastructure trends |
| Buildability & Utilities | 15% | Utility availability, road frontage, zoning constraints |
| Resale / Rental Appeal | 10% | Schools, market depth, flood impact on liquidity |
| Location Desirability | 10% | Schools, walk score, amenities, state lifestyle |

**Score → Recommendation:**
- 80–100 → Strong Buy
- 65–79  → Buy with Caution
- 50–64  → Only Buy Below Target Price
- 35–49  → Speculative Buy
- 0–34   → Avoid

---

## Connecting Live Data (Production Readiness)

Each service adapter has a clear interface. Set environment variables in `.env.local`:

```env
# Zillow Bridge API (official partner)
ZILLOW_API_KEY=your_key

# FEMA NFHL (free)
FEMA_API_BASE=https://hazards.fema.gov/arcgis/rest/services

# County property appraiser URLs (FL/NC specific)
MARION_PA_URL=https://mcpafl.org
SARASOTA_PA_URL=https://sc-pa.com

# ATTOM / CoreLogic (comps & tax records)
ATTOM_API_KEY=your_key

# First Street Foundation (flood risk)
FIRST_STREET_API_KEY=your_key
```

Then update each service in `lib/services/` to call the live API instead of returning `null`.

---

## Pages

| Route | Description |
|---|---|
| `/` | Hero, feature cards, sample properties grid |
| `/analyze` | URL/address input + 7-tab analysis results |
| `/compare` | Select 2–5 properties for side-by-side comparison |
| `/report/[id]` | Full printable 12-section buyer report |
| `/about` | Scoring methodology, data sources, state-specific intelligence |
| `/contact` | Lead capture form |

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (custom brand navy + gold palette)
- **Icons:** Lucide React
- **Charts:** Recharts (imported, available for price history)
- **Font:** Inter (via Google Fonts)

---

## Legal Disclaimer

This tool provides educational and investment-support insights only. It does not constitute
legal, tax, lending, survey, title, environmental, or engineering advice. All data shown in
demo mode is simulated. Always consult licensed professionals before making real estate decisions.

---

## Extending to SaaS MVP

Next steps to productize:
1. Connect live API keys (see above)
2. Add user authentication (NextAuth.js)
3. Add saved searches and property watchlist (Supabase / Prisma)
4. Add PDF export (react-pdf or Puppeteer)
5. Add email report delivery (Resend / SendGrid)
6. Add Stripe billing for premium analysis quota
7. Deploy to Vercel (zero config with Next.js)
