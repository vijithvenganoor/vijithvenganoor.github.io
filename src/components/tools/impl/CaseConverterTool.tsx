'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { useToolTransfer } from '@/context/ToolTransferContext';

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function convertLine(line: string, mode: string): string {
  if (!line.trim()) return '';
  if (mode === 'upper') return line.toUpperCase();
  if (mode === 'lower') return line.toLowerCase();

  const words = splitWords(line);
  if (words.length === 0) return '';

  switch (mode) {
    case 'camel':
      return words
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join('');
    case 'pascal':
      return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    case 'snake':
      return words.map((w) => w.toLowerCase()).join('_');
    case 'kebab':
      return words.map((w) => w.toLowerCase()).join('-');
    case 'title':
      return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    default:
      return line;
  }
}

const CASES = [
  { id: 'camel', label: 'camelCase' },
  { id: 'pascal', label: 'PascalCase' },
  { id: 'snake', label: 'snake_case' },
  { id: 'kebab', label: 'kebab-case' },
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'lower', label: 'lowercase' },
  { id: 'title', label: 'Title Case' },
] as const;

export default function CaseConverterTool() {
  const [input, setInput] = useState('portfolioRebalanceEngine\nswing_trade_calculator\nMasculine Watercolor Studio');
  const [selectedCase, setSelectedCase] = useState<(typeof CASES)[number]['id']>('snake');
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text) {
      setInput(payload.text);
    }
  }, [consumeTransferPayload]);

  const allOutputs = useMemo(() => {
    const lines = input.split('\n');
    return Object.fromEntries(
      CASES.map((c) => [c.id, lines.map((l) => convertLine(l, c.id)).join('\n')])
    ) as Record<(typeof CASES)[number]['id'], string>;
  }, [input]);

  const activeOutput = allOutputs[selectedCase];

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CASES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCase(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
                selectedCase === c.id
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700 hover:bg-parchment-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setInput('portfolioRebalanceEngine\nswing_trade_calculator\nMasculine Watercolor Studio')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={activeOutput} />
        </div>
      </ToolPanel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Input Text (Line-by-Line)</span>
            <button type="button" onClick={() => setInput('')} className="hover:text-terracotta-600">
              Clear
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            placeholder="Type or paste identifiers or sentences..."
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-sage-700">
            Converted Output ({CASES.find((c) => c.id === selectedCase)?.label})
          </div>
          <textarea
            readOnly
            value={activeOutput}
            rows={10}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
          />
        </ToolPanel>
      </div>
    </div>
  );
}
