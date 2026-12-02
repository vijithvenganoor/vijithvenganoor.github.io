'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  ShieldCheck,
  Pin,
  Clock,
  ArrowUpRight,
  Wrench,
  X,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import {
  TOOLS_REGISTRY,
  TOOL_CATEGORIES,
  getCategoryMeta,
  type ToolCategoryId,
  type ToolDefinition,
} from '@/lib/toolsRegistry';
import {
  getPinnedToolSlugs,
  getRecentToolSlugs,
  togglePinnedTool,
} from '@/lib/toolStorage';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { ToolIcon } from './ToolIcon';

export default function ToolsHubClient() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | ToolCategoryId>('all');
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const { openPalette } = useCommandPalette();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setSearch(q);

    const refresh = () => {
      setPinnedSlugs(getPinnedToolSlugs());
      setRecentSlugs(getRecentToolSlugs());
    };
    refresh();
    window.addEventListener('vj-tools-storage-updated', refresh);
    return () => window.removeEventListener('vj-tools-storage-updated', refresh);
  }, []);

  const handleTogglePin = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedSlugs(togglePinnedTool(slug));
  };

  const quickBarTools = useMemo(() => {
    const merged = new Set([...pinnedSlugs, ...recentSlugs]);
    const list: { tool: ToolDefinition; isPinned: boolean }[] = [];
    merged.forEach((slug) => {
      const found = TOOLS_REGISTRY.find((t) => t.slug === slug);
      if (found) {
        list.push({ tool: found, isPinned: pinnedSlugs.includes(slug) });
      }
    });
    return list;
  }, [pinnedSlugs, recentSlugs]);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((tool) => {
      if (activeCategory !== 'all' && tool.category !== activeCategory) return false;
      if (!q) return true;
      const cat = getCategoryMeta(tool.category);
      const haystack = `${tool.title} ${tool.shortTitle} ${tool.description} ${cat.label} ${tool.keywords.join(' ')}`.toLowerCase();
      return q.split(/\s+/).every((part) => haystack.includes(part));
    });
  }, [search, activeCategory]);

  const accentBorderMap: Record<ToolCategoryId, string> = {
    developer: 'border-l-sage-700',
    image: 'border-l-terracotta-600',
    pdf: 'border-l-amber-600',
    finance: 'border-l-slateTeal',
    media: 'border-l-terracotta-500',
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col">
      <Navbar />

      <main className="flex-1 pt-20 md:pt-28 pb-20 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto space-y-8 md:space-y-10 min-w-0">
        {/* Hero Header */}
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sage-50 border border-sage-200 text-sage-700 text-xs font-mono font-semibold tracking-wider">
                <Wrench className="w-3.5 h-3.5" />
                <span>BROWSER UTILITY SUITE // {TOOLS_REGISTRY.length} OFFLINE TOOLS</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-charcoal-900 tracking-tight leading-tight">
                Daily{' '}
                <span className="font-serif italic font-normal text-terracotta-600">
                  Client-Side
                </span>{' '}
                Toolkit
              </h1>
              <p className="text-sm sm:text-base text-charcoal-500 max-w-2xl leading-relaxed">
                Fast, ad-free developer, image, PDF, and Indian finance utilities running directly in your browser. Zero tracking, zero uploads, zero backend latency.
              </p>
            </div>

            {/* Prominent Privacy Badge */}
            <div className="glass-panel rounded-2xl px-4 py-3.5 border border-sage-300/80 bg-sage-50/70 flex items-center gap-3 max-w-md shrink-0">
              <div className="w-10 h-10 rounded-xl bg-sage-700 text-parchment-50 flex items-center justify-center shrink-0 shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <p className="text-xs font-mono text-charcoal-800 leading-snug">
                <span className="font-bold text-sage-800 block">
                  100% Client-Side Processing
                </span>
                Your files and data never leave your browser.
              </p>
            </div>
          </div>

          {/* Search Bar + Category Filter Pills */}
          <div className="glass-panel rounded-3xl p-4 sm:p-5 border border-parchment-300 space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-terracotta-600 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter tools by name, format, or keyword (e.g. json, webp, qr, pdf, stcg)..."
                  className="w-full pl-11 pr-10 py-2.5 rounded-2xl bg-parchment-50 border border-parchment-300 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-terracotta-600"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-charcoal-400 hover:text-charcoal-800"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={openPalette}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-charcoal-900 text-parchment-50 hover:bg-terracotta-600 text-xs font-mono font-semibold transition-colors shrink-0 shadow-sm"
              >
                <span>Quick Jump</span>
                <kbd className="px-1.5 py-0.5 rounded bg-charcoal-800 text-parchment-200 text-[10px]">
                  Ctrl+K
                </kbd>
              </button>
            </div>

            {/* Category Filter Pills: horizontal scroll on mobile, wrap on md+ */}
            <div className="flex overflow-x-auto no-scrollbar md:flex-wrap items-center gap-2 pb-1 md:pb-0">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all ${
                  activeCategory === 'all'
                    ? 'bg-charcoal-900 text-parchment-50 shadow-sm'
                    : 'bg-parchment-200/70 text-charcoal-700 hover:bg-parchment-200 border border-parchment-300/80'
                }`}
              >
                All ({TOOLS_REGISTRY.length})
              </button>
              {TOOL_CATEGORIES.map((cat) => {
                const count = TOOLS_REGISTRY.filter((t) => t.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all ${
                      activeCategory === cat.id
                        ? 'bg-charcoal-900 text-parchment-50 shadow-sm'
                        : 'bg-parchment-200/70 text-charcoal-700 hover:bg-parchment-200 border border-parchment-300/80'
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pinned / Recently Used Bar */}
        {quickBarTools.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
                <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                <span>Pinned &amp; Recently Used</span>
              </div>
              <span className="text-[11px] font-mono text-charcoal-400">
                Saved locally in browser
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {quickBarTools.map(({ tool, isPinned }) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}/`}
                  className="group inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-parchment-50 border border-parchment-300 hover:border-terracotta-500/70 shadow-sm transition-all hover:-translate-y-0.5"
                >
                  <ToolIcon
                    name={tool.iconName}
                    className="w-4 h-4 text-sage-700 group-hover:text-terracotta-600 transition-colors"
                  />
                  <span className="text-xs font-semibold text-charcoal-800 group-hover:text-terracotta-600">
                    {tool.shortTitle}
                  </span>
                  {isPinned && (
                    <Pin className="w-3 h-3 fill-terracotta-600 text-terracotta-600" />
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Directory Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-500">
            <span>
              Showing <strong className="text-charcoal-900">{filteredTools.length}</strong> of{' '}
              {TOOLS_REGISTRY.length} utilities
            </span>
            <span className="hidden sm:inline">Click the pin icon on any card to keep it handy</span>
          </div>

          {filteredTools.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center space-y-3 border border-parchment-300">
              <p className="text-base font-bold text-charcoal-900">
                No tools matched &ldquo;{search}&rdquo;
              </p>
              <p className="text-xs font-mono text-charcoal-500">
                Try clearing your filter or searching another keyword.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveCategory('all');
                }}
                className="px-4 py-2 rounded-xl bg-charcoal-900 text-parchment-50 text-xs font-mono font-semibold hover:bg-terracotta-600 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTools.map((tool) => {
                const cat = getCategoryMeta(tool.category);
                const isPinned = pinnedSlugs.includes(tool.slug);
                return (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}/`}
                    className={`min-w-0 max-w-full group glass-panel glass-panel-hover rounded-3xl p-5 border-l-4 ${
                      accentBorderMap[tool.category]
                    } flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-parchment-200 border border-parchment-300 text-charcoal-800 group-hover:bg-charcoal-900 group-hover:text-parchment-50 flex items-center justify-center transition-colors shrink-0">
                            <ToolIcon name={tool.iconName} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-500 block">
                              {cat.shortLabel}
                            </span>
                            <h2 className="text-base font-bold text-charcoal-900 group-hover:text-terracotta-600 transition-colors leading-snug">
                              {tool.title}
                            </h2>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(e, tool.slug)}
                          aria-label={isPinned ? `Unpin ${tool.title}` : `Pin ${tool.title}`}
                          title={isPinned ? 'Unpin tool' : 'Pin tool'}
                          className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                            isPinned
                              ? 'bg-terracotta-50 border-terracotta-500/40 text-terracotta-600'
                              : 'bg-parchment-100 border-parchment-300 text-charcoal-400 hover:text-terracotta-600'
                          }`}
                        >
                          <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-terracotta-600' : ''}`} />
                        </button>
                      </div>

                      <p className="text-xs text-charcoal-600 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-parchment-300/70 flex items-center justify-between text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sage-50 border border-sage-200 text-sage-700 font-semibold">
                        <ShieldCheck className="w-3 h-3" />
                        Client-Side
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-charcoal-700 group-hover:text-terracotta-600 transition-colors">
                        <span>Open Tool</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
