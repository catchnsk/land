'use client';

import { useState } from 'react';
import type { Metadata } from 'next';
import { Send, CheckCircle, MapPin, Mail, MessageSquare, Lightbulb } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '', email: '', role: '', message: '', propertyUrl: '',
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // In production: send to API endpoint / CRM
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="page-container flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
          <p className="text-gray-500 mb-6">
            Your message has been received. We'll be in touch shortly.
          </p>
          <a href="/" className="btn-primary">Back to Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="section-title">Contact &amp; Feedback</h1>
          <p className="section-subtitle">
            Questions, feature requests, partnership inquiries, or feedback on your analysis?
            We'd love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Full Name *</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Your name"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email *</label>
                  <input
                    required
                    type="email"
                    className="input-field"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">I am a…</label>
                <select
                  className="input-field"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                >
                  <option value="">Select your role</option>
                  <option>First-time homebuyer</option>
                  <option>Land investor</option>
                  <option>Out-of-state buyer</option>
                  <option>Real estate agent/broker</option>
                  <option>Property developer</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Property URL (optional)
                </label>
                <input
                  className="input-field"
                  placeholder="Zillow / Land.com / Realtor.com listing URL"
                  value={form.propertyUrl}
                  onChange={e => setForm({ ...form, propertyUrl: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Message *</label>
                <textarea
                  required
                  className="input-field min-h-[120px] resize-y"
                  placeholder="Your question, feedback, or request…"
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <button type="submit" className="btn-primary w-full py-3">
                <Send className="w-4 h-4" />
                Send Message
              </button>

              <p className="text-xs text-gray-400 text-center">
                We typically respond within 1–2 business days.
              </p>
            </form>
          </div>

          {/* Info sidebar */}
          <div className="space-y-4">
            <div className="bg-brand-50 rounded-xl border border-brand-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-semibold text-brand-800">Before You Write</h3>
              </div>
              <ul className="space-y-2 text-xs text-brand-700">
                <li className="flex items-start gap-1.5">
                  <span className="mt-0.5">•</span>
                  Check the <a href="/about" className="font-medium underline">Methodology page</a> for scoring and data source details
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="mt-0.5">•</span>
                  Try the <a href="/analyze" className="font-medium underline">analysis tool</a> with a sample property first
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="mt-0.5">•</span>
                  For legal/title/inspection questions, please consult licensed professionals in FL or NC
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-card p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-700">Common Requests</h3>
              {[
                { icon: <MessageSquare className="w-4 h-4" />, text: 'Custom property analysis' },
                { icon: <MapPin className="w-4 h-4" />, text: 'Add a new FL/NC county' },
                { icon: <Mail className="w-4 h-4" />, text: 'API integration partnership' },
                { icon: <CheckCircle className="w-4 h-4" />, text: 'Upgrade to premium features' },
              ].map(item => (
                <div key={item.text} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-brand-400">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>

            <div className="bg-amber-50 rounded-xl border border-amber-100 p-4">
              <p className="text-xs text-amber-700 leading-relaxed">
                <strong>Disclaimer:</strong> This is an educational tool. We do not provide legal,
                tax, financial, or real estate brokerage services. Always work with licensed professionals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
