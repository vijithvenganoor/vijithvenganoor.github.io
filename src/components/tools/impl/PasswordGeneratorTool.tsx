'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';

const WORD_LIST = [
  'amber', 'bamboo', 'cedar', 'delta', 'ember', 'forest', 'granite', 'harbor',
  'indigo', 'jasmine', 'kochi', 'lantern', 'mango', 'nebula', 'olive', 'parchment',
  'quartz', 'river', 'sage', 'terracotta', 'umber', 'velvet', 'walnut', 'zephyr',
  'monsoon', 'studio', 'canvas', 'cipher', 'horizon', 'cobalt', 'linen', 'summit',
];

function secureRandInt(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % max;
}

export default function PasswordGeneratorTool() {
  const [mode, setMode] = useState<'password' | 'passphrase'>('password');
  const [length, setLength] = useState(18);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [password, setPassword] = useState('');

  const generate = useCallback(() => {
    if (mode === 'passphrase') {
      const words = Array.from({ length: wordCount }, () => WORD_LIST[secureRandInt(WORD_LIST.length)]);
      setPassword(words.join(separator));
      return;
    }

    let charset = '';
    if (useUpper) charset += UPPER;
    if (useLower) charset += LOWER;
    if (useDigits) charset += DIGITS;
    if (useSymbols) charset += SYMBOLS;
    if (!charset) charset = LOWER + DIGITS;

    const chars = Array.from({ length }, () => charset[secureRandInt(charset.length)]);
    setPassword(chars.join(''));
  }, [mode, length, useUpper, useLower, useDigits, useSymbols, wordCount, separator]);

  useEffect(() => {
    generate();
  }, [generate]);

  const entropyBits = (() => {
    if (mode === 'passphrase') {
      return Math.round(wordCount * Math.log2(WORD_LIST.length));
    }
    let pool = 0;
    if (useUpper) pool += UPPER.length;
    if (useLower) pool += LOWER.length;
    if (useDigits) pool += DIGITS.length;
    if (useSymbols) pool += SYMBOLS.length;
    if (pool === 0) pool = LOWER.length + DIGITS.length;
    return Math.round(length * Math.log2(pool));
  })();

  const strength =
    entropyBits >= 85
      ? { label: 'Very Strong', color: 'bg-sage-700', pct: 100 }
      : entropyBits >= 60
      ? { label: 'Strong', color: 'bg-sage-600', pct: 75 }
      : entropyBits >= 40
      ? { label: 'Moderate', color: 'bg-amber-600', pct: 50 }
      : { label: 'Weak', color: 'bg-terracotta-600', pct: 25 };

  return (
    <div className="space-y-4">
      <ToolPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('password')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                mode === 'password'
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              Random Password
            </button>
            <button
              type="button"
              onClick={() => setMode('passphrase')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                mode === 'passphrase'
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              Memorable Passphrase
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-sage-700 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            crypto.getRandomValues()
          </span>
        </div>

        {/* Output Banner */}
        <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="font-mono text-base sm:text-lg font-bold text-charcoal-900 break-all select-all">
            {password}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={generate}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-terracotta-600 hover:bg-terracotta-700 text-parchment-50 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              New
            </button>
            <CopyButton text={password} label="Copy Result" />
          </div>
        </div>

        {/* Entropy Meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-charcoal-600">
              Strength: <strong className="text-charcoal-900">{strength.label}</strong>
            </span>
            <span className="text-charcoal-600">~{entropyBits} bits of entropy</span>
          </div>
          <div className="h-2 rounded-full bg-parchment-200 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${strength.color}`}
              style={{ width: `${strength.pct}%` }}
            />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel className="space-y-4">
        {mode === 'password' ? (
          <>
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Length: {length} characters
              </label>
              <input
                type="range"
                min={8}
                max={64}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </div>

            <div className="flex flex-wrap gap-4">
              {[
                { label: 'Uppercase (A-Z)', state: useUpper, set: setUseUpper },
                { label: 'Lowercase (a-z)', state: useLower, set: setUseLower },
                { label: 'Numbers (0-9)', state: useDigits, set: setUseDigits },
                { label: 'Symbols (!@#$)', state: useSymbols, set: setUseSymbols },
              ].map((opt) => (
                <label
                  key={opt.label}
                  className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={opt.state}
                    onChange={(e) => opt.set(e.target.checked)}
                    className="accent-terracotta-600"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Word Count: {wordCount} words
              </label>
              <input
                type="range"
                min={3}
                max={10}
                value={wordCount}
                onChange={(e) => setWordCount(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Word Separator
              </label>
              <div className="flex gap-2">
                {['-', '_', '.', ' '].map((sep) => (
                  <button
                    key={sep}
                    type="button"
                    onClick={() => setSeparator(sep)}
                    className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold border ${
                      separator === sep
                        ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                        : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                    }`}
                  >
                    {sep === ' ' ? 'Space' : sep}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </ToolPanel>
    </div>
  );
}
