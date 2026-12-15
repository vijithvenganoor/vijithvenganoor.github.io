'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Download, Sparkles, AlertCircle } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

const SAMPLE_JSON = `{
  "orderId": "ORD-2026-8841",
  "symbol": "TATAMOTORS",
  "quantity": 120,
  "avgPrice": 942.55,
  "isIntraday": false,
  "notes": null,
  "tags": ["swing", "nse"],
  "charges": {
    "stt": 113.1,
    "dpFee": 15.93
  }
}`;

function toPascalCase(key: string): string {
  const cleaned = key
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
  if (!cleaned) return 'Property';
  return /^\d/.test(cleaned) ? `Prop${cleaned}` : cleaned;
}

function generateModels(
  data: unknown,
  rootName: string,
  useJsonPropName: boolean,
  useNullable: boolean,
  tsKind: 'interface' | 'type'
): { csharp: string; typescript: string } {
  const csClasses: string[] = [];
  const tsBlocks: string[] = [];
  const seenNames = new Set<string>();

  const uniqueName = (base: string) => {
    let name = toPascalCase(base);
    let idx = 2;
    while (seenNames.has(name)) {
      name = `${toPascalCase(base)}${idx++}`;
    }
    seenNames.add(name);
    return name;
  };

  function inferCsType(val: unknown, propHint: string): string {
    if (val === null || val === undefined) return useNullable ? 'object?' : 'object';
    if (typeof val === 'string') return useNullable ? 'string?' : 'string';
    if (typeof val === 'boolean') return useNullable ? 'bool?' : 'bool';
    if (typeof val === 'number') {
      const base = Number.isInteger(val) ? 'long' : 'decimal';
      return useNullable ? `${base}?` : base;
    }
    if (Array.isArray(val)) {
      if (val.length === 0) return 'List<object>';
      const first = val.find((x) => x !== null && x !== undefined) ?? val[0];
      const itemType = inferCsType(first, `${propHint}Item`).replace(/\?$/, '');
      return `List<${itemType}>`;
    }
    if (typeof val === 'object') {
      const clsName = buildCsClass(val as Record<string, unknown>, propHint);
      return useNullable ? `${clsName}?` : clsName;
    }
    return 'object';
  }

  function buildCsClass(obj: Record<string, unknown>, hint: string): string {
    const clsName = uniqueName(hint);
    const lines: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const propName = toPascalCase(k);
      const csType = inferCsType(v, propName);
      if (useJsonPropName) {
        lines.push(`    [JsonPropertyName("${k}")]`);
      }
      lines.push(`    public ${csType} ${propName} { get; set; }`);
    }
    csClasses.push(`public class ${clsName}\n{\n${lines.join('\n')}\n}`);
    return clsName;
  }

  const tsSeen = new Set<string>();
  const uniqueTsName = (base: string) => {
    let name = toPascalCase(base);
    let idx = 2;
    while (tsSeen.has(name)) {
      name = `${toPascalCase(base)}${idx++}`;
    }
    tsSeen.add(name);
    return name;
  };

  function inferTsType(val: unknown, propHint: string): string {
    if (val === null || val === undefined) return 'null';
    if (typeof val === 'string') return 'string';
    if (typeof val === 'number') return 'number';
    if (typeof val === 'boolean') return 'boolean';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'unknown[]';
      const first = val.find((x) => x !== null && x !== undefined) ?? val[0];
      const inner = inferTsType(first, `${propHint}Item`);
      return inner.includes('|') ? `(${inner})[]` : `${inner}[]`;
    }
    if (typeof val === 'object') {
      return buildTsBlock(val as Record<string, unknown>, propHint);
    }
    return 'unknown';
  }

  function buildTsBlock(obj: Record<string, unknown>, hint: string): string {
    const typeName = uniqueTsName(hint);
    const lines: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `"${k}"`;
      const tsType = inferTsType(v, toPascalCase(k));
      const nullableSuffix = v === null || useNullable ? '?' : '';
      lines.push(`  ${safeKey}${nullableSuffix}: ${tsType};`);
    }
    const decl =
      tsKind === 'interface'
        ? `export interface ${typeName} {\n${lines.join('\n')}\n}`
        : `export type ${typeName} = {\n${lines.join('\n')}\n};`;
    tsBlocks.push(decl);
    return typeName;
  }

  if (Array.isArray(data)) {
    const first = data.find((x) => x && typeof x === 'object') ?? {};
    if (typeof first === 'object' && first !== null && !Array.isArray(first)) {
      buildCsClass(first as Record<string, unknown>, rootName);
      buildTsBlock(first as Record<string, unknown>, rootName);
    }
  } else if (data && typeof data === 'object') {
    buildCsClass(data as Record<string, unknown>, rootName);
    buildTsBlock(data as Record<string, unknown>, rootName);
  }

  const csHeader = useJsonPropName ? 'using System.Collections.Generic;\nusing System.Text.Json.Serialization;\n\n' : 'using System.Collections.Generic;\n\n';
  return {
    csharp: csHeader + csClasses.reverse().join('\n\n'),
    typescript: tsBlocks.reverse().join('\n\n'),
  };
}

export default function JsonToCsharpTsTool() {
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [rootName, setRootName] = useState('TradeOrder');
  const [useJsonPropName, setUseJsonPropName] = useState(true);
  const [useNullable, setUseNullable] = useState(true);
  const [tsKind, setTsKind] = useState<'interface' | 'type'>('interface');
  const [activeTab, setActiveTab] = useState<'both' | 'csharp' | 'typescript'>('both');
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    if (payload.type === 'text' && payload.text) setJsonInput(payload.text);
    else if (payload.type === 'file' && payload.files?.[0]) {
      payload.files[0].text().then((t) => setJsonInput(t)).catch(() => {});
    }
  }, [consumeTransferPayload]);

  const parsed = useMemo(() => {
    if (!jsonInput.trim()) return { ok: false as const, error: 'Paste a JSON object or array.' };
    try {
      const data = JSON.parse(jsonInput);
      if (typeof data !== 'object' || data === null) {
        return { ok: false as const, error: 'Root JSON value must be an object or array of objects.' };
      }
      const models = generateModels(
        data,
        rootName.trim() || 'RootObject',
        useJsonPropName,
        useNullable,
        tsKind
      );
      return { ok: true as const, ...models };
    } catch (e) {
      return {
        ok: false as const,
        error: e instanceof Error ? e.message : 'Invalid JSON syntax',
      };
    }
  }, [jsonInput, rootName, useJsonPropName, useNullable, tsKind]);

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-mono font-semibold text-charcoal-800">
            <span>Root Name:</span>
            <input
              type="text"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              className="w-36 px-2.5 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono"
            />
          </label>

          <label className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useJsonPropName}
              onChange={(e) => setUseJsonPropName(e.target.checked)}
              className="accent-terracotta-600"
            />
            <span>[JsonPropertyName]</span>
          </label>

          <label className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useNullable}
              onChange={(e) => setUseNullable(e.target.checked)}
              className="accent-terracotta-600"
            />
            <span>Nullable (?)</span>
          </label>

          <div className="flex items-center gap-1">
            {(['interface', 'type'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTsKind(k)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border ${
                  tsKind === k
                    ? 'bg-sage-700 text-parchment-50 border-sage-700'
                    : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                }`}
              >
                TS {k}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setJsonInput(SAMPLE_JSON)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          {(['both', 'csharp', 'typescript'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-semibold border capitalize ${
                activeTab === t
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              {t === 'csharp' ? 'C#' : t === 'typescript' ? 'TS' : 'Both'}
            </button>
          ))}
        </div>
      </ToolPanel>

      {!parsed.ok && (
        <div className="rounded-xl px-4 py-2.5 bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{parsed.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <ToolPanel className="lg:col-span-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Input JSON</span>
            <button
              type="button"
              onClick={() => setJsonInput('')}
              className="hover:text-terracotta-600"
            >
              Clear
            </button>
          </div>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={18}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {(activeTab === 'both' || activeTab === 'csharp') && (
            <ToolPanel className={`space-y-2 ${activeTab === 'csharp' ? 'md:col-span-2' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-sage-700">
                  C# POCO Classes
                </span>
                <div className="flex items-center gap-1.5">
                  <CopyButton text={parsed.ok ? parsed.csharp : ''} label="Copy C#" />
                  <button
                    type="button"
                    disabled={!parsed.ok}
                    onClick={() =>
                      parsed.ok && downloadTextFile(parsed.csharp, `${rootName || 'Model'}.cs`)
                    }
                    className="p-1.5 rounded-xl bg-sage-700 text-parchment-50 disabled:opacity-40"
                    aria-label="Download C# file"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                value={parsed.ok ? parsed.csharp : ''}
                rows={18}
                spellCheck={false}
                className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
              />
            </ToolPanel>
          )}

          {(activeTab === 'both' || activeTab === 'typescript') && (
            <ToolPanel className={`space-y-2 ${activeTab === 'typescript' ? 'md:col-span-2' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-terracotta-600">
                  TypeScript Definitions
                </span>
                <div className="flex items-center gap-1.5">
                  <CopyButton text={parsed.ok ? parsed.typescript : ''} label="Copy TS" />
                  <button
                    type="button"
                    disabled={!parsed.ok}
                    onClick={() =>
                      parsed.ok && downloadTextFile(parsed.typescript, `${rootName || 'model'}.ts`)
                    }
                    className="p-1.5 rounded-xl bg-sage-700 text-parchment-50 disabled:opacity-40"
                    aria-label="Download TypeScript file"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                value={parsed.ok ? parsed.typescript : ''}
                rows={18}
                spellCheck={false}
                className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
              />
            </ToolPanel>
          )}
        </div>
      </div>
    </div>
  );
}
