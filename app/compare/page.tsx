'use client';

import { useState } from 'react';
import { Plus, X, BarChart3, ArrowRight } from 'lucide-react';
import { analysisRegistry } from '@/data/mockProperties';
import type { PropertyAnalysis } from '@/types';
import ComparisonTable from '@/components/comparison/ComparisonTable';
import PropertyCard from '@/components/property/PropertyCard';

const ALL_ANALYSES = Object.values(analysisRegistry);

export default function ComparePage() {
  const [selected, setSelected] = useState<string[]>(['fl-001', 'nc-002']);

  const analyses: PropertyAnalysis[] = selected
    .map(id => analysisRegistry[id])
    .filter(Boolean);

  function toggle(id: string) {
    if (selected.includes(id)) {
      setSelected(selected.filter(s => s !== id));
    } else if (selected.length < 5) {
      setSelected([...selected, id]);
    }
  }

  return (
    <div className="page-container space-y-8">
      {/* Header */}
      <div>
        <h1 className="section-title">Compare Properties</h1>
        <p className="section-subtitle">
          Select 2–5 properties to compare side-by-side across price, risk, taxes, flood, and investment score.
        </p>
      </div>

      {/* Property selector */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold text-gray-700">
            Select Properties to Compare ({selected.length}/5)
          </p>
          {selected.length > 0 && (
            <button onClick={() => setSelected([])} className="text-xs text-gray-400 hover:text-gray-600">
              Clear all
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ALL_ANALYSES.map(analysis => {
            const isSelected = selected.includes(analysis.property.id);
            return (
              <button
                key={analysis.property.id}
                onClick={() => toggle(analysis.property.id)}
                className={`relative text-left rounded-xl border-2 transition-all overflow-hidden ${
                  isSelected
                    ? 'border-brand-500 shadow-md ring-2 ring-brand-100'
                    : 'border-gray-100 hover:border-brand-200'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 z-10 w-6 h-6 bg-brand-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{selected.indexOf(analysis.property.id) + 1}</span>
                  </div>
                )}
                <div className="h-28 overflow-hidden bg-gray-100">
                  {analysis.property.images[0] && (
                    <img src={analysis.property.images[0]} alt="" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="text-xs font-semibold text-gray-800 truncate">{analysis.property.address.street}</p>
                  <p className="text-xs text-gray-500">{analysis.property.address.city}, {analysis.property.address.state}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-bold text-brand-600">
                      ${analysis.property.askingPrice.toLocaleString()}
                    </span>
                    <span className={`text-xs font-semibold ${
                      analysis.riskScore.overallScore >= 65 ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      {analysis.riskScore.overallScore}/100
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-gray-400">
          {selected.length < 2
            ? `Select ${2 - selected.length} more to enable comparison`
            : `${selected.length} properties selected – comparison table ready below`}
        </p>
      </div>

      {/* Selected property cards */}
      {selected.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Selected Properties</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {analyses.map(a => (
              <div key={a.property.id} className="relative">
                <PropertyCard
                  property={a.property}
                  score={a.riskScore.overallScore}
                  recommendation={a.recommendation.recommendation}
                  showLink={false}
                />
                <button
                  onClick={() => toggle(a.property.id)}
                  className="absolute top-2 left-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center z-10 transition-colors"
                  title="Remove from comparison"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              </div>
            ))}
            {selected.length < 5 && (
              <div className="rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center py-12 text-gray-400 hover:border-brand-300 hover:text-brand-400 transition-colors cursor-pointer"
                onClick={() => document.querySelector<HTMLElement>('[data-selector]')?.scrollIntoView({ behavior: 'smooth' })}>
                <Plus className="w-8 h-8 mb-2" />
                <span className="text-xs font-medium">Add property</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comparison table */}
      {analyses.length >= 2 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-semibold text-gray-900">Side-by-Side Comparison</h2>
          </div>
          <ComparisonTable analyses={analyses} />
        </div>
      )}

      {/* CTA */}
      <div className="text-center py-4">
        <p className="text-sm text-gray-500 mb-4">
          Want to analyze a specific property not in the samples?
        </p>
        <a href="/analyze" className="btn-primary">
          Analyze a New Property <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
