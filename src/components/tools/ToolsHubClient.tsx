'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShieldCheck,
  Star,
  Clock,
  ArrowUpRight,
  Wrench,
  X,
  UploadCloud,
  ClipboardPaste,
  FolderOpen,
  File as FileIcon,
  Trash2,
  Sparkles,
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
import { useToolTransfer } from '@/context/ToolTransferContext';
import {
  detectFilesContent,
  detectTextContent,
  type DetectionResult,
} from '@/lib/contentDetector';
import { formatBytes } from '@/lib/toolUtils';
import { ToolIcon } from './ToolIcon';

interface ActionSheetState {
  type: 'file' | 'text';
  files?: File[];
  text?: string;
  detection: DetectionResult;
}

const FEATURED_STUDIOS = [
  {
    slug: 'pdf-studio',
    title: 'PDF Studio',
    tagline: 'Reorder, rotate, watermark & sign',
    accent: 'border-amber-500/40 bg-amber-50/50 dark:bg-[#262018]/80',
  },
  {
    slug: 'csv-studio',
    title: 'CSV Studio',
    tagline: 'Filter, profile, dedupe & chart',
    accent: 'border-sage-300 bg-sage-50/50',
  },
  {
    slug: 'social-image-studio',
    title: 'Social Image Studio',
    tagline: 'IG, YouTube, X, LinkedIn & OG',
    accent: 'border-terracotta-200 bg-terracotta-50/50',
  },
  {
    slug: 'image-compressor',
    title: 'Image Compressor',
    tagline: 'Scale, shrink & preview live',
    accent: 'border-parchment-400 bg-parchment-200/50',
  },
] as const;

export default function ToolsHubClient() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | ToolCategoryId>('all');
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [globalDragging, setGlobalDragging] = useState(false);
  const [actionSheet, setActionSheet] = useState<ActionSheetState | null>(null);

  const universalFileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const { openPalette } = useCommandPalette();
  const { setTransferPayload, recentFiles, addRecentFiles, clearRecentFiles } = useToolTransfer();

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

  const handleFilesDetected = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;
      addRecentFiles(files);
      const detection = detectFilesContent(files);
      setActionSheet({ type: 'file', files, detection });
    },
    [addRecentFiles]
  );

  const handleTextDetected = useCallback((text: string) => {
    if (!text.trim()) return;
    const detection = detectTextContent(text);
    setActionSheet({ type: 'text', text, detection });
  }, []);

  // Global Ctrl+O (Open file), Ctrl+V (Paste), and Drag-and-Drop listeners across /tools
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        universalFileInputRef.current?.click();
      }
      if (e.key === 'Escape' && actionSheet) {
        setActionSheet(null);
      }
    };

    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      const items = Array.from(e.clipboardData?.files ?? []);
      if (items.length > 0) {
        e.preventDefault();
        handleFilesDetected(items);
        return;
      }
      const text = e.clipboardData?.getData('text/plain');
      if (text && text.trim()) {
        e.preventDefault();
        handleTextDetected(text);
      }
    };

    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      setGlobalDragging(true);
    };

    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
    };

    const onDragLeave = () => {
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setGlobalDragging(false);
      }
    };

    const onDrop = (e: DragEvent) => {
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (files.length === 0) return;
      e.preventDefault();
      dragDepthRef.current = 0;
      setGlobalDragging(false);
      handleFilesDetected(files);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [actionSheet, handleFilesDetected, handleTextDetected]);

  const handleLaunchSuggestedTool = (slug: string) => {
    if (!actionSheet) return;
    setTransferPayload({
      type: actionSheet.type,
      files: actionSheet.files,
      text: actionSheet.text,
      detectedKind: actionSheet.detection.detectedKind,
      timestamp: Date.now(),
    });
    setActionSheet(null);
    router.push(`/tools/${slug}/`);
  };

  const handleClipboardButton = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        handleTextDetected(text);
      }
    } catch {
      universalFileInputRef.current?.click();
    }
  };

  const handleTogglePin = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedSlugs(togglePinnedTool(slug));
  };

  const pinnedTools = useMemo(
    () =>
      pinnedSlugs
        .map((slug) => TOOLS_REGISTRY.find((t) => t.slug === slug))
        .filter((t): t is ToolDefinition => Boolean(t)),
    [pinnedSlugs]
  );

  const recentTools = useMemo(
    () =>
      recentSlugs
        .filter((slug) => !pinnedSlugs.includes(slug))
        .map((slug) => TOOLS_REGISTRY.find((t) => t.slug === slug))
        .filter((t): t is ToolDefinition => Boolean(t)),
    [recentSlugs, pinnedSlugs]
  );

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

      {/* Hidden input for Universal Drop / Ctrl+O */}
      <input
        ref={universalFileInputRef}
        type="file"
        multiple
        onChange={(e) => {
          const list = Array.from(e.target.files ?? []);
          if (list.length > 0) handleFilesDetected(list);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Global Drag Overlay */}
      {globalDragging && (
        <div className="fixed inset-0 z-[90] bg-[#18181B]/55 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-none">
          <div className="max-w-lg w-full rounded-3xl bg-parchment-50 border-2 border-dashed border-terracotta-600 p-10 text-center space-y-3 shadow-2xl">
            <UploadCloud className="w-12 h-12 text-terracotta-600 mx-auto animate-bounce" />
            <div className="text-xl font-extrabold text-charcoal-900">
              Drop anywhere to detect &amp; launch tool
            </div>
            <p className="text-xs font-mono text-charcoal-500">
              Zero uploads — handed off locally in browser memory
            </p>
          </div>
        </div>
      )}

      {/* Smart Action Sheet Modal */}
      {actionSheet && (
        <div
          className="fixed inset-0 z-[95] bg-[#18181B]/55 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActionSheet(null)}
        >
          <div
            className="max-w-xl w-full rounded-3xl bg-parchment-50 border border-parchment-300 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sage-100 border border-sage-200 text-sage-800 text-[10px] font-mono font-bold uppercase">
                  <Sparkles className="w-3 h-3" />
                  {actionSheet.detection.detectedKind}
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-charcoal-900 break-words">
                  {actionSheet.detection.summary}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActionSheet(null)}
                className="p-1.5 rounded-lg text-charcoal-500 hover:bg-parchment-200"
                aria-label="Close action sheet"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionSheet.text && (
              <div className="p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-[11px] text-charcoal-700 max-h-24 overflow-hidden break-all">
                {actionSheet.text.slice(0, 220)}
                {actionSheet.text.length > 220 ? '…' : ''}
              </div>
            )}

            <div className="space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-charcoal-500">
                Open directly in matching tool (zero re-upload)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {actionSheet.detection.suggestions.map((s) => {
                  const tool = TOOLS_REGISTRY.find((t) => t.slug === s.slug);
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      onClick={() => handleLaunchSuggestedTool(s.slug)}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-parchment-100 hover:bg-charcoal-900 hover:text-parchment-50 dark:hover:text-[#141210] border border-parchment-300 text-left transition-all group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-parchment-200 group-hover:bg-terracotta-600 text-charcoal-800 group-hover:text-parchment-50 flex items-center justify-center shrink-0">
                        {tool && <ToolIcon name={tool.iconName} className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{s.title}</div>
                        <div className="text-[11px] font-mono text-charcoal-500 group-hover:text-parchment-300 truncate">
                          {s.reason}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 pt-20 md:pt-28 pb-20 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto space-y-8 md:space-y-10 min-w-0">
        {/* Hero Header */}
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-3 min-w-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sage-50 border border-sage-200 text-sage-700 text-xs font-mono font-semibold tracking-wider">
                <Wrench className="w-3.5 h-3.5 shrink-0" />
                <span>BROWSER UTILITY SUITE // {TOOLS_REGISTRY.length} OFFLINE TOOLS</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-charcoal-900 tracking-tight leading-tight">
                Local-First{' '}
                <span className="font-serif italic font-normal text-terracotta-600">
                  Power Workstation
                </span>
              </h1>
              <p className="text-sm sm:text-base text-charcoal-500 max-w-2xl leading-relaxed">
                Drop any file or paste anywhere to launch the right studio tool with zero re-uploads. Fast, ad-free, and 100% browser-native.
              </p>
            </div>

            {/* Privacy Badge */}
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

          {/* Universal Drop & Global Paste Hero Card */}
          <div
            onClick={() => universalFileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                universalFileInputRef.current?.click();
              }
            }}
            className="cursor-pointer rounded-3xl border-2 border-dashed border-parchment-400 hover:border-terracotta-600 bg-gradient-to-br from-parchment-50 via-parchment-100/90 to-sage-50/60 p-5 sm:p-6 shadow-glass transition-all group"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-terracotta-50 border border-terracotta-200 text-terracotta-600 group-hover:bg-terracotta-600 group-hover:text-parchment-50 flex items-center justify-center shrink-0 transition-colors">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-charcoal-900">
                    Universal Drop — Drop any file or press{' '}
                    <span className="hidden md:inline font-mono text-terracotta-600">Ctrl+V</span>
                    <span className="md:hidden text-terracotta-600">Tap to Choose File / Paste</span>
                  </div>
                  <div className="text-[11px] font-mono text-charcoal-500 flex flex-wrap items-center gap-1.5">
                    <span>Image</span>
                    <span>•</span>
                    <span>PDF</span>
                    <span>•</span>
                    <span>CSV</span>
                    <span>•</span>
                    <span>JSON</span>
                    <span>•</span>
                    <span>ZIP</span>
                    <span>•</span>
                    <span>Audio</span>
                    <span>•</span>
                    <span>Video</span>
                    <span>•</span>
                    <span>SVG</span>
                  </div>
                </div>
              </div>

              <div
                className="flex flex-wrap items-center gap-2 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => universalFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-semibold transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Open File</span>
                  <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-charcoal-800 dark:bg-[#26221E]/15 dark:text-[#141210] text-[10px]">
                    Ctrl+O
                  </kbd>
                </button>
                <button
                  type="button"
                  onClick={handleClipboardButton}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-parchment-50 hover:bg-parchment-200 border border-parchment-300 text-charcoal-800 text-xs font-mono font-semibold transition-colors"
                >
                  <ClipboardPaste className="w-3.5 h-3.5 text-sage-700" />
                  <span>Paste</span>
                  <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-parchment-200 text-[10px]">
                    Ctrl+V
                  </kbd>
                </button>
                <button
                  type="button"
                  onClick={openPalette}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-parchment-200/80 hover:bg-parchment-300 text-charcoal-800 text-xs font-mono font-semibold transition-colors"
                >
                  <Search className="w-3.5 h-3.5 text-terracotta-600" />
                  <span>Ctrl+K</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Studio Spotlight Row */}
        <section className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
              Featured Studio Workspaces
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURED_STUDIOS.map((studio) => (
              <Link
                key={studio.slug}
                href={`/tools/${studio.slug}/`}
                className={`group rounded-3xl p-4 border ${studio.accent} hover:border-terracotta-500 transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-3 shadow-sm min-w-0`}
              >
                {/* Stylized Mini Preview Graphic */}
                <div className="h-24 rounded-2xl bg-parchment-50/90 border border-parchment-300/80 p-3 flex items-center justify-center overflow-hidden">
                  {studio.slug === 'pdf-studio' && (
                    <div className="flex items-center gap-2">
                      {[1, 2, 3].map((p) => (
                        <div
                          key={p}
                          className={`w-10 h-14 rounded-lg border border-parchment-400 bg-parchment-100 flex flex-col justify-between p-1.5 shadow-sm ${
                            p === 2 ? '-translate-y-1 border-terracotta-500' : ''
                          }`}
                        >
                          <div className="h-1 w-5 bg-charcoal-300 rounded" />
                          <div className="space-y-1">
                            <div className="h-1 w-6 bg-charcoal-200 rounded" />
                            <div className="h-1 w-4 bg-charcoal-200 rounded" />
                          </div>
                          <span className="text-[8px] font-mono font-bold text-terracotta-600">
                            P{p}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {studio.slug === 'csv-studio' && (
                    <div className="w-full space-y-1.5 font-mono text-[9px]">
                      <div className="grid grid-cols-3 gap-1 bg-sage-100 px-2 py-1 rounded text-sage-800 font-bold">
                        <span>Symbol</span>
                        <span>Qty</span>
                        <span>Value</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 px-2 text-charcoal-700">
                        <span>INFY</span>
                        <span>120</span>
                        <span>₹1.8L</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 px-2 text-charcoal-500">
                        <span>TCS</span>
                        <span>45</span>
                        <span>₹1.7L</span>
                      </div>
                    </div>
                  )}

                  {studio.slug === 'social-image-studio' && (
                    <div className="flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-lg border-2 border-dashed border-terracotta-500 bg-terracotta-50 flex items-center justify-center font-mono text-[9px] font-bold text-terracotta-700">
                        1:1
                      </div>
                      <div className="w-16 h-9 rounded-lg border-2 border-sage-700 bg-sage-50 flex items-center justify-center font-mono text-[9px] font-bold text-sage-800">
                        16:9
                      </div>
                      <div className="w-7 h-12 rounded-lg border border-charcoal-400 bg-parchment-200 flex items-center justify-center font-mono text-[8px] font-bold text-charcoal-700">
                        9:16
                      </div>
                    </div>
                  )}

                  {studio.slug === 'image-compressor' && (
                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="px-2 py-1 rounded-lg bg-parchment-200 text-charcoal-700 font-bold">
                        4.2 MB
                      </span>
                      <span className="text-terracotta-600 font-bold">→</span>
                      <span className="px-2 py-1 rounded-lg bg-sage-700 text-parchment-50 font-bold">
                        980 KB
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-charcoal-900 group-hover:text-terracotta-600 transition-colors truncate">
                      {studio.title}
                    </div>
                    <div className="text-[11px] font-mono text-charcoal-600 truncate">
                      {studio.tagline}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-charcoal-500 group-hover:text-terracotta-600 shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Pinned Favorites & Recent Tools + Recent Local Files */}
        {(pinnedTools.length > 0 || recentTools.length > 0 || recentFiles.length > 0) && (
          <section className="space-y-4">
            {pinnedTools.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
                  <Star className="w-3.5 h-3.5 fill-terracotta-600 text-terracotta-600" />
                  <span>Pinned Favorites</span>
                </div>
                <div className="flex overflow-x-auto no-scrollbar md:flex-wrap gap-2 pb-1">
                  {pinnedTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}/`}
                      className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-terracotta-50/70 border border-terracotta-200 hover:border-terracotta-600 text-xs font-semibold text-charcoal-900 shadow-sm transition-all"
                    >
                      <ToolIcon name={tool.iconName} className="w-3.5 h-3.5 text-terracotta-600" />
                      <span>{tool.shortTitle}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {recentTools.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
                  <Clock className="w-3.5 h-3.5 text-sage-700" />
                  <span>Recently Used Tools</span>
                </div>
                <div className="flex overflow-x-auto no-scrollbar md:flex-wrap gap-2 pb-1">
                  {recentTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}/`}
                      className="shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-parchment-50 border border-parchment-300 hover:border-sage-700 text-xs font-medium text-charcoal-800 shadow-sm transition-all"
                    >
                      <ToolIcon name={tool.iconName} className="w-3.5 h-3.5 text-sage-700" />
                      <span>{tool.shortTitle}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {recentFiles.length > 0 && (
              <div className="rounded-2xl bg-parchment-50/85 border border-parchment-300 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="font-bold uppercase tracking-wider text-charcoal-700">
                      Recent Local Files
                    </span>
                    <span className="text-[11px] text-charcoal-500">
                      • Stored only in this browser
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={clearRecentFiles}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-charcoal-500 hover:text-terracotta-600"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                </div>

                <div className="flex overflow-x-auto no-scrollbar md:flex-wrap gap-2 pb-1">
                  {recentFiles.map((rf) => (
                    <div
                      key={rf.id}
                      className="shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs"
                    >
                      {rf.thumbnailDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={rf.thumbnailDataUrl}
                          alt={rf.name}
                          className="w-6 h-6 rounded object-cover border border-parchment-300 shrink-0"
                        />
                      ) : (
                        <FileIcon className="w-4 h-4 text-sage-700 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-semibold text-charcoal-900 max-w-[160px] truncate">
                          {rf.name}
                        </div>
                        <div className="font-mono text-[10px] text-charcoal-500">
                          {formatBytes(rf.size)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Search Bar + Category Filter Pills */}
        <section className="glass-panel rounded-3xl p-4 sm:p-5 border border-parchment-300 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-terracotta-600 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter all 44 tools by name, format, or keyword (e.g. csv, pdf, exif, yaml, invoice)..."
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
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600 text-xs font-mono font-semibold transition-colors shrink-0 shadow-sm"
            >
              <span>Quick Jump</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-charcoal-800 text-parchment-200 dark:bg-[#26221E]/15 dark:text-[#141210] text-[10px]">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex overflow-x-auto no-scrollbar md:flex-wrap items-center gap-2 pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all ${
                activeCategory === 'all'
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] shadow-sm'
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
                      ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] shadow-sm'
                      : 'bg-parchment-200/70 text-charcoal-700 hover:bg-parchment-200 border border-parchment-300/80'
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Directory Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-500">
            <span>
              Showing <strong className="text-charcoal-900">{filteredTools.length}</strong> of{' '}
              {TOOLS_REGISTRY.length} utilities
            </span>
            <span className="hidden sm:inline">Star ★ any card to pin it to Pinned Favorites</span>
          </div>

          {filteredTools.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center space-y-3 border border-parchment-300">
              <p className="text-base font-bold text-charcoal-900">
                No tools matched &ldquo;{search}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveCategory('all');
                }}
                className="px-4 py-2 rounded-xl bg-charcoal-900 text-parchment-50 dark:text-[#141210] text-xs font-mono font-semibold hover:bg-terracotta-600 transition-colors"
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
                          <div className="w-10 h-10 rounded-xl bg-parchment-200 border border-parchment-300 text-charcoal-800 group-hover:bg-charcoal-900 group-hover:text-parchment-50 dark:group-hover:text-[#141210] flex items-center justify-center transition-colors shrink-0">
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
                          aria-label={isPinned ? `Unstar ${tool.title}` : `Star ${tool.title}`}
                          title={isPinned ? 'Remove favorite' : 'Star as favorite'}
                          className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                            isPinned
                              ? 'bg-terracotta-50 border-terracotta-500/40 text-terracotta-600'
                              : 'bg-parchment-100 border-parchment-300 text-charcoal-400 hover:text-terracotta-600'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-terracotta-600' : ''}`} />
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
