'use client';

import React, { useState, useMemo } from 'react';
import { AlertCircle } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';

interface Preset {
  label: string;
  pattern: string;
  flags: string;
  sample: string;
}

const PRESETS: Preset[] = [
  {
    label: 'Email',
    pattern: '([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})',
    flags: 'g',
    sample: 'Contact vijithvs92@gmail.com or engineering@redblack.example for details.',
  },
  {
    label: 'Indian Mobile',
    pattern: '(?:\\+91[-\\s]?|0)?([6-9]\\d{9})\\b',
    flags: 'g',
    sample: 'Call +91 9847012345, 9876543210, or 09123456789. Invalid: 1234567890.',
  },
  {
    label: 'PAN Card',
    pattern: '\\b([A-Z]{5}[0-9]{4}[A-Z])\\b',
    flags: 'g',
    sample: 'Taxpayer PAN: ABCDE1234F, Secondary: PQRST9876K, Invalid: ABC123.',
  },
  {
    label: 'URL',
    pattern: 'https?:\\/\\/([\\w.-]+)(:[0-9]+)?(\\/[^\\s]*)?',
    flags: 'gi',
    sample: 'Visit https://vijithvenganoor.github.io/tools/ or http://localhost:3000/api?v=1',
  },
];

interface MatchEntry {
  fullMatch: string;
  index: number;
  groups: string[];
}

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState(PRESETS[0].pattern);
  const [flags, setFlags] = useState<Record<'g' | 'i' | 'm', boolean>>({
    g: true,
    i: false,
    m: false,
  });
  const [testText, setTestText] = useState(PRESETS[0].sample);

  const flagString = `${flags.g ? 'g' : ''}${flags.i ? 'i' : ''}${flags.m ? 'm' : ''}`;

  const result = useMemo(() => {
    if (!pattern) {
      return { error: null as string | null, matches: [] as MatchEntry[], segments: [{ text: testText, isMatch: false }] };
    }
    try {
      const regex = new RegExp(pattern, flagString);
      const matches: MatchEntry[] = [];
      const segments: { text: string; isMatch: boolean }[] = [];
      let lastIdx = 0;

      if (flags.g) {
        let m: RegExpExecArray | null;
        let safety = 0;
        while ((m = regex.exec(testText)) !== null && safety < 2000) {
          safety++;
          const start = m.index;
          const full = m[0];
          if (start > lastIdx) {
            segments.push({ text: testText.slice(lastIdx, start), isMatch: false });
          }
          if (full.length > 0) {
            segments.push({ text: full, isMatch: true });
          }
          matches.push({
            fullMatch: full,
            index: start,
            groups: m.slice(1).map((g) => g ?? ''),
          });
          lastIdx = start + full.length;
          if (full.length === 0) {
            regex.lastIndex++;
          }
        }
      } else {
        const m = regex.exec(testText);
        if (m) {
          const start = m.index;
          const full = m[0];
          if (start > 0) segments.push({ text: testText.slice(0, start), isMatch: false });
          if (full.length > 0) segments.push({ text: full, isMatch: true });
          matches.push({
            fullMatch: full,
            index: start,
            groups: m.slice(1).map((g) => g ?? ''),
          });
          lastIdx = start + full.length;
        }
      }

      if (lastIdx < testText.length) {
        segments.push({ text: testText.slice(lastIdx), isMatch: false });
      }

      return { error: null, matches, segments };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid regular expression',
        matches: [],
        segments: [{ text: testText, isMatch: false }],
      };
    }
  }, [pattern, flagString, flags.g, testText]);

  const applyPreset = (preset: Preset) => {
    setPattern(preset.pattern);
    setFlags({
      g: preset.flags.includes('g'),
      i: preset.flags.includes('i'),
      m: preset.flags.includes('m'),
    });
    setTestText(preset.sample);
  };

  const matchesCopyText = result.matches.map((m) => m.fullMatch).join('\n');

  return (
    <div className="space-y-4">
      <ToolPanel className="space-y-4">
        {/* Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-mono font-bold text-charcoal-500 mr-1">Presets:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-3 py-1 rounded-xl text-xs font-mono font-semibold bg-parchment-200/80 hover:bg-terracotta-50 hover:text-terracotta-700 border border-parchment-300 text-charcoal-800 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
          <CopyButton text={matchesCopyText} label="Copy Matches" disabled={result.matches.length === 0} />
        </div>

        {/* Pattern Input + Flags */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center rounded-xl bg-parchment-100 border border-parchment-300 px-3 focus-within:border-terracotta-600">
            <span className="font-mono text-sm text-charcoal-400 select-none">/</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              placeholder="Enter regular expression..."
              className="w-full px-2 py-2.5 bg-transparent font-mono text-xs sm:text-sm text-charcoal-900 focus:outline-none"
            />
            <span className="font-mono text-sm text-charcoal-400 select-none">/{flagString}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {(['g', 'i', 'm'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFlags((prev) => ({ ...prev, [f]: !prev[f] }))}
                className={`px-3 py-2 rounded-xl font-mono text-xs font-bold border transition-colors ${
                  flags[f]
                    ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                    : 'bg-parchment-100 border-parchment-300 text-charcoal-600'
                }`}
                title={f === 'g' ? 'Global' : f === 'i' ? 'Case Insensitive' : 'Multiline'}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {result.error && (
          <div className="rounded-xl px-3.5 py-2 bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{result.error}</span>
          </div>
        )}
      </ToolPanel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Test String</span>
            <span className="text-sage-700 font-bold">{result.matches.length} matches</span>
          </div>
          <textarea
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            rows={8}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />

          <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600 pt-2">
            Highlighted Matches
          </div>
          <div className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 whitespace-pre-wrap break-words min-h-[110px]">
            {result.segments.map((seg, i) =>
              seg.isMatch ? (
                <mark
                  key={i}
                  className="bg-terracotta-100 text-terracotta-700 font-semibold px-0.5 rounded border border-terracotta-500/40"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </div>
        </ToolPanel>

        <ToolPanel className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">
              Match &amp; Capture Group Breakdown
            </span>
          </div>
          {result.matches.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-charcoal-400 bg-parchment-100 rounded-xl border border-parchment-300">
              No matches found for current pattern.
            </div>
          ) : (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {result.matches.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-charcoal-500">
                    <span className="font-bold text-terracotta-600">Match #{idx + 1}</span>
                    <span>index: {m.index}</span>
                  </div>
                  <div className="font-semibold text-charcoal-900 break-all bg-parchment-50 px-2.5 py-1.5 rounded-lg border border-parchment-200">
                    {m.fullMatch || '(empty match)'}
                  </div>
                  {m.groups.length > 0 && (
                    <div className="grid grid-cols-1 gap-1 pt-1">
                      {m.groups.map((g, gi) => (
                        <div key={gi} className="flex items-center gap-2 text-[11px]">
                          <span className="px-1.5 py-0.5 rounded bg-sage-100 text-sage-800 font-bold">
                            Group {gi + 1}
                          </span>
                          <span className="text-charcoal-800 break-all">{g || '(empty)'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ToolPanel>
      </div>
    </div>
  );
}
