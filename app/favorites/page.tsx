'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Heart, Trash2, Tag, Edit3, Check, X,
  BarChart3, Home, Search, ArrowRight,
} from 'lucide-react';
import { usePropertyStore, type FavoriteEntry } from '@/lib/store/propertyStore';
import { formatCurrency, propertyTypeLabel, recommendationColor, floodRiskColor } from '@/lib/utils';
import ScoreGauge from '@/components/ui/ScoreGauge';
import Badge from '@/components/ui/Badge';

const PRESET_TAGS = ['Top Pick', 'Backup', 'Needs Research', 'Visit Next', 'Good Price', 'Low Risk'];

export default function FavoritesPage() {
  const { favorites, removeFavorite, updateFavorite } = usePropertyStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  function startEdit(fav: FavoriteEntry) {
    setEditingId(fav.favoriteId);
    setEditNote(fav.note ?? '');
    setEditTags(fav.tags ?? []);
  }

  function saveEdit() {
    if (!editingId) return;
    updateFavorite(editingId, editNote, editTags);
    setEditingId(null);
  }

  function toggleTag(tag: string) {
    setEditTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  }

  function toggleCompare(favId: string) {
    setCompareIds(prev =>
      prev.includes(favId) ? prev.filter(id => id !== favId) :
      prev.length < 5 ? [...prev, favId] : prev
    );
  }

  const compareAnalyses = favorites
    .filter(f => compareIds.includes(f.favoriteId))
    .map(f => f.analysis);

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Heart className="w-6 h-6 text-red-500 fill-current" />
            Saved Favorites
          </h1>
          <p className="section-subtitle">
            {favorites.length} {favorites.length === 1 ? 'property' : 'properties'} shortlisted.
            Add notes and tags to help compare.
          </p>
        </div>

        {/* Compare button */}
        {compareIds.length >= 2 && (
          <Link
            href={`/compare?ids=${compareIds.join(',')}`}
            className="btn-primary"
            onClick={() => {
              if (typeof window !== 'undefined') {
                sessionStorage.setItem('lpa_compare_analyses', JSON.stringify(compareAnalyses));
              }
            }}
          >
            <BarChart3 className="w-4 h-4" />
            Compare {compareIds.length} Selected
          </Link>
        )}
      </div>

      {/* Compare selection hint */}
      {favorites.length >= 2 && compareIds.length < 2 && (
        <div className="bg-blue-50 rounded-lg border border-blue-100 px-4 py-3 text-sm text-blue-700 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 flex-shrink-0" />
          Tick the checkboxes on 2–5 favorites to compare them side by side.
        </div>
      )}

      {/* Empty state */}
      {favorites.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-16 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-red-200" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No favorites saved yet</h3>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            When you analyze a property, click "Save to Favorites" to shortlist it here.
          </p>
          <Link href="/analyze" className="btn-primary">
            <Search className="w-4 h-4" /> Analyze a Property
          </Link>
        </div>
      )}

      {/* Favorites grid */}
      {favorites.length > 0 && (
        <div className="space-y-4">
          {favorites.map(fav => {
            const p   = fav.analysis.property;
            const rec = fav.analysis.recommendation;
            const risk = fav.analysis.riskScore;
            const flood = fav.analysis.floodRecord;
            const tax = fav.analysis.taxRecord;
            const recColors = recommendationColor(rec.recommendation);
            const isEditing = editingId === fav.favoriteId;
            const isSelected = compareIds.includes(fav.favoriteId);

            return (
              <div
                key={fav.favoriteId}
                className={`bg-white rounded-xl border-2 shadow-card transition-all ${
                  isSelected ? 'border-brand-400' : 'border-gray-100 hover:border-gray-200'
                }`}
              >
                <div className="p-5">
                  <div className="flex gap-4">
                    {/* Checkbox for comparison */}
                    <div className="flex-shrink-0 pt-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleCompare(fav.favoriteId)}
                        className="w-4 h-4 accent-brand-600 cursor-pointer"
                        title="Select for comparison"
                      />
                    </div>

                    {/* Thumbnail */}
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-brand-50 flex-shrink-0">
                      {p.images[0] ? (
                        <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Home className="w-8 h-8 text-brand-200" />
                        </div>
                      )}
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 text-base truncate">{p.address.street}</p>
                          <p className="text-sm text-gray-500">
                            {p.address.city}, {p.address.county} County, {p.address.state} {p.address.zip}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {propertyTypeLabel(p.type)}
                            {p.acreage && ` · ${p.acreage} acres`}
                            {p.sqft && ` · ${p.sqft.toLocaleString()} sqft`}
                            {p.bedrooms && ` · ${p.bedrooms}bd/${p.bathrooms}ba`}
                          </p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <p className="text-lg font-bold text-brand-600">{formatCurrency(p.askingPrice)}</p>
                          <p className="text-xs text-gray-400">
                            Saved {new Date(fav.addedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Key stats row */}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-semibold ${recColors.bg} ${recColors.text} ${recColors.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${recColors.dot}`} />
                          {rec.recommendation}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-gray-200 bg-gray-50 text-xs text-gray-600 font-medium">
                          Score: {risk.overallScore}/100
                        </span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-medium ${floodRiskColor(flood.floodRisk)}`}>
                          Flood: {flood.femaZone}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-gray-100 bg-gray-50 text-xs text-gray-500">
                          Tax: {formatCurrency(tax.annualTax)}/yr
                        </span>
                      </div>

                      {/* Offer range */}
                      <p className="mt-2 text-xs text-gray-500">
                        Suggested offer:{' '}
                        <strong className="text-gray-700">
                          {formatCurrency(rec.suggestedOfferLow)} – {formatCurrency(rec.suggestedOfferHigh)}
                        </strong>
                        {' '}· Best use: <strong className="text-gray-700">{rec.bestUseCase}</strong>
                      </p>

                      {/* Tags */}
                      {fav.tags && fav.tags.length > 0 && !isEditing && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {fav.tags.map(tag => (
                            <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 bg-brand-50 text-brand-700 border border-brand-100 text-xs rounded-full font-medium">
                              <Tag className="w-2.5 h-2.5" />{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Note */}
                      {fav.note && !isEditing && (
                        <p className="mt-2 text-xs text-gray-500 italic bg-gray-50 rounded-lg px-3 py-1.5 border border-gray-100">
                          "{fav.note}"
                        </p>
                      )}
                    </div>

                    {/* Score gauge */}
                    <div className="flex-shrink-0 hidden md:block">
                      <ScoreGauge score={risk.overallScore} size="sm" />
                    </div>
                  </div>

                  {/* Edit note + tags panel */}
                  {isEditing && (
                    <div className="mt-4 border border-brand-100 rounded-xl p-4 bg-brand-50/30 space-y-3">
                      <div>
                        <label className="form-label">Personal Note</label>
                        <textarea
                          className="input-field resize-none min-h-[60px]"
                          placeholder="e.g. Great price, check septic before offer. Visit in June."
                          value={editNote}
                          onChange={e => setEditNote(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="form-label">Tags</label>
                        <div className="flex flex-wrap gap-2">
                          {PRESET_TAGS.map(tag => (
                            <button
                              key={tag}
                              onClick={() => toggleTag(tag)}
                              className={`px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${
                                editTags.includes(tag)
                                  ? 'bg-brand-600 text-white border-brand-600'
                                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300 hover:text-brand-600'
                              }`}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={saveEdit} className="btn-primary text-xs px-4 py-1.5">
                          <Check className="w-3.5 h-3.5" /> Save
                        </button>
                        <button onClick={() => setEditingId(null)} className="btn-secondary text-xs px-4 py-1.5">
                          <X className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action bar */}
                <div className="border-t border-gray-50 px-5 py-2.5 flex flex-wrap items-center gap-2 bg-gray-50/50 rounded-b-xl">
                  <Link
                    href="/analyze"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-brand-50 hover:border-brand-200 hover:text-brand-700 transition-colors text-gray-600"
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        sessionStorage.setItem('lpa_reopen', JSON.stringify(fav.analysis));
                      }
                    }}
                  >
                    <BarChart3 className="w-3 h-3" /> Re-open Analysis
                  </Link>

                  <button
                    onClick={() => startEdit(fav)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
                  >
                    <Edit3 className="w-3 h-3" /> {fav.note || fav.tags?.length ? 'Edit Note/Tags' : 'Add Note/Tags'}
                  </button>

                  <div className="flex-1" />

                  <button
                    onClick={() => removeFavorite(fav.favoriteId)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-red-200 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compare CTA footer */}
      {favorites.length >= 2 && (
        <div className="text-center py-4">
          <p className="text-sm text-gray-500 mb-3">
            Want to see all favorites side by side?
          </p>
          <Link href="/compare" className="btn-secondary">
            Open Full Comparison <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
