'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'vijith-theme';
const DARK_THEME_COLOR = '#141210';
const LIGHT_THEME_COLOR = '#FAF7F2';

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
  cycleTheme: () => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isValidTheme(value: string | null): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolvePreference(pref: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

function applyResolvedThemeToDom(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = resolved === 'dark';

  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';

  const color = isDark ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  if (metas.length > 0) {
    metas.forEach((meta) => {
      meta.setAttribute('content', color);
    });
  } else {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = color;
    document.head.appendChild(meta);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');
  const [mounted, setMounted] = useState(false);

  // Hydrate preference from localStorage and subscribe to OS color scheme changes
  useEffect(() => {
    let initialPref: ThemePreference = 'system';
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isValidTheme(stored)) {
        initialPref = stored;
      }
    } catch {
      // Ignore storage access restrictions
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const initialResolved = resolvePreference(initialPref, mediaQuery.matches);

    setThemeState(initialPref);
    setResolvedTheme(initialResolved);
    applyResolvedThemeToDom(initialResolved);
    setMounted(true);

    const handleMediaChange = (e: MediaQueryListEvent) => {
      let currentPref: ThemePreference = 'system';
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (isValidTheme(stored)) currentPref = stored;
      } catch {
        // Fallback to system
      }
      if (currentPref === 'system') {
        const nextResolved: ResolvedTheme = e.matches ? 'dark' : 'light';
        setResolvedTheme(nextResolved);
        applyResolvedThemeToDom(nextResolved);
      }
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const nextPref: ThemePreference = isValidTheme(e.newValue) ? e.newValue : 'system';
      const nextResolved = resolvePreference(nextPref, mediaQuery.matches);
      setThemeState(nextPref);
      setResolvedTheme(nextResolved);
      applyResolvedThemeToDom(nextResolved);
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const setTheme = useCallback((nextTheme: ThemePreference) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors
    }
    const nextResolved = resolvePreference(nextTheme, getSystemPrefersDark());
    setThemeState(nextTheme);
    setResolvedTheme(nextResolved);
    applyResolvedThemeToDom(nextResolved);
  }, []);

  const cycleTheme = useCallback(() => {
    const prefersDark = getSystemPrefersDark();
    let next: ThemePreference;
    if (theme === 'system') {
      next = prefersDark ? 'light' : 'dark';
    } else if (theme === 'dark') {
      next = prefersDark ? 'system' : 'light';
    } else {
      next = prefersDark ? 'dark' : 'system';
    }
    setTheme(next);
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, cycleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
