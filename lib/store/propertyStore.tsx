'use client';

/**
 * Property Store – History & Favorites
 *
 * Persists to localStorage. Works entirely client-side with no backend.
 * Provides React Context so any component can read/write history and favorites.
 */

import {
  createContext, useContext, useEffect, useState, useCallback,
  type ReactNode,
} from 'react';
import type { PropertyAnalysis, RecommendationType, PropertyType } from '@/types';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface HistoryEntry {
  historyId:   string;
  analyzedAt:  string;       // ISO timestamp
  sourceUrl?:  string;
  property: {
    id:          string;
    street:      string;
    city:        string;
    state:       string;
    zip:         string;
    askingPrice: number;
    type:        PropertyType;
    acreage?:    number;
    sqft?:       number;
    bedrooms?:   number;
    images:      string[];
  };
  score:          number;
  recommendation: RecommendationType;
  analysis:       PropertyAnalysis;   // full cached object
}

export interface FavoriteEntry {
  favoriteId: string;
  addedAt:    string;       // ISO timestamp
  note?:      string;       // user's personal note
  tags:       string[];     // user labels e.g. "top pick", "backup"
  analysis:   PropertyAnalysis;
}

interface PropertyStore {
  history:         HistoryEntry[];
  favorites:       FavoriteEntry[];
  addToHistory:    (analysis: PropertyAnalysis, sourceUrl?: string) => void;
  clearHistory:    () => void;
  removeHistory:   (historyId: string) => void;
  addFavorite:     (analysis: PropertyAnalysis, note?: string, tags?: string[]) => void;
  removeFavorite:  (favoriteId: string) => void;
  updateFavorite:  (favoriteId: string, note: string, tags: string[]) => void;
  isFavorite:      (propertyId: string) => boolean;
  getFavoriteId:   (propertyId: string) => string | null;
}

// ─────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────

const StoreContext = createContext<PropertyStore | null>(null);

const LS_HISTORY   = 'lpa_history_v1';
const LS_FAVORITES = 'lpa_favorites_v1';
const MAX_HISTORY  = 50;

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ─────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────

export function PropertyStoreProvider({ children }: { children: ReactNode }) {
  const [history,   setHistory]   = useState<HistoryEntry[]>([]);
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [hydrated,  setHydrated]  = useState(false);

  // Hydrate from localStorage on mount (client-only)
  useEffect(() => {
    setHistory(readLS<HistoryEntry[]>(LS_HISTORY, []));
    setFavorites(readLS<FavoriteEntry[]>(LS_FAVORITES, []));
    setHydrated(true);
  }, []);

  // ── History ──────────────────────────────────────────────────────────────

  const addToHistory = useCallback((analysis: PropertyAnalysis, sourceUrl?: string) => {
    const p = analysis.property;
    const entry: HistoryEntry = {
      historyId:   `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      analyzedAt:  new Date().toISOString(),
      sourceUrl,
      property: {
        id:          p.id,
        street:      p.address.street,
        city:        p.address.city,
        state:       p.address.state,
        zip:         p.address.zip,
        askingPrice: p.askingPrice,
        type:        p.type,
        acreage:     p.acreage,
        sqft:        p.sqft,
        bedrooms:    p.bedrooms,
        images:      p.images,
      },
      score:          analysis.riskScore.overallScore,
      recommendation: analysis.recommendation.recommendation,
      analysis,
    };
    setHistory(prev => {
      // Deduplicate: remove previous entry for same address+price
      const filtered = prev.filter(
        h => !(h.property.street === entry.property.street && h.property.askingPrice === entry.property.askingPrice)
      );
      const next = [entry, ...filtered].slice(0, MAX_HISTORY);
      writeLS(LS_HISTORY, next);
      return next;
    });
  }, []);

  const removeHistory = useCallback((historyId: string) => {
    setHistory(prev => {
      const next = prev.filter(h => h.historyId !== historyId);
      writeLS(LS_HISTORY, next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    writeLS(LS_HISTORY, []);
  }, []);

  // ── Favorites ─────────────────────────────────────────────────────────────

  const isFavorite = useCallback((propertyId: string) =>
    favorites.some(f => f.analysis.property.id === propertyId ||
      f.analysis.property.address.street === propertyId), [favorites]);

  const getFavoriteId = useCallback((propertyId: string): string | null =>
    favorites.find(f => f.analysis.property.id === propertyId)?.favoriteId ?? null, [favorites]);

  const addFavorite = useCallback((analysis: PropertyAnalysis, note?: string, tags: string[] = []) => {
    // Don't duplicate
    if (favorites.some(f => f.analysis.property.id === analysis.property.id)) return;
    const entry: FavoriteEntry = {
      favoriteId: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      addedAt:    new Date().toISOString(),
      note,
      tags,
      analysis,
    };
    setFavorites(prev => {
      const next = [entry, ...prev];
      writeLS(LS_FAVORITES, next);
      return next;
    });
  }, [favorites]);

  const removeFavorite = useCallback((favoriteId: string) => {
    setFavorites(prev => {
      const next = prev.filter(f => f.favoriteId !== favoriteId);
      writeLS(LS_FAVORITES, next);
      return next;
    });
  }, []);

  const updateFavorite = useCallback((favoriteId: string, note: string, tags: string[]) => {
    setFavorites(prev => {
      const next = prev.map(f => f.favoriteId === favoriteId ? { ...f, note, tags } : f);
      writeLS(LS_FAVORITES, next);
      return next;
    });
  }, []);

  return (
    <StoreContext.Provider value={{
      history, favorites,
      addToHistory, clearHistory, removeHistory,
      addFavorite, removeFavorite, updateFavorite,
      isFavorite, getFavoriteId,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

// ─────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────

// Safe no-op default used during SSR before provider hydrates
const EMPTY_STORE: PropertyStore = {
  history: [], favorites: [],
  addToHistory:   () => {},
  clearHistory:   () => {},
  removeHistory:  () => {},
  addFavorite:    () => {},
  removeFavorite: () => {},
  updateFavorite: () => {},
  isFavorite:     () => false,
  getFavoriteId:  () => null,
};

export function usePropertyStore(): PropertyStore {
  const ctx = useContext(StoreContext);
  return ctx ?? EMPTY_STORE;
}
