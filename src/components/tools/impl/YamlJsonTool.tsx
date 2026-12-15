'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { load as loadYaml, dump as dumpYaml } from 'js-yaml';
import { AlertCircle, Download, Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

type Mode = 'yaml-to-json' | 'json-to-yaml' | 'env-parser';

const SAMPLES: Record<Mode, string> = {
  'yaml-to-json': `service: portfolio-tools\nversion: 3\nfeatures:\n  - client-side\n  - offline-first\nsecurity:\n  sharedArrayBuffer: false\n  cspSafe: true`,
  'json-to-yaml': `{\n  "service": "portfolio-tools",\n  "version": 3,\n  "features": ["client-side", "offline-first"],\n  "security": { "sharedArrayBuffer": false }\n}`,
  'env-parser': `# App Config\nNEXT_PUBLIC_SITE_URL="https://vijithvenganoor.github.io"\nNODE_ENV=production\nAPI_TIMEOUT_MS=5000\nINVALID LINE WITHOUT EQUALS`,
};

function parseEnvContent(raw: string): {
  entries: { line: number; key: string; value: string; valid: boolean; error?: string }[];
  jsonObj: Record<string, string>;
} {
  const lines = raw.split(/\r?\n/);
  const entries: { line: number; key: string; value: string; valid: boolean; error?: string }[] = [];
  const jsonObj: Record<string, string> = {};

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) {
      entries.push({
        line: idx + 1,
        key: trimmed,
        value: '',
        valid: false,
        error: 'Missing "=" separator',
      });
      return;
    }
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    const validKey = /^[A-Za-z_][A-Za-z0-9_]*$/.test(key);
    entries.push({
      line: idx + 1,
      key,
      value: val,
      valid: validKey,
      error: validKey ? undefined : 'Invalid env key identifier',
    });
    if (validKey) jsonObj[key] = val;
  });

  return { entries, jsonObj };
}

export default function YamlJsonTool() {
  const [mode, setMode] = useState<Mode>('yaml-to-json');
  const [input, setInput] = useState(SAMPLES['yaml-to-json']);

  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    const loadText = (txt: string) => {
      const t = txt.trim();
      if (t.startsWith('{') || t.startsWith('[')) setMode('json-to-yaml');
      else setMode('yaml-to-json');
      setInput(txt);
    };
    if (payload.type === 'text' && payload.text) {
      loadText(payload.text);
    } else if (payload.type === 'file' && payload.files?.[0]) {
      payload.files[0].text().then(loadText).catch(() => {});
    }
  }, [consumeTransferPayload]);

  const result = useMemo(() => {
    if (!input.trim()) return { ok: true as const, output: '', envRows: [] as ReturnType<typeof parseEnvContent>['entries'] };
    try {
      if (mode === 'yaml-to-json') {
        const parsed = loadYaml(input);
        return { ok: true as const, output: JSON.stringify(parsed, null, 2), envRows: [] };
      }
      if (mode === 'json-to-yaml') {
        const parsed = JSON.parse(input);
        return { ok: true as const, output: dumpYaml(parsed, { indent: 2, lineWidth: 100 }), envRows: [] };
      }
      const env = parseEnvContent(input);
      return { ok: true as const, output: JSON.stringify(env.jsonObj, null, 2), envRows: env.entries };
    } catch (e) {
      return {
        ok: false as const,
        output: '',
        error: e instanceof Error ? e.message : 'Syntax error',
        envRows: [],
      };
    }
  }, [input, mode]);

  useToolChain(
    result.ok && (mode === 'yaml-to-json' || mode === 'env-parser') && result.output
      ? [
          {
            label: 'Generate C# / TS Models →',
            targetSlug: 'json-to-csharp-ts',
            getPayload: () => ({ type: 'text', text: result.output, detectedKind: 'JSON' }),
          },
          {
            label: 'Open in JSON Formatter →',
            targetSlug: 'json-formatter',
            getPayload: () => ({ type: 'text', text: result.output, detectedKind: 'JSON' }),
          },
        ]
      : [],
    [result, mode]
  );

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'yaml-to-json', label: 'YAML → JSON' },
              { id: 'json-to-yaml', label: 'JSON → YAML' },
              { id: 'env-parser', label: '.ENV Parser' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setInput(SAMPLES[m.id]);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                mode === m.id
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLES[mode])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={result.ok ? result.output : ''} disabled={!result.ok} />
          <button
            type="button"
            disabled={!result.ok || !result.output}
            onClick={() =>
              result.ok &&
              downloadTextFile(result.output, mode === 'json-to-yaml' ? 'config.yaml' : 'config.json')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            Save
          </button>
        </div>
      </ToolPanel>

      {!result.ok && (
        <div className="rounded-xl px-4 py-2.5 bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{result.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Input</span>
            <button type="button" onClick={() => setInput('')} className="hover:text-terracotta-600">
              Clear
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={15}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="space-y-3">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-sage-700">
            {mode === 'json-to-yaml' ? 'YAML Output' : 'JSON Output'}
          </div>
          <textarea
            readOnly
            value={result.ok ? result.output : ''}
            rows={mode === 'env-parser' ? 9 : 15}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
          />

          {mode === 'env-parser' && result.envRows.length > 0 && (
            <div className="rounded-xl border border-parchment-300 bg-parchment-100/80 divide-y divide-parchment-200 max-h-44 overflow-y-auto text-xs font-mono">
              {result.envRows.map((row) => (
                <div key={row.line} className="px-3 py-1.5 flex items-center justify-between gap-2">
                  <span className={row.valid ? 'text-charcoal-900 font-semibold' : 'text-terracotta-600 font-bold'}>
                    L{row.line}: {row.key}
                  </span>
                  <span className={row.valid ? 'text-sage-700 truncate' : 'text-terracotta-600'}>
                    {row.valid ? row.value : row.error}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ToolPanel>
      </div>
    </div>
  );
}
