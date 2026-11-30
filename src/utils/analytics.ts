// src/utils/analytics.ts
// Google Tag Manager dataLayer custom event tracking utility

/**
 * Extend Window interface for type safety with Google Tag Manager dataLayer
 */
declare global {
  interface Window {
    dataLayer?: Record<string, any>[];
  }
}

export interface AnalyticsEventPayload {
  event: string;
  source_page?: string;
  [key: string]: any;
}

/**
 * Type-safe generic event tracker that pushes custom events into window.dataLayer.
 * Isolated in a try/catch block so tracking errors never break site functionality.
 */
export function trackEvent(payload: AnalyticsEventPayload): void {
  try {
    if (typeof window === 'undefined') {
      return;
    }

    // Ensure dataLayer array exists
    window.dataLayer = window.dataLayer || [];

    // Push event payload to dataLayer
    window.dataLayer.push(payload);
  } catch (err) {
    // Fail-safe: never crash user UI or functional flow
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('[Analytics] Failed to push event to dataLayer:', err);
    }
  }
}

// Timestamp-based debounce guard to prevent duplicate firing from rapid clicks
let lastFindChargersClickTime = 0;
const DUPLICATE_CLICK_THRESHOLD_MS = 800;

/**
 * Custom event tracker for "Find Chargers Near Me" clicks.
 * Pushes to dataLayer:
 * {
 *   event: "find_chargers_clicked",
 *   source_page: window.location.pathname
 * }
 *
 * Guarantees:
 * - Debounces rapid duplicate clicks (within 800ms)
 * - Strictly zero personal information or GPS coordinates are passed
 * - Never disrupts or blocks geolocation, search, or routing
 */
export function trackFindChargersClicked(customSourcePage?: string): void {
  const now = Date.now();
  if (now - lastFindChargersClickTime < DUPLICATE_CLICK_THRESHOLD_MS) {
    return; // Duplicate click suppressed
  }
  lastFindChargersClickTime = now;

  const sourcePage =
    customSourcePage ||
    (typeof window !== 'undefined' ? window.location.pathname : '/');

  trackEvent({
    event: 'find_chargers_clicked',
    source_page: sourcePage,
  });
}
