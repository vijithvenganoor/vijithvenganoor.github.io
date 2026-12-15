'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Download, Sparkles, CheckCircle2, AlertCircle, ChevronRight, ChevronDown } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

const SAMPLE_JSON = `{
  "service": "SwingHarvest Tax Engine",
  "version": "2.4.0",
  "environment": "client-side",
  "features": ["FIFO matching", "STCG 111A", "LTCG 112A"],
  "thresholds": {
    "ltcgExemptionINR": 125000,
    "sttRateDelivery": 0.001,
    "active": true
  }
}`;

function getJsonLineError(raw: string, err: unknown): { message: string; line?: number; column?: number } {
  const msg = err instanceof Error ? err.message : 'Invalid JSON';
  // Match Chromium/V8 "at position 123" or "line X column Y"
  const lineColMatch = msg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return { message: msg, line: Number(lineColMatch[1]), column: Number(lineColMatch[2]) };
  }
  const posMatch = msg.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const slice = raw.slice(0, pos);
    const lines = slice.split('\n');
    const line = lines.length;
    const column = lines[lines.length - 1].length + 1;
    return { message: `${msg} (Line ${line}, Col ${column})`, line, column };
  }
  return { message: msg };
}

function JsonTreeNode({ name, value, depth = 0 }: { name?: string; value: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isArray = Array.isArray(value);
  const isObject = value !== null && typeof value === 'object';

  if (!isObject) {
    let valClass = 'text-charcoal-800';
    let display = JSON.stringify(value);
    if (typeof value === 'string') valClass = 'text-sage-700';
    else if (typeof value === 'number') valClass = 'text-terracotta-600';
    else if (typeof value === 'boolean') valClass = 'text-amber-700 font-semibold';
    else if (value === null) {
      valClass = 'text-charcoal-400 italic';
      display = 'null';
    }
    return (
      <div className="font-mono text-xs py-0.5 pl-4 flex items-baseline gap-1.5">
        {name !== undefined && <span className="text-charcoal-600">&quot;{name}&quot;:</span>}
        <span className={`${valClass} break-all`}>{display}</span>
      </div>
    );
  }

  const entries = isArray
    ? (value as unknown[]).map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);

  return (
    <div className="font-mono text-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 py-0.5 px-1 rounded hover:bg-parchment-200/70 text-charcoal-800 w-full text-left"
      >
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-charcoal-500 shrink-0" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-charcoal-500 shrink-0" />
        )}
        {name !== undefined && <span className="text-charcoal-700 font-medium">&quot;{name}&quot;:</span>}
        <span className="text-charcoal-500">
          {isArray ? `[${entries.length}]` : `{${entries.length}}`}
        </span>
      </button>
      {open && (
        <div className="pl-4 border-l border-parchment-300 ml-2">
          {entries.map(([k, v]) => (
            <JsonTreeNode key={k} name={isArray ? undefined : k} value={v} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<2 | 4>(2);
  const [viewMode, setViewMode] = useState<'formatted' | 'minified' | 'tree'>('formatted');

  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    if (payload.type === 'text' && payload.text) setInput(payload.text);
    else if (payload.type === 'file' && payload.files?.[0]) {
      payload.files[0].text().then((t) => setInput(t)).catch(() => {});
    }
  }, [consumeTransferPayload]);

  const parsed = useMemo(() => {
    if (!input.trim()) {
      return { valid: false, empty: true, data: null as unknown, error: null as ReturnType<typeof getJsonLineError> | null };
    }
    try {
      const data = JSON.parse(input);
      return { valid: true, empty: false, data, error: null };
    } catch (err) {
      return { valid: false, empty: false, data: null, error: getJsonLineError(input, err) };
    }
  }, [input]);

  const outputText = useMemo(() => {
    if (!parsed.valid) return '';
    return viewMode === 'minified'
      ? JSON.stringify(parsed.data)
      : JSON.stringify(parsed.data, null, indent);
  }, [parsed, viewMode, indent]);

  useToolChain(
    parsed.valid
      ? [
          {
            label: 'Generate C# / TS Models →',
            targetSlug: 'json-to-csharp-ts',
            getPayload: () => ({ type: 'text', text: outputText, detectedKind: 'JSON' }),
          },
          {
            label: 'Convert to YAML →',
            targetSlug: 'yaml-json',
            getPayload: () => ({ type: 'text', text: outputText, detectedKind: 'JSON' }),
          },
        ]
      : [],
    [parsed.valid, outputText]
  );

  const handleFormatClick = (spaces: 2 | 4) => {
    setIndent(spaces);
    setViewMode('formatted');
    if (parsed.valid) {
      setInput(JSON.stringify(parsed.data, null, spaces));
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleFormatClick(2)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              viewMode === 'formatted' && indent === 2
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700 hover:bg-parchment-200'
            }`}
          >
            Prettify (2 spaces)
          </button>
          <button
            type="button"
            onClick={() => handleFormatClick(4)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              viewMode === 'formatted' && indent === 4
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700 hover:bg-parchment-200'
            }`}
          >
            Prettify (4 spaces)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('minified')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              viewMode === 'minified'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700 hover:bg-parchment-200'
            }`}
          >
            Minify
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              viewMode === 'tree'
                ? 'bg-sage-700 text-parchment-50 border-sage-700'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700 hover:bg-parchment-200'
            }`}
          >
            Tree View
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_JSON)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={outputText} disabled={!parsed.valid} />
          <button
            type="button"
            disabled={!parsed.valid}
            onClick={() => downloadTextFile(outputText, 'formatted.json', 'application/json')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 hover:bg-sage-800 text-parchment-50 disabled:opacity-40 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        </div>
      </ToolPanel>

      {/* Validation Status */}
      {!parsed.empty && (
        <div
          className={`rounded-2xl px-4 py-2.5 border text-xs font-mono flex items-center gap-2 ${
            parsed.valid
              ? 'bg-sage-50 border-sage-200 text-sage-800'
              : 'bg-terracotta-50 border-terracotta-500/40 text-terracotta-700'
          }`}
        >
          {parsed.valid ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-sage-700 shrink-0" />
              <span>Valid JSON • {outputText.length.toLocaleString()} chars</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-terracotta-600 shrink-0" />
              <span>{parsed.error?.message}</span>
            </>
          )}
        </div>
      )}

      {/* Split Panes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="flex flex-col space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Input JSON</span>
            <button
              type="button"
              onClick={() => setInput('')}
              className="hover:text-terracotta-600 transition-colors"
            >
              Clear
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder="Paste raw JSON here..."
            className="w-full h-[420px] p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600 resize-y"
          />
        </ToolPanel>

        <ToolPanel className="flex flex-col space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">
              {viewMode === 'tree' ? 'Interactive Tree' : viewMode === 'minified' ? 'Minified Output' : 'Formatted Output'}
            </span>
          </div>
          {viewMode === 'tree' ? (
            <div className="w-full h-[420px] overflow-auto p-3.5 rounded-xl bg-parchment-100 border border-parchment-300">
              {parsed.valid ? (
                <JsonTreeNode value={parsed.data} />
              ) : (
                <p className="text-xs font-mono text-charcoal-400">
                  Fix JSON syntax on the left to inspect the tree.
                </p>
              )}
            </div>
          ) : (
            <textarea
              readOnly
              value={outputText}
              spellCheck={false}
              placeholder="Formatted output appears here..."
              className="w-full h-[420px] p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none resize-y"
            />
          )}
        </ToolPanel>
      </div>
    </div>
  );
}
