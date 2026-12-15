import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: 'rgb(var(--parchment-50) / <alpha-value>)',
          100: 'rgb(var(--parchment-100) / <alpha-value>)',
          200: 'rgb(var(--parchment-200) / <alpha-value>)',
          300: 'rgb(var(--parchment-300) / <alpha-value>)',
          400: 'rgb(var(--parchment-400) / <alpha-value>)',
        },
        sage: {
          50: 'rgb(var(--sage-50) / <alpha-value>)',
          100: 'rgb(var(--sage-100) / <alpha-value>)',
          200: 'rgb(var(--sage-200) / <alpha-value>)',
          300: 'rgb(var(--sage-300) / <alpha-value>)',
          600: 'rgb(var(--sage-600) / <alpha-value>)',
          700: 'rgb(var(--sage-700) / <alpha-value>)',
          800: 'rgb(var(--sage-800) / <alpha-value>)',
        },
        forest: {
          700: 'rgb(var(--sage-700) / <alpha-value>)',
        },
        terracotta: {
          50: 'rgb(var(--terracotta-50) / <alpha-value>)',
          100: 'rgb(var(--terracotta-100) / <alpha-value>)',
          200: 'rgb(var(--terracotta-200) / <alpha-value>)',
          400: 'rgb(var(--terracotta-400) / <alpha-value>)',
          500: 'rgb(var(--terracotta-500) / <alpha-value>)',
          600: 'rgb(var(--terracotta-600) / <alpha-value>)',
          700: 'rgb(var(--terracotta-700) / <alpha-value>)',
        },
        charcoal: {
          900: 'rgb(var(--charcoal-900) / <alpha-value>)',
          800: 'rgb(var(--charcoal-800) / <alpha-value>)',
          700: 'rgb(var(--charcoal-700) / <alpha-value>)',
          600: 'rgb(var(--charcoal-600) / <alpha-value>)',
          500: 'rgb(var(--charcoal-500) / <alpha-value>)',
          400: 'rgb(var(--charcoal-400) / <alpha-value>)',
          300: 'rgb(var(--charcoal-300) / <alpha-value>)',
          200: 'rgb(var(--charcoal-200) / <alpha-value>)',
        },
        slateTeal: 'rgb(var(--slate-teal) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Playfair Display', 'Instrument Serif', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        watercolor: 'var(--shadow-watercolor)',
        halo: '0 0 80px 20px rgba(200, 90, 50, 0.12)',
        glass: 'var(--shadow-glass)',
      },
    },
  },
  plugins: [],
};

export default config;
