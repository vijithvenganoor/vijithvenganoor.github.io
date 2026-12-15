'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { useToolTransfer } from '@/context/ToolTransferContext';

const SAMPLE_URL =
  'https://vijithvenganoor.github.io/tools/qr-generator/?mode=upi&pa=vijith%40upi&pn=Vijith%20V%20S&cu=INR';

export default function UrlEncoderTool() {
  const [rawUrl, setRawUrl] = useState(SAMPLE_URL);
  const [encodeMode, setEncodeMode] = useState<'component' | 'full'>('component');
  const [textInput, setTextInput] = useState('https://example.com/search?q=coffee & code&city=Kochi');
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text) {
      const t = payload.text.trim();
      setRawUrl(t);
      setTextInput(t);
    }
  }, [consumeTransferPayload]);

  const encodedText = useMemo(() => {
    try {
      return encodeMode === 'component' ? encodeURIComponent(textInput) : encodeURI(textInput);
    } catch {
      return '';
    }
  }, [textInput, encodeMode]);

  const decodedText = useMemo(() => {
    try {
      return decodeURIComponent(textInput);
    } catch {
      return 'Invalid percent-encoded sequence';
    }
  }, [textInput]);

  const parsedUrl = useMemo(() => {
    try {
      const u = new URL(rawUrl.trim());
      const params: { key: string; value: string }[] = [];
      u.searchParams.forEach((value, key) => params.push({ key, value }));
      return { valid: true, base: `${u.origin}${u.pathname}`, hash: u.hash, params };
    } catch {
      return { valid: false, base: '', hash: '', params: [] as { key: string; value: string }[] };
    }
  }, [rawUrl]);

  const rebuildUrl = (newParams: { key: string; value: string }[]) => {
    if (!parsedUrl.valid) return;
    try {
      const u = new URL(rawUrl.trim());
      u.search = '';
      newParams.forEach((p) => {
        if (p.key !== '') u.searchParams.append(p.key, p.value);
      });
      setRawUrl(u.toString());
    } catch {
      // ignore invalid base
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Encode / Decode */}
      <ToolPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            String Encode / Decode
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEncodeMode('component')}
              className={`px-3 py-1 rounded-xl text-xs font-mono font-semibold border ${
                encodeMode === 'component'
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              encodeURIComponent
            </button>
            <button
              type="button"
              onClick={() => setEncodeMode('full')}
              className={`px-3 py-1 rounded-xl text-xs font-mono font-semibold border ${
                encodeMode === 'full'
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              encodeURI
            </button>
          </div>
        </div>

        <textarea
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          rows={3}
          spellCheck={false}
          className="w-full p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold text-sage-700 uppercase">Encoded</span>
              <CopyButton text={encodedText} label="Copy" />
            </div>
            <div className="font-mono text-xs text-charcoal-800 break-all">{encodedText}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold text-terracotta-600 uppercase">Decoded</span>
              <CopyButton text={decodedText} label="Copy" />
            </div>
            <div className="font-mono text-xs text-charcoal-800 break-all">{decodedText}</div>
          </div>
        </div>
      </ToolPanel>

      {/* Interactive Query Parameter Table */}
      <ToolPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            Interactive URL &amp; Query Parameter Builder
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRawUrl(SAMPLE_URL)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
            >
              <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
              Sample URL
            </button>
            <CopyButton text={rawUrl} label="Copy URL" />
          </div>
        </div>

        <input
          type="text"
          value={rawUrl}
          onChange={(e) => setRawUrl(e.target.value)}
          spellCheck={false}
          placeholder="https://example.com/path?key=value"
          className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
        />

        {parsedUrl.valid ? (
          <div className="space-y-3">
            <div className="text-xs font-mono text-charcoal-600">
              Base Path: <span className="font-semibold text-charcoal-900">{parsedUrl.base}</span>
            </div>

            <div className="space-y-2">
              {parsedUrl.params.map((p, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={p.key}
                    onChange={(e) => {
                      const next = [...parsedUrl.params];
                      next[idx] = { ...next[idx], key: e.target.value };
                      rebuildUrl(next);
                    }}
                    placeholder="Key"
                    className="col-span-5 px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
                  />
                  <input
                    type="text"
                    value={p.value}
                    onChange={(e) => {
                      const next = [...parsedUrl.params];
                      next[idx] = { ...next[idx], value: e.target.value };
                      rebuildUrl(next);
                    }}
                    placeholder="Value"
                    className="col-span-6 px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = parsedUrl.params.filter((_, i) => i !== idx);
                      rebuildUrl(next);
                    }}
                    aria-label="Remove query parameter"
                    className="col-span-1 p-2 rounded-xl text-charcoal-500 hover:text-terracotta-600 hover:bg-terracotta-50 flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => rebuildUrl([...parsedUrl.params, { key: 'param', value: 'value' }])}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-sage-700 hover:bg-sage-800 text-parchment-50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Query Parameter
            </button>
          </div>
        ) : (
          <p className="text-xs font-mono text-terracotta-600">
            Enter a full URL starting with http:// or https:// to edit query parameters.
          </p>
        )}
      </ToolPanel>
    </div>
  );
}
