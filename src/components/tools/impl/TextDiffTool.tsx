'use client';

import React, { useState, useMemo } from 'react';
import { diffLines } from 'diff';
import { Sparkles, Columns, AlignJustify } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';

const SAMPLE_LEFT = `function calculateTax(gain, daysHeld) {
  const rate = 0.15;
  return gain * rate;
}`;

const SAMPLE_RIGHT = `function calculateCapitalGainsTax(gain, daysHeld) {
  if (gain <= 0) return 0;
  // Updated Section 111A STCG rate (20%)
  const rate = daysHeld >= 365 ? 0.125 : 0.20;
  return Math.round(gain * rate);
}`;

export default function TextDiffTool() {
  const [original, setOriginal] = useState(SAMPLE_LEFT);
  const [modified, setModified] = useState(SAMPLE_RIGHT);
  const [layout, setLayout] = useState<'side-by-side' | 'inline'>('side-by-side');

  const diffResult = useMemo(() => {
    const parts = diffLines(original, modified);
    let added = 0;
    let removed = 0;
    const inlineRows: { type: 'added' | 'removed' | 'same'; text: string; oldLine?: number; newLine?: number }[] = [];
    const sideRows: {
      left?: { text: string; line: number; type: 'removed' | 'same' };
      right?: { text: string; line: number; type: 'added' | 'same' };
    }[] = [];

    let oldNum = 1;
    let newNum = 1;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const lines = part.value.replace(/\n$/, '').split('\n');
      if (part.value === '') continue;

      if (part.removed && parts[i + 1]?.added) {
        // Pair removed + added lines side-by-side
        const nextLines = parts[i + 1].value.replace(/\n$/, '').split('\n');
        const maxLen = Math.max(lines.length, nextLines.length);
        for (let j = 0; j < maxLen; j++) {
          const l = lines[j];
          const r = nextLines[j];
          if (l !== undefined) {
            removed++;
            inlineRows.push({ type: 'removed', text: l, oldLine: oldNum });
          }
          if (r !== undefined) {
            added++;
            inlineRows.push({ type: 'added', text: r, newLine: newNum });
          }
          sideRows.push({
            left: l !== undefined ? { text: l, line: oldNum++, type: 'removed' } : undefined,
            right: r !== undefined ? { text: r, line: newNum++, type: 'added' } : undefined,
          });
        }
        i++;
      } else if (part.added) {
        for (const l of lines) {
          added++;
          inlineRows.push({ type: 'added', text: l, newLine: newNum });
          sideRows.push({ right: { text: l, line: newNum++, type: 'added' } });
        }
      } else if (part.removed) {
        for (const l of lines) {
          removed++;
          inlineRows.push({ type: 'removed', text: l, oldLine: oldNum });
          sideRows.push({ left: { text: l, line: oldNum++, type: 'removed' } });
        }
      } else {
        for (const l of lines) {
          inlineRows.push({ type: 'same', text: l, oldLine: oldNum, newLine: newNum });
          sideRows.push({
            left: { text: l, line: oldNum++, type: 'same' },
            right: { text: l, line: newNum++, type: 'same' },
          });
        }
      }
    }

    const patchText = inlineRows
      .map((r) => `${r.type === 'added' ? '+' : r.type === 'removed' ? '-' : ' '} ${r.text}`)
      .join('\n');

    return { added, removed, inlineRows, sideRows, patchText };
  }, [original, modified]);

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLayout('side-by-side')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              layout === 'side-by-side'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            Side-by-Side
          </button>
          <button
            type="button"
            onClick={() => setLayout('inline')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              layout === 'inline'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            <AlignJustify className="w-3.5 h-3.5" />
            Inline
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-sage-50 border border-sage-200 text-sage-700 text-xs font-mono font-bold">
            +{diffResult.added} added
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-terracotta-50 border border-terracotta-200 text-terracotta-700 text-xs font-mono font-bold">
            -{diffResult.removed} removed
          </span>
          <button
            type="button"
            onClick={() => {
              setOriginal(SAMPLE_LEFT);
              setModified(SAMPLE_RIGHT);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={diffResult.patchText} label="Copy Diff" />
        </div>
      </ToolPanel>

      {/* Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Original Text</span>
            <button type="button" onClick={() => setOriginal('')} className="hover:text-terracotta-600">
              Clear
            </button>
          </div>
          <textarea
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Modified Text</span>
            <button type="button" onClick={() => setModified('')} className="hover:text-terracotta-600">
              Clear
            </button>
          </div>
          <textarea
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>
      </div>

      {/* Diff Output */}
      <ToolPanel className="overflow-x-auto p-0">
        {layout === 'side-by-side' ? (
          <table className="w-full border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-parchment-200/70 border-b border-parchment-300 text-left text-[11px] text-charcoal-600">
                <th className="py-2 px-3 w-10">#</th>
                <th className="py-2 px-3 w-1/2 border-r border-parchment-300">Original</th>
                <th className="py-2 px-3 w-10">#</th>
                <th className="py-2 px-3 w-1/2">Modified</th>
              </tr>
            </thead>
            <tbody>
              {diffResult.sideRows.map((row, idx) => (
                <tr key={idx} className="border-b border-parchment-200/80">
                  <td className="py-1 px-2 text-right text-charcoal-400 select-none bg-parchment-100/60">
                    {row.left?.line ?? ''}
                  </td>
                  <td
                    className={`py-1 px-3 whitespace-pre-wrap break-all border-r border-parchment-300 ${
                      row.left?.type === 'removed'
                        ? 'bg-terracotta-100/80 text-terracotta-700'
                        : 'text-charcoal-800'
                    }`}
                  >
                    {row.left ? `${row.left.type === 'removed' ? '- ' : '  '}${row.left.text}` : ''}
                  </td>
                  <td className="py-1 px-2 text-right text-charcoal-400 select-none bg-parchment-100/60">
                    {row.right?.line ?? ''}
                  </td>
                  <td
                    className={`py-1 px-3 whitespace-pre-wrap break-all ${
                      row.right?.type === 'added'
                        ? 'bg-sage-100/90 text-sage-800'
                        : 'text-charcoal-800'
                    }`}
                  >
                    {row.right ? `${row.right.type === 'added' ? '+ ' : '  '}${row.right.text}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="divide-y divide-parchment-200/70 font-mono text-xs">
            {diffResult.inlineRows.map((row, idx) => (
              <div
                key={idx}
                className={`flex items-start px-3 py-1 ${
                  row.type === 'added'
                    ? 'bg-sage-100/90 text-sage-800'
                    : row.type === 'removed'
                    ? 'bg-terracotta-100/80 text-terracotta-700'
                    : 'text-charcoal-800'
                }`}
              >
                <span className="w-8 shrink-0 text-charcoal-400 select-none">
                  {row.oldLine ?? ''}
                </span>
                <span className="w-8 shrink-0 text-charcoal-400 select-none">
                  {row.newLine ?? ''}
                </span>
                <span className="w-5 shrink-0 font-bold select-none">
                  {row.type === 'added' ? '+' : row.type === 'removed' ? '-' : ' '}
                </span>
                <span className="whitespace-pre-wrap break-all flex-1">{row.text}</span>
              </div>
            ))}
          </div>
        )}
      </ToolPanel>
    </div>
  );
}
