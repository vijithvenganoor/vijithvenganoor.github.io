'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { CopyButton, DropZone, ToolPanel } from '../ToolUI';
import { downloadTextFile, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with Inkscape (http://www.inkscape.org/) -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 120 120" width="120" height="120">
  <metadata>Editor metadata to strip</metadata>
  <circle cx="60" cy="60" r="48" fill="#FAF7F2" stroke="#C85A32" stroke-width="6" />
  <path d="M 38 64 L 54 80 L 84 42" fill="none" stroke="#3A5A40" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
</svg>`;

function optimizeSvg(raw: string): string {
  return raw
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<sodipodi:namedview[\s\S]*?<\/sodipodi:namedview>/gi, '')
    .replace(/\s(?:inkscape|sodipodi|sketch|illustrator):[a-zA-Z0-9_-]+="[^"]*"/g, '')
    .replace(/\sxmlns:(?:inkscape|sodipodi)="[^"]*"/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*(\/>|>)/g, '$1')
    .trim();
}

function svgToJsx(svg: string): string {
  const attrMap: Record<string, string> = {
    class: 'className',
    'stroke-width': 'strokeWidth',
    'stroke-linecap': 'strokeLinecap',
    'stroke-linejoin': 'strokeLinejoin',
    'stroke-dasharray': 'strokeDasharray',
    'stroke-dashoffset': 'strokeDashoffset',
    'fill-rule': 'fillRule',
    'clip-rule': 'clipRule',
    'fill-opacity': 'fillOpacity',
    'stroke-opacity': 'strokeOpacity',
    'stop-color': 'stopColor',
    'stop-opacity': 'stopOpacity',
    'font-size': 'fontSize',
    'font-family': 'fontFamily',
    'text-anchor': 'textAnchor',
    'xlink:href': 'xlinkHref',
  };

  let out = svg;
  Object.entries(attrMap).forEach(([k, v]) => {
    out = out.replace(new RegExp(`\\b${k}=`, 'g'), `${v}=`);
  });
  return out;
}

export default function SvgOptimizerTool() {
  const [rawSvg, setRawSvg] = useState(SAMPLE_SVG);
  const [outputTab, setOutputTab] = useState<'svg' | 'jsx'>('svg');
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    if (payload.type === 'text' && payload.text) setRawSvg(payload.text);
    else if (payload.type === 'file' && payload.files?.[0]) {
      payload.files[0].text().then((t) => setRawSvg(t)).catch(() => {});
    }
  }, [consumeTransferPayload]);

  const optimizedSvg = useMemo(() => (rawSvg.trim() ? optimizeSvg(rawSvg) : ''), [rawSvg]);
  const jsxOutput = useMemo(() => (optimizedSvg ? svgToJsx(optimizedSvg) : ''), [optimizedSvg]);
  const activeOutput = outputTab === 'svg' ? optimizedSvg : jsxOutput;

  const origBytes = new Blob([rawSvg]).size;
  const optBytes = new Blob([optimizedSvg]).size;
  const savedPct = origBytes > 0 ? Math.round(((origBytes - optBytes) / origBytes) * 100) : 0;

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const text = await f.text();
    setRawSvg(text);
  };

  const previewDataUri = useMemo(() => {
    if (!optimizedSvg || !optimizedSvg.includes('<svg')) return '';
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(optimizedSvg)}`;
  }, [optimizedSvg]);

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOutputTab('svg')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
              outputTab === 'svg'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Clean SVG
          </button>
          <button
            type="button"
            onClick={() => setOutputTab('jsx')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
              outputTab === 'jsx'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            React JSX
          </button>
          <span className="text-xs font-mono text-sage-700 font-semibold ml-2">
            {formatBytes(origBytes)} → {formatBytes(optBytes)} ({savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRawSvg(SAMPLE_SVG)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={activeOutput} label={`Copy ${outputTab.toUpperCase()}`} />
          <button
            type="button"
            disabled={!optimizedSvg}
            onClick={() => downloadTextFile(optimizedSvg, 'optimized.svg', 'image/svg+xml')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            .svg
          </button>
        </div>
      </ToolPanel>

      <DropZone
        accept=".svg,image/svg+xml"
        onFiles={handleFile}
        title="Drop an .svg file or paste raw SVG markup below"
        subtitle="Strips editor comments, XML headers, and metadata attributes"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <ToolPanel className="lg:col-span-5 space-y-2">
          <label className="block text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
            Raw SVG Input
          </label>
          <textarea
            value={rawSvg}
            onChange={(e) => setRawSvg(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="lg:col-span-4 space-y-2">
          <label className="block text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
            Optimized {outputTab.toUpperCase()}
          </label>
          <textarea
            readOnly
            value={activeOutput}
            rows={12}
            spellCheck={false}
            className="w-full p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
          />
        </ToolPanel>

        <ToolPanel className="lg:col-span-3 flex flex-col space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
            Live Render
          </span>
          <div className="flex-1 rounded-xl bg-parchment-100 border border-parchment-300 p-4 flex items-center justify-center min-h-[200px]">
            {previewDataUri ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewDataUri} alt="SVG preview" className="max-w-full max-h-48 object-contain" />
            ) : (
              <span className="text-xs font-mono text-charcoal-400">Invalid SVG</span>
            )}
          </div>
        </ToolPanel>
      </div>
    </div>
  );
}
