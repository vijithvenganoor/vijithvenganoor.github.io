'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { useToolTransfer } from '@/context/ToolTransferContext';

interface ShadowLayer {
  id: number;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export default function CssDesignStudioTool() {
  const [tab, setTab] = useState<'shadow' | 'gradient' | 'contrast'>('shadow');

  // Shadow state
  const [layers, setLayers] = useState<ShadowLayer[]>([
    { id: 1, x: 0, y: 12, blur: 28, spread: -6, color: '#2C3E4C', opacity: 0.14, inset: false },
    { id: 2, x: 0, y: 4, blur: 10, spread: -2, color: '#C85A32', opacity: 0.08, inset: false },
  ]);

  // Gradient state
  const [gradType, setGradType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [gradC1, setGradC1] = useState('#FAF7F2');
  const [gradC2, setGradC2] = useState('#C85A32');
  const [gradC3, setGradC3] = useState('#3A5A40');
  const [useThirdStop, setUseThirdStop] = useState(true);

  // WCAG Contrast state
  const [fgHex, setFgHex] = useState('#18181B');
  const [bgHex, setBgHex] = useState('#FAF7F2');

  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text && /^#[0-9A-Fa-f]{3,6}$/.test(payload.text.trim())) {
      setTab('contrast');
      setFgHex(payload.text.trim().toUpperCase());
    }
  }, [consumeTransferPayload]);

  const shadowCssValue = useMemo(() => {
    return layers
      .map((l) => {
        const [r, g, b] = hexToRgb(l.color);
        return `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px rgba(${r}, ${g}, ${b}, ${l.opacity})`;
      })
      .join(', ');
  }, [layers]);

  const shadowSnippet = `box-shadow: ${shadowCssValue};\n/* Tailwind: */\nshadow-[${shadowCssValue.replace(/\s+/g, '_')}]`;

  const gradientCssValue = useMemo(() => {
    const stops = useThirdStop ? `${gradC1} 0%, ${gradC2} 50%, ${gradC3} 100%` : `${gradC1} 0%, ${gradC2} 100%`;
    if (gradType === 'linear') return `linear-gradient(${gradAngle}deg, ${stops})`;
    if (gradType === 'radial') return `radial-gradient(circle at center, ${stops})`;
    return `conic-gradient(from ${gradAngle}deg at 50% 50%, ${stops})`;
  }, [gradType, gradAngle, gradC1, gradC2, gradC3, useThirdStop]);

  const gradientSnippet = `background: ${gradientCssValue};`;

  const contrastRatio = useMemo(() => {
    const l1 = relativeLuminance(hexToRgb(fgHex));
    const l2 = relativeLuminance(hexToRgb(bgHex));
    const brighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (brighter + 0.05) / (darker + 0.05);
  }, [fgHex, bgHex]);

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap gap-2">
        {(
          [
            { id: 'shadow', label: 'Box-Shadow Builder' },
            { id: 'gradient', label: 'Gradient Studio' },
            { id: 'contrast', label: 'WCAG 2.1 Contrast' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
              tab === t.id
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </ToolPanel>

      {tab === 'shadow' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ToolPanel className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-charcoal-700">
                Shadow Layers ({layers.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setLayers((prev) => [
                    ...prev,
                    { id: Date.now(), x: 0, y: 8, blur: 16, spread: 0, color: '#18181B', opacity: 0.12, inset: false },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sage-700 text-parchment-50 text-xs font-mono font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Layer
              </button>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {layers.map((l, idx) => (
                <div key={l.id} className="p-3 rounded-xl bg-parchment-100 border border-parchment-300 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold">Layer #{idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={l.inset}
                          onChange={(e) =>
                            setLayers((prev) =>
                              prev.map((x) => (x.id === l.id ? { ...x, inset: e.target.checked } : x))
                            )
                          }
                        />
                        <span>Inset</span>
                      </label>
                      {layers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setLayers((prev) => prev.filter((x) => x.id !== l.id))}
                          className="text-terracotta-600"
                          aria-label="Delete shadow layer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                    {(
                      [
                        ['X', 'x', -40, 40],
                        ['Y', 'y', -40, 40],
                        ['Blur', 'blur', 0, 80],
                        ['Spread', 'spread', -20, 40],
                      ] as const
                    ).map(([lbl, key, min, max]) => (
                      <label key={key} className="block">
                        <span>
                          {lbl}: {l[key]}px
                        </span>
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={l[key]}
                          onChange={(e) =>
                            setLayers((prev) =>
                              prev.map((x) =>
                                x.id === l.id ? { ...x, [key]: Number(e.target.value) } : x
                              )
                            )
                          }
                          className="w-full accent-terracotta-600"
                        />
                      </label>
                    ))}
                    <label className="block">
                      <span>Opacity: {l.opacity}</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={l.opacity}
                        onChange={(e) =>
                          setLayers((prev) =>
                            prev.map((x) =>
                              x.id === l.id ? { ...x, opacity: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-full accent-terracotta-600"
                      />
                    </label>
                    <label className="block">
                      <span>Color</span>
                      <input
                        type="color"
                        value={l.color}
                        onChange={(e) =>
                          setLayers((prev) =>
                            prev.map((x) => (x.id === l.id ? { ...x, color: e.target.value } : x))
                          )
                        }
                        className="w-full h-7 rounded border border-parchment-300"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel className="lg:col-span-6 space-y-4">
            <div className="h-56 rounded-2xl bg-parchment-100 border border-parchment-300 flex items-center justify-center p-6">
              <div
                className="w-48 h-28 rounded-2xl bg-parchment-50 border border-parchment-200 flex items-center justify-center font-mono text-xs font-bold text-charcoal-800"
                style={{ boxShadow: shadowCssValue }}
              >
                Shadow Preview
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-charcoal-600">CSS &amp; Tailwind</span>
              <CopyButton text={shadowSnippet} />
            </div>
            <pre className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 whitespace-pre-wrap">
              {shadowSnippet}
            </pre>
          </ToolPanel>
        </div>
      )}

      {tab === 'gradient' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ToolPanel className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(['linear', 'radial', 'conic'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGradType(t)}
                  className={`py-1.5 rounded-xl text-xs font-mono font-bold capitalize border ${
                    gradType === t
                      ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                      : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {gradType !== 'radial' && (
              <label className="block space-y-1">
                <span className="text-xs font-mono font-semibold text-charcoal-700">
                  Angle: {gradAngle}°
                </span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={gradAngle}
                  onChange={(e) => setGradAngle(Number(e.target.value))}
                  className="w-full accent-terracotta-600"
                />
              </label>
            )}

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Stop 1', val: gradC1, set: setGradC1 },
                { label: 'Stop 2', val: gradC2, set: setGradC2 },
                { label: 'Stop 3', val: gradC3, set: setGradC3 },
              ].map((s) => (
                <label key={s.label} className="space-y-1 block">
                  <span className="text-[11px] font-mono text-charcoal-600 block">{s.label}</span>
                  <input
                    type="color"
                    value={s.val}
                    onChange={(e) => s.set(e.target.value)}
                    className="w-full h-9 rounded-lg border border-parchment-300 cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-700 cursor-pointer">
              <input
                type="checkbox"
                checked={useThirdStop}
                onChange={(e) => setUseThirdStop(e.target.checked)}
                className="accent-terracotta-600"
              />
              <span>Include 3rd color stop</span>
            </label>
          </ToolPanel>

          <ToolPanel className="lg:col-span-7 space-y-4">
            <div
              className="h-56 rounded-2xl border border-parchment-300 shadow-inner"
              style={{ background: gradientCssValue }}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-charcoal-600">CSS Output</span>
              <CopyButton text={gradientSnippet} />
            </div>
            <pre className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 whitespace-pre-wrap">
              {gradientSnippet}
            </pre>
          </ToolPanel>
        </div>
      )}

      {tab === 'contrast' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ToolPanel className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-xs font-mono font-semibold text-charcoal-700 block">
                  Foreground Text
                </span>
                <input
                  type="color"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value.toUpperCase())}
                  className="w-full h-10 rounded-xl border border-parchment-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={fgHex}
                  onChange={(e) => /^#[0-9A-Fa-f]{0,6}$/.test(e.target.value) && setFgHex(e.target.value.toUpperCase())}
                  className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-mono font-semibold text-charcoal-700 block">
                  Background
                </span>
                <input
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value.toUpperCase())}
                  className="w-full h-10 rounded-xl border border-parchment-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={bgHex}
                  onChange={(e) => /^#[0-9A-Fa-f]{0,6}$/.test(e.target.value) && setBgHex(e.target.value.toUpperCase())}
                  className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
                />
              </label>
            </div>

            <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300 space-y-2">
              <div className="text-xs font-mono text-charcoal-500 uppercase">WCAG 2.1 Contrast Ratio</div>
              <div className="text-3xl font-extrabold font-mono text-charcoal-900">
                {contrastRatio.toFixed(2)} : 1
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
                {[
                  { label: 'AA Normal (≥4.5)', pass: contrastRatio >= 4.5 },
                  { label: 'AAA Normal (≥7.0)', pass: contrastRatio >= 7.0 },
                  { label: 'AA Large (≥3.0)', pass: contrastRatio >= 3.0 },
                  { label: 'AAA Large (≥4.5)', pass: contrastRatio >= 4.5 },
                ].map((c) => (
                  <div
                    key={c.label}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border ${
                      c.pass
                        ? 'bg-sage-50 border-sage-200 text-sage-800'
                        : 'bg-terracotta-50 border-terracotta-200 text-terracotta-700'
                    }`}
                  >
                    {c.pass ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </ToolPanel>

          <ToolPanel className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div
              className="flex-1 min-h-[220px] rounded-2xl border border-parchment-300 p-6 flex flex-col justify-center space-y-3"
              style={{ backgroundColor: bgHex, color: fgHex }}
            >
              <div className="text-2xl font-extrabold">Large Heading Accessibility Sample (24px)</div>
              <p className="text-sm leading-relaxed">
                Regular body text sample at 14px. High contrast guarantees crisp legibility across desktop and mobile displays in bright sunlight.
              </p>
            </div>
            <CopyButton text={`color: ${fgHex};\nbackground-color: ${bgHex};`} label="Copy Color Pair CSS" />
          </ToolPanel>
        </div>
      )}
    </div>
  );
}
