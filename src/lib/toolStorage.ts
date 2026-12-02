const RECENT_KEY = 'vj_tools_recent_v1';
const PINNED_KEY = 'vj_tools_pinned_v1';
const MAX_RECENT = 6;

export function getRecentToolSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function recordRecentTool(slug: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const current = getRecentToolSlugs().filter((s) => s !== slug);
    const updated = [slug, ...current].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('vj-tools-storage-updated'));
    return updated;
  } catch {
    return [];
  }
}

export function getPinnedToolSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PINNED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function togglePinnedTool(slug: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const current = getPinnedToolSlugs();
    const exists = current.includes(slug);
    const updated = exists ? current.filter((s) => s !== slug) : [slug, ...current];
    localStorage.setItem(PINNED_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('vj-tools-storage-updated'));
    return updated;
  } catch {
    return [];
  }
}
