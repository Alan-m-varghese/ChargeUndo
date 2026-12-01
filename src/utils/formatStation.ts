// src/utils/formatStation.ts
// Utilities to normalize raw station metadata into clean, Apple-style card copy

import { StationRecord } from '../types';

const PRESERVED_UPPERCASE = new Set([
  'EV', 'NH', 'SH', 'AC', 'DC', 'HP', 'HPCL', 'BPCL', 'IOCL', 'KSEB', 'KTDFC',
  'II', 'III', 'IV', 'VI', 'VII', 'VIII', 'IX', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
]);

function toReadableCase(text: string): string {
  // Only normalize if mostly uppercase (common in BEE datasets)
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (!letters) return text;
  const upperCount = (letters.match(/[A-Z]/g) || []).length;
  if (upperCount / letters.length < 0.75) {
    return text;
  }

  return text
    .split(/\s+/)
    .map((word) => {
      const clean = word.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      if (PRESERVED_UPPERCASE.has(clean)) {
        return word.toUpperCase();
      }
      if (/^[A-Z0-9/-]+$/.test(word) && /\d/.test(word)) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

/**
 * Formats raw station addresses (including noisy BEE/OSM strings) into clean concise location copy.
 */
export function formatCleanLocation(
  address?: string | null,
  city?: string | null
): string {
  const cleanCity = city ? toReadableCase(city.trim()) : '';

  if (!address || !address.trim()) {
    return cleanCity ? `${cleanCity}, Kerala` : 'Kerala, India';
  }

  let cleaned = address
    // Strip structured metadata tokens like "City=KOTTAYAM" or "State=KERALA"
    .replace(/\b(City|State|District|Pin|Pincode)\s*=\s*[^,]+/gi, '')
    // Collapse empty comma runs and whitespace
    .replace(/,\s*,+/g, ',')
    .replace(/\s+/g, ' ')
    .replace(/^[,\s]+|[,\s]+$/g, '');

  if (!cleaned) {
    return cleanCity ? `${cleanCity}, Kerala` : 'Kerala, India';
  }

  cleaned = toReadableCase(cleaned);

  // Deduplicate repeated leading city words like "Kottayam Kottayam ..."
  const words = cleaned.split(/\s+/);
  if (words.length >= 2 && words[0].toLowerCase() === words[1].toLowerCase()) {
    cleaned = [words[0], ...words.slice(2)].join(' ');
  }

  // If city isn't already mentioned and cleaned doesn't start with it, keep concise
  if (cleanCity && !cleaned.toLowerCase().includes(cleanCity.toLowerCase())) {
    return `${cleanCity} · ${cleaned}`;
  }

  return cleaned;
}

/**
 * Formats the primary power readout cleanly without cluttered pills.
 */
export function formatPowerReadout(powerKw?: number | null): {
  value: string;
  unit: string;
} {
  if (powerKw && powerKw > 0) {
    const rounded = Number.isInteger(powerKw) ? String(powerKw) : powerKw.toFixed(1).replace(/\.0$/, '');
    return { value: rounded, unit: 'kW' };
  }
  return { value: 'AC', unit: 'Standard' };
}

/**
 * Formats pricing cleanly for inline spec summary.
 */
export function formatTariffSummary(
  price?: number | null,
  pricingType?: string | null
): string {
  if (price !== null && price !== undefined) {
    return `₹${price}/kWh`;
  }
  if (pricingType === 'free') {
    return 'Free';
  }
  return 'Rate unavailable';
}

/**
 * Returns clean verification dot + label (never represents unknown availability as available).
 */
export function getVerificationBadgeInfo(status?: string): {
  label: string;
  dotColor: string;
  accentColor: string;
} {
  switch (status) {
    case 'verified':
      return {
        label: 'Verified',
        dotColor: '#8CF06B',
        accentColor: '#8CF06B',
      };
    case 'pending_review':
      return {
        label: 'Pending review',
        dotColor: '#FBBF24',
        accentColor: '#8CF06B',
      };
    default:
      return {
        label: 'Unverified',
        dotColor: '#71717A',
        accentColor: '#8CF06B',
      };
  }
}

/**
 * Formats a concise single-line connector & pricing summary for Apple-style station cards.
 */
export function formatStationSpecLine(station: {
  connectors?: StationRecord['connectors'];
  price?: number | null;
  pricing_type?: string | null;
  operating_hours?: string | null;
}): string {
  const uniqueConnectors =
    station.connectors && station.connectors.length > 0
      ? Array.from(
          new Set(
            station.connectors
              .map((c) => c.connector_type.trim())
              .filter(Boolean)
          )
        ).slice(0, 2)
      : ['Type 2 / Socket'];

  const parts = [uniqueConnectors.join(' · ')];

  if (station.price !== null && station.price !== undefined) {
    parts.push(`₹${station.price}/kWh`);
  } else if (station.pricing_type === 'free') {
    parts.push('Free');
  }

  return parts.join(' · ');
}

export function formatDistanceLabel(station: { distance_km?: number | null }): string | null {
  if (station.distance_km === undefined || station.distance_km === null) {
    return null;
  }
  return station.distance_km < 1
    ? `${Math.round(station.distance_km * 1000)} m`
    : `${station.distance_km.toFixed(1)} km`;
}
