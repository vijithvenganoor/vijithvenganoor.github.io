'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  ArrowRight,
  CornerDownLeft,
  ShieldCheck,
  LayoutGrid,
  Home,
  Pin,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { TOOLS_REGISTRY, getCategoryMeta, type ToolDefinition } from '@/lib/toolsRegistry';
import { getPinnedToolSlugs, getRecentToolSlugs } from '@/lib/toolStorage';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { useTheme } from '@/components/ThemeProvider';
import { ToolIcon } from './ToolIcon';

type PaletteItem =
  | { kind: 'theme' }
  | { kind: 'tool'; tool: ToolDefinition };

export default function CommandPalette() {
  const { isOpen, closePalette } = useCommandPalette();
  const { theme, resolvedTheme, cycleTheme, mounted } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const themeBadgeLabel = !mounted
    ? 'System'
    : theme === 'system'
    ? `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`
    : theme === 'dark'
    ? 'Dark'
    : 'Light';

  const ThemeStatusIcon =
    !mounted || theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setPinnedSlugs(getPinnedToolSlugs());
      setRecentSlugs(getRecentToolSlugs());
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  const items: PaletteItem[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const themeHaystack = 'switch theme light dark system warm espresso appearance mode color';
    const matchesTheme =
      q.length > 0 && q.split(/\s+/).every((part) => themeHaystack.includes(part));

    if (!q) {
      // Prioritize pinned & recent tools first, then remaining registry
      const prioritySet = new Set([...pinnedSlugs, ...recentSlugs]);
      const prioritized: ToolDefinition[] = [];
      prioritySet.forEach((slug) => {
        const found = TOOLS_REGISTRY.find((t) => t.slug === slug);
        if (found) prioritized.push(found);
      });
      const rest = TOOLS_REGISTRY.filter((t) => !prioritySet.has(t.slug));
      return [...prioritized, ...rest].map((tool) => ({ kind: 'tool' as const, tool }));
    }

    const matchingTools: PaletteItem[] = TOOLS_REGISTRY.filter((tool) => {
      const cat = getCategoryMeta(tool.category);
      const haystack = `${tool.title} ${tool.shortTitle} ${tool.slug} ${tool.description} ${cat.label} ${tool.keywords.join(' ')}`.toLowerCase();
      return q.split(/\s+/).every((part) => haystack.includes(part));
    }).map((tool) => ({ kind: 'tool' as const, tool }));

    return matchesTheme ? [{ kind: 'theme' as const }, ...matchingTools] : matchingTools;
  }, [query, pinnedSlugs, recentSlugs]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const el = listRef.current?.querySelector(`[data-idx="${selectedIndex}"]`) as HTMLElement | null;
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, isOpen]);

  const navigateTo = (href: string) => {
    closePalette();
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        items.length === 0 ? 0 : (prev - 1 + items.length) % items.length
      );
      return;
    }
    if (e.key === 'Enter' && items[selectedIndex]) {
      e.preventDefault();
      const selected = items[selectedIndex];
      if (selected.kind === 'theme') {
        cycleTheme();
      } else {
        navigateTo(`/tools/${selected.tool.slug}/`);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4 bg-[#18181B]/55 dark:bg-black/75 backdrop-blur-sm"
      onClick={closePalette}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Tool Search"
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-parchment-50 border border-parchment-300 shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-parchment-300 bg-parchment-100/90">
          <Search className="w-4 h-4 text-terracotta-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a tool or switch theme (e.g. json, webp, theme, pdf)..."
            className="w-full bg-transparent text-sm sm:text-base text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none font-sans"
          />
          <button
            onClick={closePalette}
            className="p-1.5 rounded-lg text-charcoal-500 hover:text-charcoal-900 hover:bg-parchment-200 transition-colors"
            aria-label="Close quick search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Links & Theme Action Row */}
        <div className="px-5 py-2 bg-parchment-200/60 border-b border-parchment-300/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-charcoal-600">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => navigateTo('/tools/')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-parchment-50 border border-parchment-300 hover:border-terracotta-500 hover:text-terracotta-600 transition-colors font-semibold"
            >
              <LayoutGrid className="w-3 h-3" />
              <span>All {TOOLS_REGISTRY.length} Tools</span>
            </button>
            <button
              onClick={() => navigateTo('/')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-parchment-50 border border-parchment-300 hover:border-sage-700 hover:text-sage-700 transition-colors"
            >
              <Home className="w-3 h-3" />
              <span>Portfolio Home</span>
            </button>
            <button
              type="button"
              onClick={cycleTheme}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-parchment-50 border border-parchment-300 hover:border-terracotta-500 hover:text-terracotta-600 transition-colors font-semibold"
              title="Switch Theme (Light / Dark / System)"
            >
              <ThemeStatusIcon className="w-3 h-3 text-terracotta-600" />
              <span>Switch Theme: {themeBadgeLabel}</span>
            </button>
          </div>
          <span className="hidden md:inline-flex items-center gap-1 text-sage-700 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% Client-Side
          </span>
        </div>

        {/* Results List */}
        <div ref={listRef} className="overflow-y-auto p-2.5 space-y-1 flex-1">
          {items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-medium text-charcoal-700">
                No utility matches &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs font-mono text-charcoal-400">
                Try searching json, jwt, base64, qr, pdf, sip, or theme
              </p>
            </div>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === selectedIndex;

              if (item.kind === 'theme') {
                return (
                  <button
                    key="action-switch-theme"
                    type="button"
                    data-idx={idx}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={cycleTheme}
                    className={`w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl transition-all ${
                      isSelected
                        ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] shadow-sm'
                        : 'text-charcoal-800 hover:bg-parchment-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-terracotta-600 text-parchment-50'
                            : 'bg-parchment-200 text-charcoal-800 border border-parchment-300'
                        }`}
                      >
                        <ThemeStatusIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">
                          Switch Theme (Light / Dark / System)
                        </div>
                        <p
                          className={`text-xs truncate ${
                            isSelected ? 'text-parchment-300 dark:text-[#2F2A25]/80' : 'text-charcoal-500'
                          }`}
                        >
                          Current: {themeBadgeLabel} • Press Enter or click to cycle
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md shrink-0 ${
                        isSelected
                          ? 'bg-charcoal-800 text-parchment-300 dark:bg-[#2F2A25]/15 dark:text-[#1E1B18]'
                          : 'bg-parchment-200 text-charcoal-500'
                      }`}
                    >
                      Theme
                    </span>
                  </button>
                );
              }

              const tool = item.tool;
              const isPinned = pinnedSlugs.includes(tool.slug);
              const isRecent = !isPinned && recentSlugs.includes(tool.slug);
              const cat = getCategoryMeta(tool.category);
              return (
                <button
                  key={tool.slug}
                  data-idx={idx}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => navigateTo(`/tools/${tool.slug}/`)}
                  className={`w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl transition-all ${
                    isSelected
                      ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] shadow-sm'
                      : 'text-charcoal-800 hover:bg-parchment-200/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-terracotta-600 text-parchment-50'
                          : 'bg-parchment-200 text-charcoal-800 border border-parchment-300'
                      }`}
                    >
                      <ToolIcon name={tool.iconName} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm truncate">{tool.title}</span>
                        {isPinned && (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              isSelected
                                ? 'bg-terracotta-500/25 text-terracotta-100 dark:bg-[#C85A32]/20 dark:text-[#7D2E12]'
                                : 'bg-terracotta-50 text-terracotta-600'
                            }`}
                          >
                            <Pin className="w-2.5 h-2.5" />
                            Pinned
                          </span>
                        )}
                        {isRecent && !query && (
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              isSelected
                                ? 'bg-parchment-50/15 text-parchment-200 dark:bg-[#2F2A25]/15 dark:text-[#1E1B18]'
                                : 'bg-sage-50 text-sage-700'
                            }`}
                          >
                            Recent
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs truncate ${
                          isSelected
                            ? 'text-parchment-300 dark:text-[#2F2A25]/80'
                            : 'text-charcoal-500'
                        }`}
                      >
                        {tool.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`hidden sm:inline font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-charcoal-800 text-parchment-300 dark:bg-[#2F2A25]/15 dark:text-[#1E1B18]'
                          : 'bg-parchment-200 text-charcoal-500'
                      }`}
                    >
                      {cat.shortLabel}
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 ${
                        isSelected
                          ? 'text-terracotta-400 dark:text-[#C85A32]'
                          : 'text-charcoal-400 opacity-60'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Shortcuts */}
        <div className="px-5 py-2.5 border-t border-parchment-300 bg-parchment-100/90 flex items-center justify-between text-[11px] font-mono text-charcoal-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-parchment-200 border border-parchment-300 text-charcoal-700">
                ↑↓
              </kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-parchment-200 border border-parchment-300 text-charcoal-700 inline-flex items-center">
                <CornerDownLeft className="w-2.5 h-2.5" />
              </kbd>
              open
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-parchment-200 border border-parchment-300 text-charcoal-700">
                esc
              </kbd>
              close
            </span>
          </div>
          <span>{items.length} items</span>
        </div>
      </div>
    </div>
  );
}
