'use client';

import React, { useState, useMemo } from 'react';
import { CopyButton, ToolPanel } from '../ToolUI';

const DENSITIES = [
  { name: 'ldpi', dpi: 120, scale: 0.75 },
  { name: 'mdpi (baseline)', dpi: 160, scale: 1 },
  { name: 'hdpi', dpi: 240, scale: 1.5 },
  { name: 'xhdpi', dpi: 320, scale: 2 },
  { name: 'xxhdpi', dpi: 480, scale: 3 },
  { name: 'xxxhdpi', dpi: 640, scale: 4 },
] as const;

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export default function AndroidDpConverterTool() {
  const [value, setValue] = useState(48);
  const [sourceUnit, setSourceUnit] = useState<'dp' | 'px' | 'sp'>('dp');
  const [sourceScale, setSourceScale] = useState(2); // xhdpi default
  const [fontScale, setFontScale] = useState(1.0);

  const [screenW, setScreenW] = useState(1080);
  const [screenH, setScreenH] = useState(2400);
  const [diagInch, setDiagInch] = useState(6.5);

  const baseDp = useMemo(() => {
    if (sourceUnit === 'dp') return value;
    if (sourceUnit === 'sp') return value * fontScale;
    return value / sourceScale;
  }, [value, sourceUnit, sourceScale, fontScale]);

  const rows = useMemo(() => {
    return DENSITIES.map((d) => {
      const px = baseDp * d.scale;
      const dp = baseDp;
      const sp = baseDp / fontScale;
      return {
        ...d,
        px: Number(px.toFixed(2)),
        dp: Number(dp.toFixed(2)),
        sp: Number(sp.toFixed(2)),
      };
    });
  }, [baseDp, fontScale]);

  const aspectInfo = useMemo(() => {
    const w = Math.max(1, screenW);
    const h = Math.max(1, screenH);
    const divisor = gcd(w, h);
    const ratioW = w / divisor;
    const ratioH = h / divisor;
    const ppi = diagInch > 0 ? Math.round(Math.hypot(w, h) / diagInch) : 0;
    const bucket =
      ppi >= 560
        ? 'xxxhdpi'
        : ppi >= 400
        ? 'xxhdpi'
        : ppi >= 280
        ? 'xhdpi'
        : ppi >= 200
        ? 'hdpi'
        : 'mdpi';
    return { ratioW, ratioH, decimal: (w / h).toFixed(3), ppi, bucket };
  }, [screenW, screenH, diagInch]);

  const xmlSnippet = `<dimen name="spacing_value">${Number(baseDp.toFixed(1))}dp</dimen>`;

  return (
    <div className="space-y-6">
      {/* DP / PX / SP Converter */}
      <ToolPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            DP / PX / SP Density Matrix
          </h2>
          <CopyButton text={xmlSnippet} label="Copy dimens.xml" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Value</span>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Input Unit</span>
            <select
              value={sourceUnit}
              onChange={(e) => setSourceUnit(e.target.value as 'dp' | 'px' | 'sp')}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
            >
              <option value="dp">dp (Density-independent)</option>
              <option value="px">px (Physical pixels)</option>
              <option value="sp">sp (Scale-independent)</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">
              Source Density (for px)
            </span>
            <select
              value={sourceScale}
              disabled={sourceUnit !== 'px'}
              onChange={(e) => setSourceScale(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm disabled:opacity-40"
            >
              {DENSITIES.map((d) => (
                <option key={d.name} value={d.scale}>
                  {d.name} ({d.scale}x)
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">
              System Font Scale (sp)
            </span>
            <select
              value={fontScale}
              onChange={(e) => setFontScale(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
            >
              <option value={0.85}>0.85x (Small)</option>
              <option value={1}>1.0x (Default)</option>
              <option value={1.15}>1.15x (Large)</option>
              <option value={1.3}>1.3x (Largest)</option>
            </select>
          </label>
        </div>

        <div className="rounded-2xl border border-parchment-300 overflow-hidden bg-parchment-100/70">
          <table className="w-full text-xs font-mono">
            <thead className="bg-parchment-200/80 text-charcoal-700">
              <tr>
                <th className="py-2.5 px-4 text-left">Bucket</th>
                <th className="py-2.5 px-4 text-left">Scale</th>
                <th className="py-2.5 px-4 text-right">Pixels (px)</th>
                <th className="py-2.5 px-4 text-right">dp</th>
                <th className="py-2.5 px-4 text-right">sp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-200">
              {rows.map((r) => (
                <tr key={r.name}>
                  <td className="py-2 px-4 font-bold text-charcoal-900">
                    {r.name} <span className="text-charcoal-400 font-normal">({r.dpi}dpi)</span>
                  </td>
                  <td className="py-2 px-4 text-charcoal-600">{r.scale}x</td>
                  <td className="py-2 px-4 text-right font-bold text-terracotta-600">{r.px}px</td>
                  <td className="py-2 px-4 text-right text-sage-700 font-semibold">{r.dp}dp</td>
                  <td className="py-2 px-4 text-right text-charcoal-800">{r.sp}sp</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>

      {/* Screen Aspect Ratio & PPI Calculator */}
      <ToolPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            Screen Aspect-Ratio &amp; PPI Calculator
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '1080×2400', w: 1080, h: 2400 },
              { label: '1440×3120', w: 1440, h: 3120 },
              { label: '1920×1080', w: 1920, h: 1080 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setScreenW(p.w);
                  setScreenH(p.h);
                }}
                className="px-2.5 py-1 rounded-lg bg-parchment-200 hover:bg-parchment-300 text-[11px] font-mono text-charcoal-800"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Width (px)</span>
            <input
              type="number"
              min={1}
              value={screenW}
              onChange={(e) => setScreenW(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Height (px)</span>
            <input
              type="number"
              min={1}
              value={screenH}
              onChange={(e) => setScreenH(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Diagonal (inches)</span>
            <input
              type="number"
              min={1}
              step="0.1"
              value={diagInch}
              onChange={(e) => setDiagInch(Math.max(0.5, Number(e.target.value) || 6.5))}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300">
            <div className="text-[11px] font-mono text-charcoal-500 uppercase">Simplified Ratio</div>
            <div className="text-lg font-extrabold font-mono text-terracotta-600">
              {aspectInfo.ratioW}:{aspectInfo.ratioH}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300">
            <div className="text-[11px] font-mono text-charcoal-500 uppercase">Decimal Ratio</div>
            <div className="text-lg font-extrabold font-mono text-charcoal-900">
              {aspectInfo.decimal} ({screenW >= screenH ? 'Landscape' : 'Portrait'})
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
            <div className="text-[11px] font-mono text-sage-700 uppercase">Pixel Density</div>
            <div className="text-lg font-extrabold font-mono text-sage-800">
              {aspectInfo.ppi} PPI ({aspectInfo.bucket})
            </div>
          </div>
        </div>
      </ToolPanel>
    </div>
  );
}
