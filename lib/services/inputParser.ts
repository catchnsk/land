/**
 * Input Parser Service
 * Detects and normalises the various input types a user might provide:
 * - Property listing URLs (Zillow, Realtor, Redfin, Land.com, etc.)
 * - Raw addresses
 * - Parcel IDs / APNs
 * - Manual form data
 *
 * NOTE: Live data cannot be fetched from Zillow/Realtor/Redfin as their
 * Terms of Service prohibit scraping, and their partner APIs require
 * approval. We extract whatever is visible in the URL slug (address)
 * and ask the user to confirm/fill in the remaining details.
 */

import type { ParsedInput, ListingSource, Address } from '@/types';

const URL_PATTERNS: Array<{ pattern: RegExp; source: ListingSource }> = [
  { pattern: /zillow\.com/i,   source: 'zillow' },
  { pattern: /land\.com/i,     source: 'land_com' },
  { pattern: /realtor\.com/i,  source: 'realtor' },
  { pattern: /redfin\.com/i,   source: 'redfin' },
  { pattern: /homes\.com/i,    source: 'homes_com' },
  { pattern: /loopnet\.com/i,  source: 'loopnet' },
];

const PARCEL_PATTERN = /^[\d]{2,5}[-\s][\d]{3,6}[-\s][\d]{2,6}$/;

export interface ParsedUrlAddress {
  street: string;
  city: string;
  state?: 'FL' | 'NC';
  zip?: string;
  zpid?: string;           // Zillow property ID
  mlsId?: string;          // Realtor/Redfin listing ID
}

// ─── Zillow URL parser ────────────────────────────────────────────────────────
// Zillow URL format:
//   https://www.zillow.com/homedetails/{address-slug}/{zpid}_zpid/
// Example slug: 7180-Highway-90-Live-Oak-FL-32060
//
// We extract address components from the slug. We cannot fetch listing
// details (price, beds, etc.) — Zillow's ToS prohibits scraping and their
// API requires an official partner agreement.

function parseZillowUrl(url: URL): ParsedUrlAddress | null {
  // Match /homedetails/<slug>/<zpid>_zpid/
  const match = url.pathname.match(/\/homedetails\/([^/]+)\/(\d+)_zpid/i);
  if (!match) {
    // Try just the slug without zpid suffix
    const slugOnly = url.pathname.match(/\/homedetails\/([^/]+)/i);
    if (!slugOnly) return null;
    return parseAddressSlug(slugOnly[1]);
  }
  const parsed = parseAddressSlug(match[1]);
  return { ...parsed, zpid: match[2] };
}

// ─── Realtor.com URL parser ───────────────────────────────────────────────────
// Format: https://www.realtor.com/realestateandhomes-detail/123-Main-St_City_ST_ZIP_MLS-ID
function parseRealtorUrl(url: URL): ParsedUrlAddress | null {
  const match = url.pathname.match(/realestateandhomes-detail\/([^/]+)/i)
    || url.pathname.match(/property-detail\/([^/]+)/i);
  if (!match) return null;

  const parts = match[1].split('_').filter(Boolean);
  if (parts.length < 3) return parseAddressSlug(match[1]);

  // Last part is often MLS ID, second-to-last is ZIP, before that is state
  const mlsId = parts.at(-1);
  const zip    = /^\d{5}$/.test(parts.at(-2) ?? '') ? parts.at(-2) : undefined;
  const state  = normaliseState(parts.at(-3) ?? '');
  const city   = parts.at(-4)?.replace(/-/g, ' ') ?? '';
  const street = parts.slice(0, -4).join(' ').replace(/-/g, ' ');

  return { street: titleCase(street), city: titleCase(city), state, zip, mlsId };
}

// ─── Redfin URL parser ────────────────────────────────────────────────────────
// Format: https://www.redfin.com/FL/Live-Oak/123-Highway-90-32060/home/12345
function parseRedfinUrl(url: URL): ParsedUrlAddress | null {
  const match = url.pathname.match(/\/([A-Z]{2})\/([^/]+)\/([^/]+)\/home\/(\d+)/i);
  if (!match) return null;
  const state   = normaliseState(match[1]);
  const city    = match[2].replace(/-/g, ' ');
  const addrSlug = match[3];
  const mlsId   = match[4];

  // Address slug like: 123-Highway-90-32060
  const zipM  = addrSlug.match(/(\d{5})$/);
  const zip   = zipM?.[1];
  const street = addrSlug.replace(/-\d{5}$/, '').replace(/-/g, ' ');

  return { street: titleCase(street), city: titleCase(city), state, zip, mlsId };
}

// ─── Land.com URL parser ──────────────────────────────────────────────────────
// Format: https://www.land.com/property/123-county-road-live-oak-florida/1234567
function parseLandComUrl(url: URL): ParsedUrlAddress | null {
  const match = url.pathname.match(/\/property\/([^/]+)\/(\d+)/i)
    || url.pathname.match(/\/property\/([^/]+)/i);
  if (!match) return null;
  return parseAddressSlug(match[1]);
}

// ─── Generic slug parser ──────────────────────────────────────────────────────
// Handles hyphenated address slugs: 7180-Highway-90-Live-Oak-FL-32060
function parseAddressSlug(slug: string): ParsedUrlAddress {
  const parts = slug.replace(/[_+]/g, '-').split('-').filter(Boolean);

  // Find state (2-letter code or full name)
  const stateIdx = parts.findIndex(p => /^(FL|NC|Florida|North.?Carolina)$/i.test(p));
  // Find ZIP (5 digits)
  const zipIdx = parts.findIndex(p => /^\d{5}$/.test(p));

  const state = stateIdx !== -1 ? normaliseState(parts[stateIdx]) : undefined;
  const zip   = zipIdx !== -1 ? parts[zipIdx] : undefined;

  // Everything before the state (excluding zip and state) is street + city
  const beforeState = stateIdx !== -1 ? parts.slice(0, stateIdx) : parts.slice(0, zipIdx !== -1 ? zipIdx : parts.length);

  // Heuristic: street number at start, then street name, then city
  // City is typically the last 1-2 words before state
  let street = '';
  let city = '';

  if (beforeState.length >= 3) {
    // If the first token is a number it's a street address
    if (/^\d/.test(beforeState[0])) {
      // Find where street ends and city starts (city usually = last 1-2 non-number tokens)
      // Simple: first 2-4 parts = street, rest = city
      const streetEnd = Math.max(2, beforeState.length - 2);
      street = titleCase(beforeState.slice(0, streetEnd).join(' '));
      city   = titleCase(beforeState.slice(streetEnd).join(' '));
    } else {
      city = titleCase(beforeState.join(' '));
    }
  } else {
    street = titleCase(beforeState.join(' '));
  }

  return { street, city, state, zip };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normaliseState(s: string): 'FL' | 'NC' | undefined {
  const u = s.toUpperCase().replace(/[^A-Z]/g, '');
  if (u === 'FL' || u === 'FLORIDA') return 'FL';
  if (u === 'NC' || u === 'NORTHCAROLINA') return 'NC';
  return undefined;
}

function titleCase(s: string): string {
  return s.replace(/\b\w/g, c => c.toUpperCase());
}

function extractAddressFromText(raw: string): Partial<Address> {
  const stateMatch = raw.match(/\b(FL|NC|Florida|North Carolina)\b/i);
  const zipMatch   = raw.match(/\b(\d{5}(?:-\d{4})?)\b/);
  let state: 'FL' | 'NC' | undefined;
  if (stateMatch) {
    const s = stateMatch[1].toUpperCase();
    if (s === 'FL' || s === 'FLORIDA') state = 'FL';
    if (s === 'NC' || s === 'NORTH CAROLINA') state = 'NC';
  }
  return {
    street: raw.split(',')[0]?.trim(),
    city:   raw.split(',')[1]?.trim(),
    state,
    zip:    zipMatch?.[1],
  };
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function parseInput(raw: string): ParsedInput {
  const trimmed = raw.trim();

  // URL detection
  try {
    const url = new URL(trimmed);
    const matched = URL_PATTERNS.find(p => p.pattern.test(url.hostname));
    const source  = matched?.source ?? 'agent';

    // Attempt to extract address from URL slug
    let extractedAddress: ParsedUrlAddress | null = null;
    if (source === 'zillow')   extractedAddress = parseZillowUrl(url);
    if (source === 'realtor')  extractedAddress = parseRealtorUrl(url);
    if (source === 'redfin')   extractedAddress = parseRedfinUrl(url);
    if (source === 'land_com') extractedAddress = parseLandComUrl(url);
    if (!extractedAddress)     extractedAddress = parseAddressSlug(url.pathname.split('/').filter(Boolean).at(-2) ?? '');

    return {
      type: 'url',
      sourceDetected: source,
      rawUrl: trimmed,
      address: extractedAddress
        ? {
            street: extractedAddress.street || undefined,
            city:   extractedAddress.city   || undefined,
            state:  extractedAddress.state,
            zip:    extractedAddress.zip,
          }
        : undefined,
      manualData: extractedAddress?.zpid
        ? { parcelId: `zillow-zpid-${extractedAddress.zpid}` }
        : undefined,
    };
  } catch {
    // not a URL
  }

  // Parcel ID
  if (PARCEL_PATTERN.test(trimmed)) {
    return { type: 'parcel_id', parcelId: trimmed };
  }

  // Address heuristic
  if (/^\d/.test(trimmed)) {
    return { type: 'address', address: extractAddressFromText(trimmed) };
  }

  return { type: 'manual', address: { street: trimmed } };
}

/** Returns a human-readable label for a source */
export function sourceName(source: ListingSource): string {
  const names: Record<ListingSource, string> = {
    zillow:    'Zillow',
    land_com:  'Land.com',
    realtor:   'Realtor.com',
    redfin:    'Redfin',
    homes_com: 'Homes.com',
    loopnet:   'LoopNet',
    county:    'County Records',
    manual:    'Manual Entry',
    agent:     'Agent Listing',
  };
  return names[source] ?? source;
}
