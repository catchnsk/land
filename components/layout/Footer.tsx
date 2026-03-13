import Link from 'next/link';
import { MapPin, Shield, FileText, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-900 text-brand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gold-500">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold text-sm">Land &amp; Property Advisor</span>
            </div>
            <p className="text-xs text-brand-400 leading-relaxed">
              Smart real estate advisory for buyers in Florida and North Carolina.
              Powered by data-driven analysis and state-specific intelligence.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Tools</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/analyze" className="hover:text-gold-400 transition-colors">Analyze Property</Link></li>
              <li><Link href="/compare" className="hover:text-gold-400 transition-colors">Compare Properties</Link></li>
              <li><Link href="/report/fl-001" className="hover:text-gold-400 transition-colors">Sample FL Land Report</Link></li>
              <li><Link href="/report/nc-002" className="hover:text-gold-400 transition-colors">Sample NC Home Report</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Information</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-gold-400 transition-colors">Methodology</Link></li>
              <li><Link href="/about#scoring" className="hover:text-gold-400 transition-colors">Scoring Model</Link></li>
              <li><Link href="/about#data" className="hover:text-gold-400 transition-colors">Data Sources</Link></li>
              <li><Link href="/contact" className="hover:text-gold-400 transition-colors">Contact / Feedback</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Legal</h4>
            <div className="flex items-start gap-2 text-xs text-brand-400 leading-relaxed">
              <Shield className="w-4 h-4 flex-shrink-0 mt-0.5 text-brand-500" />
              <p>
                This tool provides educational and investment-support insights, not legal, tax,
                lending, survey, title, or engineering advice. Always consult licensed professionals
                before making real estate decisions.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-brand-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-brand-500">
            © {new Date().getFullYear()} Land &amp; Property Advisor FL/NC. Educational use only.
          </p>
          <p className="text-xs text-brand-500">
            Data shown may be estimated or simulated. Verify all information independently.
          </p>
        </div>
      </div>
    </footer>
  );
}
