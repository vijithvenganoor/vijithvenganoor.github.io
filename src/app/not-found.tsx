'use client';

import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { Search, Home, Wrench, Headphones, BookOpen, Compass } from 'lucide-react';

export default function NotFound() {
  const { openPalette } = useCommandPalette();

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-parchment-100 text-charcoal-900">
      <Navbar />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-16 flex flex-col items-center justify-center text-center">
        <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-parchment-300 shadow-watercolor w-full space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-50 border border-terracotta-200 text-terracotta-700 text-xs font-mono font-bold uppercase tracking-widest">
            <Compass className="w-3.5 h-3.5" />
            <span>Status Code // 404</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-charcoal-900">
            404 —{' '}
            <span className="font-serif italic font-normal text-terracotta-600">
              Off the Chart
            </span>
          </h1>

          <p className="text-sm sm:text-base text-charcoal-600 max-w-lg mx-auto leading-relaxed">
            The route you requested drifted beyond the studio canvas. Jump back to a core
            workspace or search across all 44 offline browser tools.
          </p>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={openPalette}
              className="min-h-[44px] inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs sm:text-sm font-mono font-semibold transition-colors shadow-md"
            >
              <Search className="w-4 h-4 text-terracotta-500 dark:text-[#C85A32]" />
              <span>Open Tool Search</span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-charcoal-800 border border-charcoal-700 text-parchment-200 dark:bg-[#26221E]/15 dark:border-[#26221E]/25 dark:text-[#141210]">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="pt-6 border-t border-parchment-300/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <Link
              href="/"
              className="group min-h-[44px] rounded-2xl p-3.5 bg-parchment-50/90 border border-parchment-300 hover:border-terracotta-500/60 transition-all space-y-1"
            >
              <Home className="w-4 h-4 text-charcoal-700 group-hover:text-terracotta-600" />
              <div className="text-xs font-mono font-bold text-charcoal-900">Home</div>
              <div className="text-[11px] text-charcoal-500">Portfolio &amp; 3D Hero</div>
            </Link>

            <Link
              href="/tools/"
              className="group min-h-[44px] rounded-2xl p-3.5 bg-sage-50/80 border border-sage-200 hover:border-sage-600 transition-all space-y-1"
            >
              <Wrench className="w-4 h-4 text-sage-700" />
              <div className="text-xs font-mono font-bold text-charcoal-900">44 Tools</div>
              <div className="text-[11px] text-charcoal-500">Zero-upload utilities</div>
            </Link>

            <Link
              href="/focus/"
              className="group min-h-[44px] rounded-2xl p-3.5 bg-terracotta-50/70 border border-terracotta-200/80 hover:border-terracotta-500 transition-all space-y-1"
            >
              <Headphones className="w-4 h-4 text-terracotta-600" />
              <div className="text-xs font-mono font-bold text-charcoal-900">Focus Studio</div>
              <div className="text-[11px] text-charcoal-500">Ambient WebGL</div>
            </Link>

            <Link
              href="/notes/"
              className="group min-h-[44px] rounded-2xl p-3.5 bg-parchment-50/90 border border-parchment-300 hover:border-charcoal-700 transition-all space-y-1"
            >
              <BookOpen className="w-4 h-4 text-sage-700" />
              <div className="text-xs font-mono font-bold text-charcoal-900">Notes</div>
              <div className="text-[11px] text-charcoal-500">Engineering blog</div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
