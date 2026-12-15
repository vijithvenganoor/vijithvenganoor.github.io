'use client';

import React, { useState } from 'react';
import { useArcade } from '@/context/ArcadeContext';
import {
  Sparkles,
  ArrowUpRight,
  Smartphone,
  TrendingUp,
  MapPin,
  Gamepad2,
  Compass,
  Code2,
  ExternalLink,
  Github,
  Layers,
  ChevronRight,
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  badge: string;
  tagline: string;
  category: 'mobile' | 'fintech' | 'web' | 'opensource';
  categoryLabel: string;
  stack: string[];
  description: string;
  features: string[];
  icon: React.ElementType;
  accentColor: string;
  githubUrl?: string;
  liveUrl?: string;
  liveLabel?: string;
}

const PRODUCTS: Product[] = [
  {
    id: 'bytebuddy',
    name: 'ByteBuddy (ScreenTimePet)',
    badge: 'AI DIGITAL WELLBEING',
    tagline: 'Floating interactive companion that helps beat smartphone distraction',
    category: 'mobile',
    categoryLabel: 'Mobile & AI Companion',
    icon: Smartphone,
    accentColor: 'border-l-forest-700 bg-sage-50/60',
    stack: ['React Native (Expo)', 'Kotlin Native Overlay', 'Lottie State Machine', 'Local SQLite'],
    description:
      'An Android digital wellbeing companion featuring Milo the puppy—a reactive on-screen pet rendered via Kotlin SYSTEM_ALERT_WINDOW overlays. Milo reacts to compulsive app opens with dynamic interventions, state machines (play, sleep, idle, butterfly catch), and gamified recovery quests.',
    features: [
      'Foreground Kotlin Service using WindowManager overlay for persistent desktop interactions.',
      'UsageStatsManager telemetry monitoring real-time app switches without battery drain.',
      'Graduated intervention ladder from subtle reminders to fullscreen focus locks.',
      'Zero cloud dependency: 100% private on-device SQLite database.',
    ],
    liveUrl: 'https://play.google.com/store/apps/details?id=com.vijithvs.bytebuddy',
    liveLabel: 'Get it on Google Play',
  },
  {
    id: 'swingharvest',
    name: 'SwingHarvest',
    badge: 'FINTECH ANALYTICS SAAS',
    tagline: 'Swing trading capital gains analytics & trade ledger intelligence for Indian equities',
    category: 'fintech',
    categoryLabel: 'FinTech & SaaS',
    icon: TrendingUp,
    accentColor: 'border-l-terracotta-600 bg-terracotta-50/60',
    stack: ['Next.js', 'Supabase', 'Cloudflare Pages', 'Cloudflare Workers', 'Tailwind CSS'],
    description:
      'Engineered specifically for Indian retail equity traders on Zerodha, Groww, and Upstox to analyze realized Short-Term and Long-Term Capital Gains (STCG/LTCG), track swing trade expectancy, and reconcile multi-broker dividend ledgers.',
    features: [
      'Automated broker contract note parsing and trade ledger normalization.',
      'Real-time FIFO/weighted average capital gains calculator factoring Section 111A and 112A rules.',
      'Interactive trade journal analytics covering win rate, R-multiples, and drawdown.',
      'Deployed on Cloudflare Workers edge network with Supabase Row Level Security.',
    ],
    liveUrl: 'https://swingharvest.com',
    liveLabel: 'Open Live Project',
  },
  {
    id: 'toms-adventure',
    name: "Tom's Adventure World",
    badge: 'PUBLISHED GOOGLE PLAY GAME',
    tagline: 'Retro platformer adventure game designed and published on Android',
    category: 'mobile',
    categoryLabel: 'Game Development',
    icon: Gamepad2,
    accentColor: 'border-l-emerald-600 bg-emerald-50/60 dark:bg-[#19241E]/85',
    stack: ['Unity 2D', 'C#', 'Android SDK', 'Google Play Store'],
    description:
      'A classic side-scrolling platformer featuring custom physics, responsive touch controls, multi-world level progression, and enemy pathfinding algorithms published to the Google Play Store.',
    features: [
      'Engineered smooth 60fps platformer physics and mobile touch input handling.',
      'Custom level tilemaps, particle systems, and retro audio design.',
      'Published and maintained on Google Play Store with thousands of level plays.',
    ],
    liveUrl: 'https://play.google.com/store/apps/details?id=com.vijithvs.tomsadventureworld',
    liveLabel: 'Get it on Google Play',
  },
  {
    id: 'azhimala-guide',
    name: 'Azhimala Guide',
    badge: 'DESTINATION & TOURISM PLATFORM',
    tagline: 'Regional coastal travel portal for Kerala’s iconic seaside landmark',
    category: 'web',
    categoryLabel: 'Creative & Web',
    icon: Compass,
    accentColor: 'border-l-blue-600 bg-blue-50/60 dark:bg-[#192028]/85',
    stack: ['Next.js', 'Cloudflare Pages', 'SEO Architecture', 'Affiliate Engine'],
    description:
      'A high-performance regional guide dedicated to the monumental 58-ft Azhimala Shiva statue and southern Kerala coastline, ranking organically for regional travel and hospitality queries.',
    features: [
      'Static-site generation with 100/100 Lighthouse performance scores.',
      'Rich structured data schema for tourist attractions, routes, and local weather forecasts.',
      'Automated edge deployment via Cloudflare Pages with zero server overhead.',
    ],
    liveUrl: 'https://azhimalaguide.com',
    liveLabel: 'Open Live Project',
  },
  {
    id: 'queryhelper',
    name: 'queryhelper & .NET Dev Tools',
    badge: 'OPEN SOURCE UTILITIES',
    tagline: 'ADO.NET 4.0 querying engine, model generator & iTextSharp chart renderer',
    category: 'opensource',
    categoryLabel: 'Open Source',
    icon: Code2,
    accentColor: 'border-l-charcoal-700 bg-parchment-200/60',
    stack: ['C#', 'ADO.NET', 'SQL Server', 'iTextSharp', 'GitHub'],
    description:
      'A suite of developer utilities including `queryhelper` (lightweight ADO.NET query helper and POCO model generator), `PDFChart` (iTextSharp charting utility), and automated timesheet and SQL interval tools.',
    features: [
      'Fast, dependency-free database querying and automatic C# POCO mapping.',
      'PDF chart rendering for automated report generation in enterprise .NET apps.',
      'Clean developer ergonomics with transparent parameter binding.',
    ],
    githubUrl: 'https://github.com/vijithvenganoor',
  },
];

export default function ProductsSection() {
  const { openHub, playGame } = useArcade();
  const [activeTab, setActiveTab] = useState<'all' | 'mobile' | 'fintech' | 'web' | 'opensource'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts =
    activeTab === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeTab);

  return (
    <section
      id="products"
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto relative z-20 overflow-hidden"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 min-w-0">
        <div className="space-y-3 min-w-0">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-50 border border-terracotta-100 text-terracotta-600 text-xs font-mono font-semibold tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SECTION 02 // BUILT &amp; SHIPPED</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-charcoal-900 tracking-tight">
            Indie Products &amp; <span className="font-serif italic font-normal text-forest-700">Digital Builds</span>
          </h2>
          <p className="text-charcoal-500 max-w-2xl text-sm sm:text-base leading-relaxed">
            From native Android wellbeing companions with on-screen pet state machines to swing-trading analytics platforms and coastal travel portals.
          </p>
        </div>

        {/* Filter Pills: single-row horizontal scroll on mobile */}
        <div className="w-full md:w-auto flex overflow-x-auto no-scrollbar md:flex-wrap gap-1.5 p-1.5 rounded-2xl bg-parchment-200/80 border border-parchment-300">
          {(
            [
              { id: 'all', label: 'All Products' },
              { id: 'mobile', label: 'Mobile & AI' },
              { id: 'fintech', label: 'FinTech' },
              { id: 'web', label: 'Creative & Web' },
              { id: 'opensource', label: 'Open Source' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2 md:py-1.5 rounded-xl text-xs font-mono font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] shadow-sm'
                  : 'text-charcoal-600 hover:text-charcoal-900 hover:bg-parchment-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Mini-Games Arcade Banner */}
      <div className="mb-10 glass-panel rounded-3xl p-5 sm:p-7 border border-terracotta-200/80 bg-gradient-to-r from-parchment-100 via-terracotta-50/40 to-sage-50/40 shadow-watercolor flex flex-col lg:flex-row lg:items-center justify-between gap-5 min-w-0">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#18181B] dark:bg-[#0D0C0B] border border-transparent dark:border-[#2F2A25] text-cyan-400 flex items-center justify-center shadow-md shrink-0">
            <Gamepad2 className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-terracotta-600">
                HTML5 Canvas Arcade Lab
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-charcoal-900">
              Take a Break: Play 3 Built-In Mini-Games
            </h3>
            <p className="text-xs text-charcoal-600">
              Cyberpunk Snake • Neon Brick Breaker • Astro Dodger. 60fps canvas physics, synthesized sound &amp; zero install.
            </p>
          </div>
        </div>

        <div className="w-full lg:w-auto flex overflow-x-auto no-scrollbar lg:flex-wrap items-center gap-2 pb-1 lg:pb-0 shrink-0">
          <button
            onClick={() => playGame('snake')}
            className="shrink-0 whitespace-nowrap px-3.5 py-2 md:py-1.5 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors shadow-sm"
          >
            🐍 Snake
          </button>
          <button
            onClick={() => playGame('breakout')}
            className="shrink-0 whitespace-nowrap px-3.5 py-2 md:py-1.5 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors shadow-sm"
          >
            🧱 Breakout
          </button>
          <button
            onClick={() => playGame('dodger')}
            className="shrink-0 whitespace-nowrap px-3.5 py-2 md:py-1.5 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors shadow-sm"
          >
            🚀 Dodger
          </button>
          <button
            onClick={openHub}
            className="shrink-0 whitespace-nowrap px-3.5 py-2 md:py-1.5 rounded-xl bg-sage-700 hover:bg-sage-800 text-parchment-50 text-xs font-mono font-bold transition-colors shadow-sm"
          >
            Open Arcade Hub ↗
          </button>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-w-0">
        {filteredProducts.map((product) => {
          const Icon = product.icon;
          return (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className={`min-w-0 max-w-full glass-panel glass-panel-hover rounded-3xl p-6 border-l-4 ${product.accentColor} flex flex-col justify-between cursor-pointer group`}
            >
              <div className="space-y-4">
                {/* Card Top */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-widest font-bold uppercase text-charcoal-500">
                    {product.badge}
                  </span>
                  <div className="p-2 rounded-xl bg-parchment-200 text-charcoal-800 group-hover:bg-charcoal-900 group-hover:text-parchment-50 dark:group-hover:text-[#141210] transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Title & Tagline */}
                <div>
                  <h3 className="text-xl font-bold text-charcoal-900 group-hover:text-terracotta-600 transition-colors flex items-center gap-1.5">
                    <span>{product.name}</span>
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="mt-1 text-xs text-charcoal-600 leading-snug">
                    {product.tagline}
                  </p>
                </div>

                {/* Tech Pills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-lg bg-parchment-100 border border-parchment-300 text-[10px] font-mono text-charcoal-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-6 mt-4 border-t border-parchment-300/80 flex items-center justify-between text-xs font-mono text-charcoal-600">
                <span className="text-[11px] text-forest-700 font-medium">
                  {product.categoryLabel}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-charcoal-800 group-hover:text-terracotta-600">
                  Inspect Architecture
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Architecture Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/50 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="glass-panel max-w-2xl w-full rounded-3xl p-6 sm:p-8 shadow-2xl border border-parchment-300 space-y-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs font-bold text-terracotta-600 tracking-wider uppercase">
                  {selectedProduct.badge}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 mt-1">
                  {selectedProduct.name}
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
                  {selectedProduct.tagline}
                </p>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="p-2 rounded-full hover:bg-parchment-200 text-charcoal-500 hover:text-charcoal-900 text-sm font-mono"
              >
                ✕
              </button>
            </div>

            {/* Description */}
            <p className="text-sm text-charcoal-700 leading-relaxed">
              {selectedProduct.description}
            </p>

            {/* Key Architectural Highlights */}
            <div className="space-y-3">
              <div className="font-mono text-xs font-bold uppercase text-charcoal-500 tracking-wider">
                Engineering Highlights &amp; State Machinery
              </div>
              <div className="space-y-2">
                {selectedProduct.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-terracotta-600 mt-2 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stack Badges */}
            <div>
              <div className="font-mono text-xs font-bold uppercase text-charcoal-500 tracking-wider mb-2">
                Technology Stack
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.stack.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-xl bg-parchment-200 text-xs font-mono font-medium text-charcoal-800 border border-parchment-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            {(selectedProduct.githubUrl || selectedProduct.liveUrl) && (
              <div className="pt-4 border-t border-parchment-300 flex flex-wrap items-center justify-end gap-3">
                {selectedProduct.githubUrl && (
                  <a
                    href={selectedProduct.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-parchment-200 hover:bg-parchment-300 text-charcoal-900 text-xs font-mono font-semibold transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub Repository</span>
                  </a>
                )}
                {selectedProduct.liveUrl && (
                  <a
                    href={selectedProduct.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600 text-xs font-mono font-semibold transition-colors"
                  >
                    <span>{selectedProduct.liveLabel || 'Open Live Project'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
