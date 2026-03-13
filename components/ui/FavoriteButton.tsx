'use client';

import { useState } from 'react';
import { Heart, HeartOff, Loader2 } from 'lucide-react';
import { usePropertyStore } from '@/lib/store/propertyStore';
import type { PropertyAnalysis } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  analysis: PropertyAnalysis;
  size?: 'sm' | 'md';
  variant?: 'icon' | 'button';
}

export default function FavoriteButton({ analysis, size = 'md', variant = 'button' }: Props) {
  const { isFavorite, getFavoriteId, addFavorite, removeFavorite } = usePropertyStore();
  const [busy, setBusy] = useState(false);

  const faved    = isFavorite(analysis.property.id);
  const favId    = getFavoriteId(analysis.property.id);
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  function toggle() {
    setBusy(true);
    setTimeout(() => {
      if (faved && favId) {
        removeFavorite(favId);
      } else {
        addFavorite(analysis);
      }
      setBusy(false);
    }, 200);
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={toggle}
        title={faved ? 'Remove from favorites' : 'Save to favorites'}
        className={cn(
          'rounded-full p-1.5 transition-all',
          faved
            ? 'text-red-500 bg-red-50 hover:bg-red-100'
            : 'text-gray-400 bg-gray-50 hover:bg-red-50 hover:text-red-400',
        )}
      >
        {busy
          ? <Loader2 className={cn(iconSize, 'animate-spin')} />
          : faved
          ? <Heart className={cn(iconSize, 'fill-current')} />
          : <Heart className={iconSize} />}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all',
        faved
          ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
          : 'bg-white border-gray-200 text-gray-600 hover:bg-red-50 hover:border-red-200 hover:text-red-500',
      )}
    >
      {busy
        ? <Loader2 className="w-4 h-4 animate-spin" />
        : faved
        ? <Heart className="w-4 h-4 fill-current" />
        : <Heart className="w-4 h-4" />}
      {faved ? 'Saved to Favorites' : 'Save to Favorites'}
    </button>
  );
}
