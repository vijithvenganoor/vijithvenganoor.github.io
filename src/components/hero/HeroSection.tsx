'use client';

import React from 'react';
import Link from 'next/link';
import HeroCharacterCanvas from './HeroCharacterCanvas';
import DustParticlesCanvas from '../3d/DustParticlesCanvas';
import { ArrowDown, ArrowRight, Code2, MapPin, Building2, Flame, Wrench } from 'lucide-react';

export default function HeroSection() {
  const scrollToExplore = () => {
    const target = document.getElementById('engineering');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      className="relative w-full max-w-full overflow-hidden md:min-h-[100dvh] flex flex-col justify-between pt-[68px] md:pt-24 pb-6 md:pb-8 px-4 sm:px-6 lg:px-8"
    >
      {/* 3D Dust and Mote Particles (hidden on mobile for crisp typography) */}
      <DustParticlesCanvas />

      {/* Main Hero Container */}
      <div className="max-w-7xl mx-auto w-full min-w-0 flex-1 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_auto] gap-3 sm:gap-5 lg:gap-x-8 lg:gap-y-4 items-center relative z-20">
        {/* Block 1: Eyebrow + Name + Role Subtitle */}
        <div className="min-w-0 max-w-full lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end flex flex-col justify-center space-y-1.5 sm:space-y-4 pt-1 lg:pt-8">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 md:px-3.5 md:py-1.5 rounded-full bg-parchment-200/90 border border-parchment-300/90 text-charcoal-700 text-[11px] font-mono tracking-wider w-fit shadow-sm">
            <span className="text-xs sm:text-sm">👋</span>
            <span className="font-semibold uppercase tracking-widest">HI, I&apos;M</span>
            <span className="hidden md:inline text-charcoal-300">•</span>
            <span className="hidden md:flex text-sage-700 font-semibold items-center gap-1">
              <MapPin className="w-3 h-3" />
              Kochi, Kerala
            </span>
          </div>

          {/* Main Heading: single baseline on mobile, stacked on md+ */}
          <div className="flex items-baseline gap-2.5 md:block md:space-y-1 leading-[0.95]">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold md:font-extrabold tracking-tight text-charcoal-900 leading-[0.95]">
              Vijith
            </h1>
            <div className="font-serif italic text-3xl sm:text-5xl lg:text-6xl text-terracotta-600 font-medium tracking-normal md:pl-1">
              V S
            </div>
          </div>

          {/* Role Subtitle */}
          <div className="font-mono text-[10px] sm:text-sm font-bold tracking-[0.14em] sm:tracking-[0.18em] uppercase text-sage-700 leading-snug max-w-md">
            <span className="md:hidden">SENIOR SOFTWARE ENGINEER • INDIE BUILDER</span>
            <span className="hidden md:inline">SENIOR SOFTWARE ENGINEER &amp; INDIE PRODUCT BUILDER</span>
          </div>
        </div>

        {/* Block 2: Interactive Hero Character */}
        <div className="min-w-0 max-w-full w-full lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 flex items-center justify-center relative">
          <HeroCharacterCanvas onExploreClick={scrollToExplore} />
        </div>

        {/* Block 3: Bio + Utility Suite Bar + Credential Pills */}
        <div className="min-w-0 max-w-full lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start flex flex-col space-y-3 sm:space-y-5 pb-1 lg:pb-8">
          <p className="text-xs sm:text-base text-charcoal-500 leading-relaxed max-w-lg font-normal">
            Architecting enterprise WealthTech in <span className="font-semibold text-charcoal-800">.NET</span> by day. Shipping AI apps, SaaS tools, and serverless products by night from Kochi, Kerala.
          </p>

          {/* Full-width non-truncated Utility Suite bar */}
          <Link
            href="/tools/"
            className="group w-full md:max-w-md flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl glass-panel glass-panel-hover border border-parchment-300/90"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-sage-100 border border-sage-200 text-sage-700 flex items-center justify-center shrink-0 group-hover:bg-terracotta-50 group-hover:border-terracotta-200 group-hover:text-terracotta-600 transition-colors">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-mono font-bold text-charcoal-900 group-hover:text-terracotta-600 transition-colors flex items-center gap-1.5">
                  <span>Utility Suite — 44 Offline Browser Tools</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="hidden md:block text-[11px] text-charcoal-600 leading-snug">
                  Zero-upload client-side toolkit • Press ⌘K
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-block shrink-0 px-2 py-0.5 rounded-md bg-sage-50 border border-sage-200 text-[10px] font-mono font-semibold text-sage-700">
              Client-Side
            </span>
          </Link>

          {/* Telemetry / Credential Pills */}
          <div className="flex overflow-x-auto no-scrollbar md:flex-wrap gap-2 pb-1">
            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-parchment-200/80 border border-parchment-300 text-[11px] font-mono text-charcoal-700 whitespace-nowrap">
              <Building2 className="w-3.5 h-3.5 text-sage-700" />
              <span>RedBlack Software</span>
            </div>
            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-parchment-200/80 border border-parchment-300 text-[11px] font-mono text-charcoal-700 whitespace-nowrap">
              <Code2 className="w-3.5 h-3.5 text-terracotta-600" />
              <span>Enterprise WealthTech</span>
            </div>
            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-parchment-200/80 border border-parchment-300 text-[11px] font-mono text-charcoal-700 whitespace-nowrap">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>5+ Indie Products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Indicator Bar */}
      <div className="max-w-7xl mx-auto w-full pt-3 md:pt-4 mt-2 md:mt-0 flex items-center justify-between border-t border-parchment-300/80 text-[11px] font-mono text-charcoal-400 relative z-20">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-sage-700 shrink-0" />
          <span className="font-medium text-charcoal-600 truncate">
            Enterprise .NET &amp; High-Throughput Backend Systems
          </span>
        </div>
        <button
          onClick={scrollToExplore}
          className="hidden sm:flex items-center gap-1 text-charcoal-600 hover:text-terracotta-600 transition-colors shrink-0"
        >
          <span>Scroll down for engineering architecture</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
