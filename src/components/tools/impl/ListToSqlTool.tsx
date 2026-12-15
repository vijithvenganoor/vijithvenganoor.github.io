'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

type OutputMode = 'sql-in' | 'sql-insert' | 'json';

const SAMPLE_LIST = `INFY
TCS
TATAMOTORS
INFY
HDFCBANK, RELIANCE
ICICIBANK`;

export default function ListToSqlTool() {
  const [input, setInput] = useState(SAMPLE_LIST);
  const [mode, setMode] = useState<OutputMode>('sql-in');
  const [dedupe, setDedupe] = useState(true);
  const [numericMode, setNumericMode] = useState(false);
  const [tableName, setTableName] = useState('watchlist_stocks');
  const [columnName, setColumnName] = useState('symbol');
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    if (payload.type === 'text' && payload.text) setInput(payload.text);
    else if (payload.type === 'file' && payload.files?.[0]) {
      payload.files[0].text().then((t) => setInput(t)).catch(() => {});
    }
  }, [consumeTransferPayload]);

  const items = useMemo(() => {
    const raw = input
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return dedupe ? Array.from(new Set(raw)) : raw;
  }, [input, dedupe]);

  const output = useMemo(() => {
    if (items.length === 0) return '';
    const formatSqlLiteral = (v: string) => {
      if (numericMode && /^-?\d+(\.\d+)?$/.test(v)) return v;
      return `'${v.replace(/'/g, "''")}'`;
    };

    if (mode === 'sql-in') {
      return `IN (\n  ${items.map(formatSqlLiteral).join(',\n  ')}\n)`;
    }
    if (mode === 'sql-insert') {
      const tbl = tableName.trim() || 'my_table';
      const col = columnName.trim() || 'value';
      const rows = items.map((v) => `  (${formatSqlLiteral(v)})`).join(',\n');
      return `INSERT INTO ${tbl} (${col})\nVALUES\n${rows};`;
    }
    const jsonValues = numericMode
      ? items.map((v) => (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v))
      : items;
    return JSON.stringify(jsonValues, null, 2);
  }, [items, mode, numericMode, tableName, columnName]);

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'sql-in', label: 'SQL IN (...)' },
              { id: 'sql-insert', label: 'SQL INSERT' },
              { id: 'json', label: 'JSON Array' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                mode === m.id
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              {m.label}
            </button>
          ))}

          <label className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-700 ml-2 cursor-pointer">
            <input
              type="checkbox"
              checked={dedupe}
              onChange={(e) => setDedupe(e.target.checked)}
              className="accent-terracotta-600"
            />
            <span>Deduplicate</span>
          </label>

          <label className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={numericMode}
              onChange={(e) => setNumericMode(e.target.checked)}
              className="accent-terracotta-600"
            />
            <span>Unquoted Numbers</span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_LIST)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={output} />
          <button
            type="button"
            disabled={!output}
            onClick={() =>
              downloadTextFile(output, mode === 'json' ? 'list.json' : 'query.sql')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            Save
          </button>
        </div>
      </ToolPanel>

      {mode === 'sql-insert' && (
        <ToolPanel className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Table Name</span>
            <input
              type="text"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Column Name</span>
            <input
              type="text"
              value={columnName}
              onChange={(e) => setColumnName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
        </ToolPanel>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Newline / CSV Input</span>
            <span className="text-sage-700 font-bold">{items.length} unique items</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={14}
            placeholder="Paste items separated by newline, comma, or semicolon..."
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
            Generated Output
          </div>
          <textarea
            readOnly
            value={output}
            rows={14}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
          />
        </ToolPanel>
      </div>
    </div>
  );
}
