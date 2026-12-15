'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Github, Linkedin, Menu, X, ArrowUpRight, Gamepad2, Wrench, Search, Headphones, BookOpen, Sun, Moon, Monitor } from 'lucide-react';
import { useArcade } from '@/context/ArcadeContext';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { useTheme, type ThemePreference } from '@/components/ThemeProvider';

interface NavItem {
  name: string;
  mobileName?: string;
  href: string;
  isArcade?: boolean;
  isTools?: boolean;
  isFocus?: boolean;
  isNotes?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { name: 'About', href: '/#about' },
  { name: 'Engineering', mobileName: 'Architecture', href: '/#engineering' },
  { name: 'Products', mobileName: 'Products', href: '/#products' },
  { name: 'Tools', href: '/tools/', isTools: true },
  { name: 'Focus', href: '/focus/', isFocus: true },
  { name: 'Notes', href: '/notes/', isNotes: true },
  { name: 'Games', mobileName: 'Arcade', href: '#games', isArcade: true },
  { name: 'Watercolor', mobileName: 'Beyond Code', href: '/#stories' },
  { name: 'Contact', mobileName: 'Contact', href: '/#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openHub } = useArcade();
  const { openPalette } = useCommandPalette();
  const { theme, resolvedTheme, setTheme, cycleTheme, mounted } = useTheme();
  const pathname = usePathname();
  const isToolsRoute = pathname?.startsWith('/tools');
  const isFocusRoute = pathname?.startsWith('/focus');
  const isNotesRoute = pathname?.startsWith('/notes');

  const themeTooltip = !mounted
    ? 'Switch theme (Light / Dark / System)'
    : theme === 'system'
    ? `Theme: System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'}) — Click to switch`
    : theme === 'dark'
    ? 'Theme: Dark (Warm Espresso) — Click to switch'
    : 'Theme: Light — Click to switch';

  const renderThemeIcon = () => {
    if (!mounted || theme === 'system') {
      return <Monitor className="w-4 h-4" />;
    }
    if (theme === 'dark') {
      return <Moon className="w-4 h-4 text-terracotta-600" />;
    }
    return <Sun className="w-4 h-4 text-terracotta-600" />;
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full max-w-full transition-all duration-300 ${
        scrolled || isToolsRoute || isFocusRoute || isNotesRoute || mobileMenuOpen
          ? 'bg-parchment-100/95 backdrop-blur-md border-b border-parchment-300/80 shadow-glass'
          : 'bg-parchment-100/80 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none'
      }`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-auto md:py-3.5 flex flex-nowrap items-center justify-between gap-2">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2 sm:gap-3 transition-transform duration-200 hover:scale-[1.02] shrink-0 min-w-0"
          aria-label="Vijith V S - Home"
        >
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-sage-200 border border-sage-300 flex items-center justify-center font-serif text-base md:text-lg font-bold text-sage-700 shadow-sm group-hover:bg-terracotta-50 group-hover:text-terracotta-600 group-hover:border-terracotta-500 transition-colors shrink-0">
            V
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-mono text-xs tracking-widest uppercase font-bold text-charcoal-900 whitespace-nowrap">
              VIJITH V S
            </span>
            <span className="hidden md:flex text-[10px] text-charcoal-500 font-mono tracking-tight items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-dot" />
              Kochi, Kerala
            </span>
          </div>
        </Link>

        {/* Center Desktop Links */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 p-1 rounded-full bg-parchment-200/70 border border-parchment-300/80 backdrop-blur-md shadow-sm">
          {NAV_LINKS.map((link) =>
            link.isArcade ? (
              <button
                key={link.name}
                onClick={openHub}
                className="whitespace-nowrap flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 text-xs font-mono font-bold text-charcoal-800 hover:text-parchment-50 rounded-full bg-terracotta-50 hover:bg-terracotta-600 border border-terracotta-200/60 hover:border-terracotta-600 shadow-sm transition-all duration-200"
              >
                <Gamepad2 className="w-3.5 h-3.5 text-terracotta-600" />
                <span>{link.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </button>
            ) : link.isTools ? (
              <Link
                key={link.name}
                href={link.href}
                className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 text-xs font-mono font-semibold rounded-full transition-all duration-200 ${
                  isToolsRoute
                    ? 'bg-sage-700 text-parchment-50 shadow-sm'
                    : 'text-charcoal-800 hover:text-sage-700 hover:bg-parchment-50'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>{link.name}</span>
              </Link>
            ) : link.isFocus ? (
              <Link
                key={link.name}
                href={link.href}
                className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 text-xs font-mono font-semibold rounded-full transition-all duration-200 ${
                  isFocusRoute
                    ? 'bg-terracotta-600 text-parchment-50 shadow-sm'
                    : 'text-charcoal-800 hover:text-terracotta-600 hover:bg-parchment-50'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>{link.name}</span>
              </Link>
            ) : link.isNotes ? (
              <Link
                key={link.name}
                href={link.href}
                className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 text-xs font-mono font-semibold rounded-full transition-all duration-200 ${
                  isNotesRoute
                    ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] shadow-sm'
                    : 'text-charcoal-800 hover:text-terracotta-600 hover:bg-parchment-50'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{link.name}</span>
              </Link>
            ) : (
              <Link
                key={link.name}
                href={link.href}
                className="whitespace-nowrap px-2.5 xl:px-3.5 py-1.5 text-xs font-mono font-medium text-charcoal-700 hover:text-charcoal-900 rounded-full hover:bg-parchment-50 transition-all duration-200"
              >
                {link.name}
              </Link>
            )
          )}
        </nav>

        {/* Desktop / Tablet (>= 768px) Right Action Buttons */}
        <div className="hidden md:flex items-center gap-1.5 lg:gap-2 shrink-0 whitespace-nowrap">
          <button
            onClick={openPalette}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono text-charcoal-700 bg-parchment-200/80 hover:bg-parchment-50 border border-parchment-300 hover:border-terracotta-500/60 transition-colors shadow-sm whitespace-nowrap"
            aria-label="Open quick tool search (Ctrl+K)"
            title="Quick Search Tools (Ctrl+K / Cmd+K)"
          >
            <Search className="w-3.5 h-3.5 text-terracotta-600" />
            <span className="hidden xl:inline text-charcoal-600">Search Tools</span>
            <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-parchment-100 border border-parchment-300 text-charcoal-600 font-semibold">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            className="p-2 rounded-full text-charcoal-600 hover:text-charcoal-900 hover:bg-parchment-200 border border-transparent hover:border-parchment-300 transition-colors shrink-0"
            aria-label={themeTooltip}
            title={themeTooltip}
          >
            {renderThemeIcon()}
          </button>

          <a
            href="https://www.linkedin.com/in/vijithvs/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full text-charcoal-500 hover:text-charcoal-900 hover:bg-parchment-200 transition-colors shrink-0"
            aria-label="LinkedIn Profile"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href="https://github.com/vijithvenganoor"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600 transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
            <ArrowUpRight className="w-3 h-3 opacity-70" />
          </a>
        </div>

        {/* Mobile (< 768px) Compact Actions: Tools (34) pill + Search icon + Hamburger */}
        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <Link
            href="/tools/"
            className={`md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-mono font-semibold border transition-colors shadow-sm whitespace-nowrap ${
              isToolsRoute
                ? 'bg-sage-700 text-parchment-50 border-sage-700'
                : 'bg-sage-50 text-sage-800 border-sage-300 hover:bg-sage-100'
            }`}
          >
            <Wrench className="w-3 h-3 shrink-0" />
            <span>Tools (44)</span>
          </Link>

          <button
            onClick={openPalette}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full bg-parchment-200/80 border border-parchment-300 text-charcoal-800 hover:text-terracotta-600 transition-colors shrink-0"
            aria-label="Quick search tools"
            title="Search Tools"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-charcoal-800 hover:bg-parchment-200 transition-colors shrink-0"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-4 pt-3 pb-5 bg-parchment-100/95 backdrop-blur-xl border-b border-parchment-300 shadow-xl space-y-1.5">
          {NAV_LINKS.filter((l) => l.name !== 'About').map((link) =>
            link.isArcade ? (
              <button
                key={link.name}
                onClick={() => {
                  setMobileMenuOpen(false);
                  openHub();
                }}
                className="w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-mono font-bold text-terracotta-700 bg-terracotta-50 hover:bg-terracotta-100 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-terracotta-600" />
                  <span>Arcade</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-terracotta-600 text-parchment-50 font-semibold">
                  3 Games
                </span>
              </button>
            ) : link.isTools ? (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-mono font-bold text-sage-800 bg-sage-50 hover:bg-sage-100 border border-sage-200 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-sage-700" />
                  <span>Tools (Utility Suite)</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sage-700 text-parchment-50 font-semibold">
                  44 Tools
                </span>
              </Link>
            ) : link.isFocus ? (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-mono font-bold text-charcoal-900 bg-parchment-200/80 hover:bg-terracotta-50 border border-parchment-300 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-terracotta-600" />
                  <span>Focus (Ambience Studio)</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-terracotta-600 text-parchment-50 font-semibold">
                  6 Scenes
                </span>
              </Link>
            ) : link.isNotes ? (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-mono font-bold text-charcoal-900 bg-parchment-50 hover:bg-sage-50 border border-parchment-300 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sage-700" />
                  <span>Notes (Engineering Blog)</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-charcoal-900 text-parchment-50 dark:text-[#141210] font-semibold">
                  Build Logs
                </span>
              </Link>
            ) : (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-mono font-medium text-charcoal-800 hover:bg-parchment-200 transition-colors"
              >
                <span>{link.mobileName ?? link.name}</span>
              </Link>
            )
          )}
          {/* Theme Mode Selector */}
          <div className="pt-2">
            <div
              role="group"
              aria-label="Theme selection"
              className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-parchment-200/80 border border-parchment-300"
            >
              {(
                [
                  { id: 'light', label: 'Light', Icon: Sun },
                  { id: 'dark', label: 'Dark', Icon: Moon },
                  { id: 'system', label: 'System', Icon: Monitor },
                ] as { id: ThemePreference; label: string; Icon: React.ElementType }[]
              ).map(({ id, label, Icon }) => {
                const active = mounted && theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTheme(id)}
                    className={`min-h-[40px] flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                      active
                        ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] shadow-sm'
                        : 'text-charcoal-700 hover:bg-parchment-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <a
              href="https://github.com/vijithvenganoor"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-mono font-semibold bg-charcoal-900 text-parchment-50 dark:text-[#141210]"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.linkedin.com/in/vijithvs/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-xl border border-parchment-300 text-charcoal-700 hover:bg-parchment-200"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
