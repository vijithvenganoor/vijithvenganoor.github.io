'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { RefreshCw, Download } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';

function generateV4Uuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function UuidGeneratorTool() {
  const [count, setCount] = useState(10);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [rawUuids, setRawUuids] = useState<string[]>([]);

  const regenerate = useCallback((n: number) => {
    const clamped = Math.max(1, Math.min(500, n));
    setRawUuids(Array.from({ length: clamped }, () => generateV4Uuid()));
  }, []);

  useEffect(() => {
    regenerate(count);
  }, [count, regenerate]);

  const formattedList = rawUuids.map((id) => {
    let val = hyphens ? id : id.replace(/-/g, '');
    if (uppercase) val = val.toUpperCase();
    if (braces) val = `{${val}}`;
    return val;
  });

  const allText = formattedList.join('\n');

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-mono font-semibold text-charcoal-800">
            <span>Count:</span>
            <input
              type="number"
              min={1}
              max={500}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
              className="w-20 px-2.5 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="accent-terracotta-600 rounded"
            />
            <span>UPPERCASE</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={hyphens}
              onChange={(e) => setHyphens(e.target.checked)}
              className="accent-terracotta-600 rounded"
            />
            <span>Hyphens (-)</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={braces}
              onChange={(e) => setBraces(e.target.checked)}
              className="accent-terracotta-600 rounded"
            />
            <span>C# Braces {'{}'}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => regenerate(count)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-terracotta-600 hover:bg-terracotta-700 text-parchment-50 transition-colors shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate
          </button>
          <CopyButton text={allText} label="Copy All" />
          <button
            type="button"
            onClick={() => downloadTextFile(allText, 'uuids.txt')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 hover:bg-sage-800 text-parchment-50 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Download .txt
          </button>
        </div>
      </ToolPanel>

      <ToolPanel className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-charcoal-500">
          <span>Generated UUID v4 / GUID List ({formattedList.length})</span>
          <span>CSPRNG crypto.randomUUID()</span>
        </div>
        <textarea
          readOnly
          value={allText}
          rows={Math.min(18, Math.max(6, formattedList.length + 1))}
          className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
        />
      </ToolPanel>
    </div>
  );
}
