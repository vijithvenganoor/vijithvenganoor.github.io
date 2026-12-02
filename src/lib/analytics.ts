export type ToolAnalyticsAction = 'run' | 'copy' | 'download';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    __vjActiveToolSlug?: string;
  }
}

/**
 * Fires a privacy-safe GA4 event for tool interactions.
 * Never logs user inputs, payloads, or file contents.
 */
export function trackToolEvent(toolSlug: string, action: ToolAnalyticsAction): void {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'tool_interaction', {
        tool_slug: toolSlug,
        action_type: action,
      });
    }
  } catch {
    // Fail silently if analytics is blocked or unavailable
  }
}
