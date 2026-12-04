'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { useToolTransfer } from '@/context/ToolTransferContext';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
  'is', 'are', 'was', 'were', 'be', 'been', 'this', 'that', 'it', 'as', 'from', 'your', 'you',
]);

const SAMPLE_TEXT = `Architecting enterprise WealthTech in .NET by day, and shipping privacy-first AI apps, SaaS tools, and client-side browser utilities by night from Kochi, Kerala.

Every tool in this Utility Suite runs strictly inside your browser with zero backend tracking or file uploads.`;

export default function WordCounterTool() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [ignoreStopWords, setIgnoreStopWords] = useState(true);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text) {
      setText(payload.text);
    }
  }, [consumeTransferPayload]);

  const metrics = useMemo(() => {
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const wordsArr = text.trim() ? text.trim().split(/\s+/) : [];
    const words = wordsArr.length;
    const sentences = text.trim()
      ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = text.trim()
      ? text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readingSec = Math.round((words / 220) * 60);
    const speakingSec = Math.round((words / 135) * 60);

    const freq = new Map<string, number>();
    wordsArr.forEach((raw) => {
      const clean = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!clean || clean.length < 2) return;
      if (ignoreStopWords && STOP_WORDS.has(clean)) return;
      freq.set(clean, (freq.get(clean) ?? 0) + 1);
    });

    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({
        word,
        count,
        pct: words > 0 ? ((count / words) * 100).toFixed(1) : '0.0',
      }));

    return { chars, charsNoSpaces, words, sentences, paragraphs, readingSec, speakingSec, topKeywords };
  }, [text, ignoreStopWords]);

  const fmtDuration = (secs: number) => {
    if (secs === 0) return '0s';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const summaryText = `Words: ${metrics.words} | Characters: ${metrics.chars} | Sentences: ${metrics.sentences} | Reading Time: ${fmtDuration(metrics.readingSec)}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', value: metrics.words },
          { label: 'Characters', value: metrics.chars },
          { label: 'No Spaces', value: metrics.charsNoSpaces },
          { label: 'Sentences', value: metrics.sentences },
          { label: 'Paragraphs', value: metrics.paragraphs },
          { label: 'Read / Speak', value: `${fmtDuration(metrics.readingSec)} / ${fmtDuration(metrics.speakingSec)}` },
        ].map((stat) => (
          <ToolPanel key={stat.label} className="p-4 text-center space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-charcoal-500">
              {stat.label}
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-charcoal-900 font-mono">
              {stat.value}
            </div>
          </ToolPanel>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <ToolPanel className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
              Input Text
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setText(SAMPLE_TEXT)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
              >
                <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
                Sample
              </button>
              <button
                type="button"
                onClick={() => setText('')}
                className="px-3 py-1 rounded-xl text-xs font-mono text-charcoal-600 hover:text-terracotta-600"
              >
                Clear
              </button>
              <CopyButton text={summaryText} label="Copy Stats" />
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={13}
            placeholder="Start typing or paste your article..."
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 text-sm text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
              Keyword Density
            </span>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-charcoal-600 cursor-pointer">
              <input
                type="checkbox"
                checked={ignoreStopWords}
                onChange={(e) => setIgnoreStopWords(e.target.checked)}
                className="accent-terracotta-600"
              />
              <span>Skip stop words</span>
            </label>
          </div>

          {metrics.topKeywords.length === 0 ? (
            <p className="text-xs font-mono text-charcoal-400 py-6 text-center">
              Type text to inspect top keywords.
            </p>
          ) : (
            <div className="space-y-2">
              {metrics.topKeywords.map((kw) => (
                <div
                  key={kw.word}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono"
                >
                  <span className="font-semibold text-charcoal-900">{kw.word}</span>
                  <span className="text-charcoal-600">
                    {kw.count}× <span className="text-sage-700 font-bold">({kw.pct}%)</span>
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
