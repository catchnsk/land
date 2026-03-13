'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Clock, Trash2, ExternalLink, Search, Home, BarChart3,
  ChevronRight, AlertCircle, ArrowRight, Ruler,
} from 'lucide-react';
import { usePropertyStore, type HistoryEntry } from '@/lib/store/propertyStore';
import { formatCurrency, propertyTypeLabel, recommendationColor } from '@/lib/utils';
import ScoreGauge from '@/components/ui/ScoreGauge';
import FavoriteButton from '@/components/ui/FavoriteButton';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function HistoryPage() {
  const { history, removeHistory, clearHistory } = usePropertyStore();
  const [confirmClear, setConfirmClear] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = history.filter(h => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      h.property.street.toLowerCase().includes(q) ||
      h.property.city.toLowerCase().includes(q) ||
      h.property.state.toLowerCase().includes(q) ||
      h.property.zip.includes(q)
    );
  });

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Clock className="w-6 h-6 text-brand-600" />
            Analysis History
          </h1>
          <p className="section-subtitle">
            {history.length} {history.length === 1 ? 'property' : 'properties'} analyzed
            — saved locally in your browser.
          </p>
        </div>
        {history.length > 0 && (
          <div>
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Clear all history?</span>
                <button onClick={() => { clearHistory(); setConfirmClear(false); }}
                  className="text-xs font-semibold text-red-600 hover:text-red-700">Yes, clear</button>
                <button onClick={() => setConfirmClear(false)}
                  className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setConfirmClear(true)}
                className="btn-secondary text-xs px-3 py-1.5 text-red-500 border-red-200 hover:bg-red-50">
                <Trash2 className="w-3.5 h-3.5" /> Clear All
              </button>
            )}
          </div>
        )}
      </div>

      {/* Empty state */}
      {history.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-16 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-gray-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No analysis history yet</h3>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Once you analyze a property, it will appear here so you can revisit it anytime.
          </p>
          <Link href="/analyze" className="btn-primary">
            <Search className="w-4 h-4" /> Analyze a Property
          </Link>
        </div>
      )}

      {/* Search */}
      {history.length > 3 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input-field pl-9"
            placeholder="Search history by address, city, or ZIP…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      )}

      {/* History list */}
      {filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map(entry => (
            <HistoryCard
              key={entry.historyId}
              entry={entry}
              onRemove={() => removeHistory(entry.historyId)}
            />
          ))}
        </div>
      )}

      {filtered.length === 0 && search && (
        <div className="text-center py-12 text-gray-400">
          <p>No results for "<strong>{search}</strong>"</p>
        </div>
      )}

      {/* Footer note */}
      {history.length > 0 && (
        <p className="text-xs text-gray-400 text-center">
          History is stored in your browser's localStorage. Clearing browser data will remove it.
        </p>
      )}
    </div>
  );
}

function HistoryCard({ entry, onRemove }: { entry: HistoryEntry; onRemove: () => void }) {
  const { property, score, recommendation, analyzedAt, sourceUrl } = entry;
  const recColors = recommendationColor(recommendation);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-card hover:shadow-card-hover transition-shadow">
      <div className="flex gap-4 p-4">
        {/* Thumbnail */}
        <div className="w-20 h-20 rounded-lg overflow-hidden bg-brand-50 flex-shrink-0">
          {property.images[0] ? (
            <img src={property.images[0]} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Home className="w-7 h-7 text-brand-200" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate">{property.street}</p>
              <p className="text-sm text-gray-500">{property.city}, {property.state} {property.zip}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className="text-xs text-gray-400">{propertyTypeLabel(property.type)}</span>
                {property.acreage && (
                  <span className="flex items-center gap-0.5 text-xs text-gray-400">
                    <Ruler className="w-3 h-3" />{property.acreage}ac
                  </span>
                )}
                {property.sqft && (
                  <span className="text-xs text-gray-400">{property.sqft.toLocaleString()} sqft</span>
                )}
                {property.bedrooms && (
                  <span className="text-xs text-gray-400">{property.bedrooms}bd</span>
                )}
              </div>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-base font-bold text-brand-600">{formatCurrency(property.askingPrice)}</p>
              <p className="text-xs text-gray-400 mt-0.5">{timeAgo(analyzedAt)}</p>
            </div>
          </div>

          {/* Score + recommendation */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-semibold ${recColors.bg} ${recColors.text} ${recColors.border}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${recColors.dot}`} />
              {recommendation}
            </span>
            <span className="text-xs font-bold text-gray-700">Score: {score}/100</span>
            {sourceUrl && (
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-0.5 text-xs text-brand-500 hover:underline">
                <ExternalLink className="w-3 h-3" /> Source
              </a>
            )}
          </div>
        </div>

        {/* Score gauge */}
        <div className="flex-shrink-0 hidden sm:block">
          <ScoreGauge score={score} size="sm" />
        </div>
      </div>

      {/* Actions */}
      <div className="border-t border-gray-50 px-4 py-2.5 flex items-center gap-2 bg-gray-50/50 rounded-b-xl">
        <FavoriteButton analysis={entry.analysis} size="sm" />

        <Link
          href={`/analyze?reopen=${entry.historyId}`}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-brand-50 hover:border-brand-200 hover:text-brand-700 transition-colors text-gray-600"
          onClick={() => {
            // Store the analysis in sessionStorage so the analyze page can pick it up
            if (typeof window !== 'undefined') {
              sessionStorage.setItem('lpa_reopen', JSON.stringify(entry.analysis));
            }
          }}
        >
          <BarChart3 className="w-3 h-3" /> Re-open Analysis
        </Link>

        <div className="flex-1" />

        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Remove?</span>
            <button onClick={onRemove} className="text-xs font-semibold text-red-600 hover:text-red-700">Yes</button>
            <button onClick={() => setConfirmDelete(false)} className="text-xs text-gray-400">No</button>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)}
            className="p-1.5 text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
