import { type ClassValue, clsx } from 'clsx';
import type { RiskLevel, RecommendationType, FloodRiskLevel, PropertyType } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(value: number, compact = false): string {
  if (compact && value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (compact && value >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: decimals }).format(value);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function riskLevelColor(level: RiskLevel): string {
  switch (level) {
    case 'low':    return 'bg-green-100 text-green-800 border-green-200';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'high':   return 'bg-red-100 text-red-800 border-red-200';
  }
}

export function floodRiskColor(level: FloodRiskLevel): string {
  switch (level) {
    case 'minimal':   return 'bg-green-100 text-green-800 border-green-200';
    case 'low':       return 'bg-green-100 text-green-800 border-green-200';
    case 'moderate':  return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'high':      return 'bg-red-100 text-red-800 border-red-200';
    case 'very_high': return 'bg-red-200 text-red-900 border-red-300';
  }
}

export function recommendationColor(r: RecommendationType): {
  bg: string; text: string; border: string; dot: string;
} {
  switch (r) {
    case 'Strong Buy':
      return { bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-300', dot: 'bg-green-500' };
    case 'Buy with Caution':
      return { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-300', dot: 'bg-blue-500' };
    case 'Only Buy Below Target Price':
      return { bg: 'bg-yellow-50', text: 'text-yellow-800', border: 'border-yellow-300', dot: 'bg-yellow-500' };
    case 'Speculative Buy':
      return { bg: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-300', dot: 'bg-orange-500' };
    case 'Avoid':
      return { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-300', dot: 'bg-red-500' };
  }
}

export function scoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 65) return 'text-blue-600';
  if (score >= 50) return 'text-yellow-600';
  if (score >= 35) return 'text-orange-600';
  return 'text-red-600';
}

export function scoreBarColor(score: number): string {
  if (score >= 80) return 'bg-green-500';
  if (score >= 65) return 'bg-blue-500';
  if (score >= 50) return 'bg-yellow-500';
  if (score >= 35) return 'bg-orange-500';
  return 'bg-red-500';
}

export function propertyTypeLabel(type: PropertyType): string {
  const labels: Record<PropertyType, string> = {
    vacant_land:  'Vacant Land',
    residential:  'Residential',
    commercial:   'Commercial',
    agricultural: 'Agricultural',
    mixed_use:    'Mixed Use',
  };
  return labels[type] ?? type;
}

export function stateFullName(code: string): string {
  return code === 'FL' ? 'Florida' : code === 'NC' ? 'North Carolina' : code;
}
