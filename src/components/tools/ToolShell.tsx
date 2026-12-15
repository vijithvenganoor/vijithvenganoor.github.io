'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  ShieldCheck,
  Star,
  ArrowLeft,
  Search,
  ChevronDown,
  ArrowRightCircle,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import {
  TOOLS_REGISTRY,
  TOOL_CATEGORIES,
  getCategoryMeta,
  type ToolDefinition,
} from '@/lib/toolsRegistry';
import {
  getPinnedToolSlugs,
  recordRecentTool,
  togglePinnedTool,
} from '@/lib/toolStorage';
import { getToolFaqs } from '@/lib/toolFaqs';
import { trackToolEvent } from '@/lib/analytics';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { useToolTransfer, type TransferPayload } from '@/context/ToolTransferContext';
import { ToolIcon } from './ToolIcon';

export interface ToolChainAction {
  label: string;
  targetSlug: string;
  getPayload: () => Omit<TransferPayload, 'timestamp'> | null;
}

interface ToolChainContextType {
  setChainActions: React.Dispatch<React.SetStateAction<ToolChainAction[]>>;
}

const ToolChainContext = createContext<ToolChainContextType | undefined>(undefined);

export function useToolChain(actions: ToolChainAction[], deps: React.DependencyList) {
  const ctx = useContext(ToolChainContext);
  useEffect(() => {
    if (!ctx) return;
    ctx.setChainActions(actions);
    return () => ctx.setChainActions([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export default function ToolShell({
  tool,
  chainActions: propChainActions,
  children,
}: {
  tool: ToolDefinition;
  chainActions?: ToolChainAction[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { openPalette } = useCommandPalette();
  const { setTransferPayload, addRecentFiles } = useToolTransfer();
  const [pinned, setPinned] = useState(false);
  const [registeredActions, setRegisteredActions] = useState<ToolChainAction[]>([]);

  useEffect(() => {
    window.__vjActiveToolSlug = tool.slug;
    recordRecentTool(tool.slug);
    setPinned(getPinnedToolSlugs().includes(tool.slug));
    trackToolEvent(tool.slug, 'run');
    return () => {
      if (window.__vjActiveToolSlug === tool.slug) {
        window.__vjActiveToolSlug = undefined;
      }
    };
  }, [tool.slug]);

  const handleTogglePin = () => {
    const updated = togglePinnedTool(tool.slug);
    setPinned(updated.includes(tool.slug));
  };

  const activeChainActions =
    propChainActions && propChainActions.length > 0 ? propChainActions : registeredActions;

  const handleChain = (action: ToolChainAction) => {
    const raw = action.getPayload();
    if (!raw) return;
    if (raw.files && raw.files.length > 0) {
      addRecentFiles(raw.files);
    }
    setTransferPayload({
      ...raw,
      timestamp: Date.now(),
    });
    router.push(`/tools/${action.targetSlug}/`);
  };

  const category = getCategoryMeta(tool.category);
  const faqs = getToolFaqs(tool);

  return (
    <ToolChainContext.Provider value={{ setChainActions: setRegisteredActions }}>
      <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col">
        <Navbar />

        <main className="flex-1 pt-20 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full min-w-0 mx-auto">
          {/* Top Breadcrumbs + Quick Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-parchment-300/90">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center flex-wrap gap-1.5 text-xs font-mono text-charcoal-500"
            >
              <Link href="/" className="hover:text-terracotta-600 transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-charcoal-400" />
              <Link href="/tools/" className="hover:text-terracotta-600 transition-colors">
                Tools
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-charcoal-400" />
              <span className="text-charcoal-900 font-semibold">{tool.title}</span>
            </nav>

            {/* Switcher + Favorite Star + Cmd+K */}
            <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
              <div className="relative min-w-0 max-w-full">
                <select
                  aria-label="Switch tool"
                  value={tool.slug}
                  onChange={(e) => router.push(`/tools/${e.target.value}/`)}
                  className="appearance-none max-w-full pl-3 pr-8 py-1.5 rounded-xl bg-parchment-50 border border-parchment-300 text-xs font-mono font-medium text-charcoal-800 focus:outline-none focus:border-terracotta-600 cursor-pointer shadow-sm"
                >
                  {TOOL_CATEGORIES.map((cat) => (
                    <optgroup key={cat.id} label={cat.label}>
                      {TOOLS_REGISTRY.filter((t) => t.category === cat.id).map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.shortTitle}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-charcoal-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="button"
                onClick={handleTogglePin}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
                  pinned
                    ? 'bg-terracotta-50 border-terracotta-500/50 text-terracotta-700'
                    : 'bg-parchment-50 border-parchment-300 text-charcoal-700 hover:border-terracotta-500/50'
                }`}
                title={pinned ? 'Remove from Pinned Favorites' : 'Add to Pinned Favorites'}
              >
                <Star className={`w-3.5 h-3.5 ${pinned ? 'fill-terracotta-600 text-terracotta-600' : ''}`} />
                <span>{pinned ? 'Starred' : 'Star'}</span>
              </button>

              <button
                type="button"
                onClick={openPalette}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium bg-parchment-200/80 border border-parchment-300 text-charcoal-700 hover:border-charcoal-500 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-terracotta-600" />
                <span>⌘K</span>
              </button>
            </div>
          </div>

          {/* Tool Header */}
          <div className="py-6 sm:py-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sage-100 border border-sage-200 text-sage-700 flex items-center justify-center shrink-0 shadow-sm">
                <ToolIcon name={tool.iconName} className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-parchment-200 border border-parchment-300 text-[10px] font-mono font-bold uppercase tracking-wider text-charcoal-700">
                    {category.label}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sage-50 border border-sage-200 text-[10px] font-mono font-semibold text-sage-700">
                    <ShieldCheck className="w-3 h-3" />
                    Client-Side • Zero Upload
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-charcoal-900">
                  {tool.title}
                </h1>
                <p className="text-sm sm:text-base text-charcoal-500 max-w-2xl">
                  {tool.description}
                </p>
              </div>
            </div>

            <Link
              href="/tools/"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-charcoal-600 hover:text-terracotta-600 transition-colors w-fit shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Utility Suite</span>
            </Link>
          </div>

          {/* 1-Click Tool Chaining Bar (if active tool registered chain actions) */}
          {activeChainActions.length > 0 && (
            <div className="mb-5 rounded-2xl px-4 py-2.5 bg-sage-50/80 border border-sage-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sage-800">
                1-Click Chain Output
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {activeChainActions.map((act) => (
                  <button
                    key={act.targetSlug + act.label}
                    type="button"
                    onClick={() => handleChain(act)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-parchment-50 hover:bg-charcoal-900 text-charcoal-900 hover:text-parchment-50 dark:hover:text-[#141210] border border-sage-300 text-xs font-mono font-semibold transition-colors shadow-sm"
                  >
                    <ArrowRightCircle className="w-3.5 h-3.5 text-terracotta-600" />
                    <span>{act.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Tool Canvas */}
          <section className="min-w-0 max-w-full">{children}</section>

          {/* Collapsible FAQ Accordion (synced with FAQPage JSON-LD) */}
          <section className="mt-10 pt-8 border-t border-parchment-300/80 space-y-4">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-700">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl bg-parchment-50/90 border border-parchment-300 px-4 sm:px-5 py-3.5 shadow-sm"
                >
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-semibold text-charcoal-900">
                    <span>{faq.question}</span>
                    <ChevronDown className="w-4 h-4 text-charcoal-500 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </main>

        {/* Subtle Footer */}
        <footer className="border-t border-parchment-300/80 py-6 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-charcoal-500">
          <span>
            100% Client-Side Processing — Your files and data never leave your browser.
          </span>
          <div className="flex items-center gap-4">
            <Link href="/tools/" className="hover:text-terracotta-600 transition-colors">
              All {TOOLS_REGISTRY.length} Tools
            </Link>
            <Link href="/" className="hover:text-terracotta-600 transition-colors">
              Vijith V S Portfolio
            </Link>
          </div>
        </footer>
      </div>
    </ToolChainContext.Provider>
  );
}
