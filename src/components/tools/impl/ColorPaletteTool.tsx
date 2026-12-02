'use client';

import React, { useState, useMemo } from 'react';
import { CopyButton, DropZone, ToolPanel } from '../ToolUI';

interface Swatch {
  hex: string;
  rgb: string;
  label?: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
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
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixColor(c1: [number, number, number], c2: [number, number, number], weight: number): [number, number, number] {
  return [
    c1[0] * (1 - weight) + c2[0] * weight,
    c1[1] * (1 - weight) + c2[1] * weight,
    c1[2] * (1 - weight) + c2[2] * weight,
  ];
}

function extractImageColors(file: File): Promise<{ url: string; swatches: Swatch[] }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w = 80;
      const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas unavailable'));
      ctx.drawImage(img, 0, 0, w, h);
      const { data } = ctx.getImageData(0, 0, w, h);

      const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        // Quantize to 24-step buckets for crisp dominant clusters
        const qr = Math.round(data[i] / 24) * 24;
        const qg = Math.round(data[i + 1] / 24) * 24;
        const qb = Math.round(data[i + 2] / 24) * 24;
        const key = `${qr},${qg},${qb}`;
        const prev = buckets.get(key);
        if (prev) {
          prev.r += data[i];
          prev.g += data[i + 1];
          prev.b += data[i + 2];
          prev.count += 1;
        } else {
          buckets.set(key, { r: data[i], g: data[i + 1], b: data[i + 2], count: 1 });
        }
      }

      const sorted = Array.from(buckets.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
        .map((b, idx) => {
          const r = Math.round(b.r / b.count);
          const g = Math.round(b.g / b.count);
          const bl = Math.round(b.b / b.count);
          return {
            hex: rgbToHex(r, g, bl),
            rgb: `rgb(${r}, ${g}, ${bl})`,
            label: `Dominant #${idx + 1}`,
          };
        });

      resolve({ url, swatches: sorted });
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
}

export default function ColorPaletteTool() {
  const [baseHex, setBaseHex] = useState('#C85A32');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<Swatch[]>([]);

  const tailwindRamp = useMemo(() => {
    const base = hexToRgb(baseHex);
    const white: [number, number, number] = [255, 255, 255];
    const black: [number, number, number] = [15, 15, 20];

    const stops: { stop: string; rgb: [number, number, number] }[] = [
      { stop: '50', rgb: mixColor(base, white, 0.9) },
      { stop: '100', rgb: mixColor(base, white, 0.78) },
      { stop: '200', rgb: mixColor(base, white, 0.6) },
      { stop: '300', rgb: mixColor(base, white, 0.4) },
      { stop: '400', rgb: mixColor(base, white, 0.2) },
      { stop: '500', rgb: base },
      { stop: '600', rgb: mixColor(base, black, 0.15) },
      { stop: '700', rgb: mixColor(base, black, 0.32) },
      { stop: '800', rgb: mixColor(base, black, 0.5) },
      { stop: '900', rgb: mixColor(base, black, 0.68) },
    ];

    return stops.map((s) => {
      const r = Math.round(s.rgb[0]);
      const g = Math.round(s.rgb[1]);
      const b = Math.round(s.rgb[2]);
      return {
        stop: s.stop,
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`,
      };
    });
  }, [baseHex]);

  const tailwindConfigSnippet = useMemo(() => {
    const lines = tailwindRamp.map((s) => `  '${s.stop}': '${s.hex}',`).join('\n');
    return `customPalette: {\n${lines}\n}`;
  }, [tailwindRamp]);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f || !f.type.startsWith('image/')) return;
    const res = await extractImageColors(f);
    setImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return res.url;
    });
    setExtracted(res.swatches);
    if (res.swatches[0]) setBaseHex(res.swatches[0].hex);
  };

  return (
    <div className="space-y-6">
      {/* Image Extractor */}
      <div className="space-y-4">
        <DropZone
          accept="image/*"
          onFiles={handleFiles}
          title="Drop an image to extract its dominant color palette"
          subtitle="Quantizes pixel clusters via HTML5 Canvas locally"
        />

        {extracted.length > 0 && imageUrl && (
          <ToolPanel className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-4 flex justify-center bg-parchment-100 rounded-xl p-3 border border-parchment-300">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="Uploaded source" className="max-h-48 rounded-lg object-contain" />
            </div>
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {extracted.map((sw, i) => (
                <div
                  key={i}
                  onClick={() => setBaseHex(sw.hex)}
                  className="cursor-pointer rounded-2xl border border-parchment-300 bg-parchment-100 overflow-hidden hover:border-terracotta-500 transition-colors"
                >
                  <div className="h-16 w-full" style={{ backgroundColor: sw.hex }} />
                  <div className="p-2.5 space-y-1">
                    <div className="font-mono text-xs font-bold text-charcoal-900">{sw.hex}</div>
                    <div className="font-mono text-[10px] text-charcoal-500">{sw.rgb}</div>
                    <CopyButton text={sw.hex} label="Copy" className="w-full justify-center py-1 text-[10px]" />
                  </div>
                </div>
              ))}
            </div>
          </ToolPanel>
        )}
      </div>

      {/* Tint / Shade Generator */}
      <ToolPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={baseHex}
              onChange={(e) => setBaseHex(e.target.value.toUpperCase())}
              className="w-10 h-10 rounded-xl border border-parchment-300 cursor-pointer"
            />
            <div>
              <div className="text-sm font-bold text-charcoal-900">
                Tailwind Tint &amp; Shade Generator
              </div>
              <div className="text-xs font-mono text-charcoal-500">
                Base Color: {baseHex} (click any extracted swatch above to seed)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={baseHex}
              onChange={(e) => {
                const v = e.target.value;
                if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) setBaseHex(v.toUpperCase());
              }}
              className="w-28 px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900"
            />
            <CopyButton text={tailwindConfigSnippet} label="Copy Tailwind Scale" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
          {tailwindRamp.map((s) => (
            <div
              key={s.stop}
              className="rounded-xl border border-parchment-300 bg-parchment-100 overflow-hidden"
            >
              <div className="h-14 w-full" style={{ backgroundColor: s.hex }} />
              <div className="p-2 space-y-1">
                <div className="font-mono text-[10px] font-bold text-charcoal-500">{s.stop}</div>
                <div className="font-mono text-[11px] font-bold text-charcoal-900">{s.hex}</div>
                <CopyButton text={s.hex} label="Copy" className="w-full justify-center py-1 text-[10px]" />
              </div>
            </div>
          ))}
        </div>
      </ToolPanel>
    </div>
  );
}
