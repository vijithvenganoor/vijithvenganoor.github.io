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
      className="relative md:min-h-[100dvh] w-full flex flex-col justify-between pt-20 md:pt-24 pb-6 md:pb-8 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* 3D Dust and Mote Particles (hidden on mobile for crisp typography) */}
      <DustParticlesCanvas />

      {/* Main Hero Container: 3-block grid keeps title -> compact character -> bio/cards on mobile, 2-column split on desktop */}
      <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_auto] gap-4 sm:gap-6 lg:gap-x-8 lg:gap-y-4 items-center relative z-20">
        {/* Block 1: Eyebrow + Name + Role Subtitle */}
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end flex flex-col justify-center space-y-3 sm:space-y-5 pt-2 lg:pt-8">
          {/* Eyebrow Pill (hide duplicate Kochi, Kerala on mobile since it's in the navbar) */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-parchment-200/90 border border-parchment-300/90 text-charcoal-700 text-xs font-mono tracking-wider w-fit shadow-sm">
            <span className="text-sm">👋</span>
            <span className="font-semibold uppercase tracking-widest text-[11px]">HI, I&apos;M</span>
            <span className="hidden md:inline text-charcoal-300">•</span>
            <span className="hidden md:flex text-sage-700 font-semibold items-center gap-1">
              <MapPin className="w-3 h-3" />
              Kochi, Kerala
            </span>
          </div>

          {/* Main Heading */}
          <div className="space-y-0.5 sm:space-y-1">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-charcoal-900 leading-[0.95]">
              Vijith
            </h1>
            <div className="font-serif italic text-3xl sm:text-5xl lg:text-6xl text-terracotta-600 font-medium tracking-normal pl-1">
              V S
            </div>
          </div>

          {/* Role Subtitle in Monospace */}
          <div className="font-mono text-[11px] sm:text-sm font-bold tracking-[0.16em] sm:tracking-[0.18em] uppercase text-sage-700 leading-relaxed max-w-md">
            SENIOR SOFTWARE ENGINEER &amp; INDIE PRODUCT BUILDER
          </div>
        </div>

        {/* Block 2: Interactive Hero Character (compact above-the-fold card on mobile, right centerpiece on desktop) */}
        <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 flex items-center justify-center relative">
          <HeroCharacterCanvas onExploreClick={scrollToExplore} />
        </div>

        {/* Block 3: Bio + Credential Pills + Utility Suite Entry Card */}
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start flex flex-col space-y-4 sm:space-y-5 pb-2 lg:pb-8">
          <p className="text-sm sm:text-base text-charcoal-500 leading-relaxed max-w-lg font-normal">
            Architecting enterprise WealthTech in <span className="font-semibold text-charcoal-800">.NET</span> by day. Shipping AI apps, SaaS tools, and serverless products by night from Kochi, Kerala.
          </p>

          {/* Telemetry / Credential Pills: horizontal single-row scroll on mobile, wrap on md+ */}
          <div className="flex flex-nowrap md:flex-wrap overflow-x-auto no-scrollbar gap-2 pt-1 pb-1">
            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-parchment-200/80 border border-parchment-300 text-[11px] font-mono text-charcoal-700">
              <Building2 className="w-3.5 h-3.5 text-sage-700" />
              <span>RedBlack Software</span>
            </div>
            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-parchment-200/80 border border-parchment-300 text-[11px] font-mono text-charcoal-700">
              <Code2 className="w-3.5 h-3.5 text-terracotta-600" />
              <span>Enterprise WealthTech</span>
            </div>
            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-parchment-200/80 border border-parchment-300 text-[11px] font-mono text-charcoal-700">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>7+ Indie Products Shipped</span>
            </div>
          </div>

          {/* Subtle Utility Suite Entry Card (no truncation on mobile, badge aligned top-right) */}
          <Link
            href="/tools/"
            className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 px-4 py-3 rounded-2xl glass-panel glass-panel-hover border border-parchment-300/90 max-w-md"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sage-100 border border-sage-200 text-sage-700 flex items-center justify-center shrink-0 group-hover:bg-terracotta-50 group-hover:border-terracotta-200 group-hover:text-terracotta-600 transition-colors">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-mono font-bold text-charcoal-900 group-hover:text-terracotta-600 transition-colors flex items-center gap-1.5">
                    <span>Utility Suite</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <span className="sm:hidden shrink-0 px-2 py-0.5 rounded-md bg-sage-50 border border-sage-200 text-[10px] font-mono font-semibold text-sage-700">
                    Client-Side
                  </span>
                </div>
                <p className="text-[11px] text-charcoal-600 leading-snug">
                  <span className="md:hidden">34 offline, zero-upload browser tools • Tap to search</span>
                  <span className="hidden md:inline">34 offline, zero-upload browser tools • Press ⌘K</span>
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-block shrink-0 px-2 py-0.5 rounded-md bg-sage-50 border border-sage-200 text-[10px] font-mono font-semibold text-sage-700">
              Client-Side
            </span>
          </Link>
        </div>
      </div>

      {/* Bottom Scroll Indicator Bar */}
      <div className="max-w-7xl mx-auto w-full pt-4 mt-4 md:mt-0 flex items-center justify-between border-t border-parchment-300/80 text-[11px] font-mono text-charcoal-400 relative z-20">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-sage-700" />
          <span className="font-medium text-charcoal-600">Enterprise .NET &amp; High-Frequency Rebalancing</span>
        </div>
        <button
          onClick={scrollToExplore}
          className="hidden sm:flex items-center gap-1 text-charcoal-600 hover:text-terracotta-600 transition-colors"
        >
          <span>Scroll down for engineering architecture</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
