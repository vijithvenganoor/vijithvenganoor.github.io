'use client';

import React, { useState, useMemo } from 'react';
import { html as beautifyHtml, css as beautifyCss } from 'js-beautify';
import { format as formatSql } from 'sql-formatter';
import { Download, Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';

type Lang = 'html' | 'css' | 'sql';

const SAMPLES: Record<Lang, string> = {
  html: `<section class="card"><h1>Studio</h1><p>Warm alabaster <strong>parchment</strong> theme.</p></section>`,
  css: `.card{background:#FAF7F2;color:#18181B;padding:1.5rem;border:1px solid #E8DFD1;}.card:hover{border-color:#C85A32;}`,
  sql: `SELECT t.symbol, SUM(t.qty * t.sell_price - t.qty * t.buy_price) AS gross_pnl FROM trades t WHERE t.trade_date >= '2026-04-01' GROUP BY t.symbol ORDER BY gross_pnl DESC;`,
};

function minifyHtml(code: string): string {
  return code
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function minifyCss(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function minifySql(code: string): string {
  return code
    .replace(/--.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function CodeFormatterTool() {
  const [lang, setLang] = useState<Lang>('sql');
  const [mode, setMode] = useState<'format' | 'minify'>('format');
  const [input, setInput] = useState(SAMPLES.sql);

  const handleLangChange = (next: Lang) => {
    setLang(next);
    setInput(SAMPLES[next]);
  };

  const output = useMemo(() => {
    if (!input.trim()) return '';
    try {
      if (mode === 'minify') {
        if (lang === 'html') return minifyHtml(input);
        if (lang === 'css') return minifyCss(input);
        return minifySql(input);
      }
      if (lang === 'html') return beautifyHtml(input, { indent_size: 2, wrap_line_length: 100 });
      if (lang === 'css') return beautifyCss(input, { indent_size: 2 });
      return formatSql(input, { language: 'sql', tabWidth: 2, keywordCase: 'upper' });
    } catch (err) {
      return `/* Formatting error: ${err instanceof Error ? err.message : 'Invalid syntax'} */`;
    }
  }, [input, lang, mode]);

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['html', 'css', 'sql'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => handleLangChange(l)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase border transition-colors ${
                lang === l
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              {l}
            </button>
          ))}
          <span className="h-4 w-px bg-parchment-300 mx-1" />
          <button
            type="button"
            onClick={() => setMode('format')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
              mode === 'format'
                ? 'bg-sage-700 text-parchment-50 border-sage-700'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Beautify
          </button>
          <button
            type="button"
            onClick={() => setMode('minify')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
              mode === 'minify'
                ? 'bg-terracotta-600 text-parchment-50 border-terracotta-600'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Minify
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLES[lang])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={output} />
          <button
            type="button"
            disabled={!output}
            onClick={() => downloadTextFile(output, `formatted.${lang}`)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            .{lang}
          </button>
        </div>
      </ToolPanel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Input {lang.toUpperCase()}</span>
            <button type="button" onClick={() => setInput('')} className="hover:text-terracotta-600">
              Clear
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={16}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">
              {mode === 'format' ? 'Beautified' : 'Minified'} Output
            </span>
            <span>{output.length.toLocaleString()} chars</span>
          </div>
          <textarea
            readOnly
            value={output}
            rows={16}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
          />
        </ToolPanel>
      </div>
    </div>
  );
}
