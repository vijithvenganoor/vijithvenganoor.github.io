'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Download } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

interface SocialPreset {
  id: string;
  label: string;
  w: number;
  h: number;
}

const PRESETS: SocialPreset[] = [
  { id: 'ig-post', label: 'Instagram Post (1080×1080)', w: 1080, h: 1080 },
  { id: 'ig-story', label: 'Story / Reel (1080×1920)', w: 1080, h: 1920 },
  { id: 'yt-thumb', label: 'YouTube Thumb (1280×720)', w: 1280, h: 720 },
  { id: 'x-post', label: 'X Post (1600×900)', w: 1600, h: 900 },
  { id: 'li-banner', label: 'LinkedIn Banner (1584×396)', w: 1584, h: 396 },
  { id: 'og-card', label: 'OG Card (1200×630)', w: 1200, h: 630 },
];

export default function SocialImageStudioTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [preset, setPreset] = useState<SocialPreset>(PRESETS[0]);
  const [fitMode, setFitMode] = useState<'blur-contain' | 'solid-contain' | 'cover'>('blur-contain');
  const [padding, setPadding] = useState(40);
  const [bgColor, setBgColor] = useState('#FAF7F2');
  const [headline, setHeadline] = useState('');
  const [showSafeArea, setShowSafeArea] = useState(true);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/webp'>('image/png');

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const { consumeTransferPayload } = useToolTransfer();

  const loadImageFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setImgEl(img);
    img.src = url;
  };

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      loadImageFile(payload.files[0]);
    }
  }, [consumeTransferPayload]);

  const drawComposition = (canvas: HTMLCanvasElement, includeSafeOverlay: boolean) => {
    canvas.width = preset.w;
    canvas.height = preset.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, preset.w, preset.h);

    if (imgEl) {
      if (fitMode === 'blur-contain') {
        ctx.save();
        ctx.filter = 'blur(32px) brightness(0.82)';
        const bgScale = Math.max(preset.w / imgEl.naturalWidth, preset.h / imgEl.naturalHeight);
        const bw = imgEl.naturalWidth * bgScale;
        const bh = imgEl.naturalHeight * bgScale;
        ctx.drawImage(imgEl, (preset.w - bw) / 2, (preset.h - bh) / 2, bw, bh);
        ctx.restore();
      }

      if (fitMode === 'cover') {
        const scale = Math.max(preset.w / imgEl.naturalWidth, preset.h / imgEl.naturalHeight);
        const dw = imgEl.naturalWidth * scale;
        const dh = imgEl.naturalHeight * scale;
        ctx.drawImage(imgEl, (preset.w - dw) / 2, (preset.h - dh) / 2, dw, dh);
      } else {
        const availW = Math.max(40, preset.w - padding * 2);
        const availH = Math.max(40, preset.h - padding * 2);
        const scale = Math.min(availW / imgEl.naturalWidth, availH / imgEl.naturalHeight);
        const dw = imgEl.naturalWidth * scale;
        const dh = imgEl.naturalHeight * scale;
        ctx.drawImage(imgEl, (preset.w - dw) / 2, (preset.h - dh) / 2, dw, dh);
      }
    }

    if (headline.trim()) {
      const fontSize = Math.round(preset.w * 0.045);
      ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(24, 24, 27, 0.72)';
      const boxH = fontSize * 1.9;
      ctx.fillRect(0, preset.h - boxH, preset.w, boxH);
      ctx.fillStyle = '#FAF7F2';
      ctx.textBaseline = 'middle';
      ctx.fillText(headline.trim(), preset.w / 2, preset.h - boxH / 2);
    }

    if (includeSafeOverlay) {
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 90, 50, 0.85)';
      ctx.lineWidth = Math.max(2, Math.round(preset.w * 0.003));
      ctx.setLineDash([12, 8]);
      const margin = Math.round(Math.min(preset.w, preset.h) * 0.08);
      ctx.strokeRect(margin, margin, preset.w - margin * 2, preset.h - margin * 2);
      ctx.restore();
    }
  };

  useEffect(() => {
    const c = previewCanvasRef.current;
    if (!c) return;
    drawComposition(c, showSafeArea);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgEl, preset, fitMode, padding, bgColor, headline, showSafeArea]);

  const handleExport = () => {
    const offscreen = document.createElement('canvas');
    drawComposition(offscreen, false);
    const ext = exportFormat === 'image/png' ? 'png' : 'webp';
    offscreen.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${preset.id}-${preset.w}x${preset.h}.${ext}`);
    }, exportFormat, 0.92);
  };

  return (
    <div className="space-y-4">
      <DropZone
        accept="image/*"
        onFiles={(files) => files[0] && loadImageFile(files[0])}
        title="Drop an image to frame for Instagram, YouTube, X, LinkedIn or OG"
        subtitle="Safe-area guides are preview-only and excluded from exported PNG/WebP"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ToolPanel className="lg:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-charcoal-700 block">
              Platform Preset
            </label>
            <select
              value={preset.id}
              onChange={(e) => {
                const found = PRESETS.find((p) => p.id === e.target.value);
                if (found) setPreset(found);
              }}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-charcoal-700 block">Fit Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'blur-contain', label: 'Blur Bg' },
                  { id: 'solid-contain', label: 'Solid Bg' },
                  { id: 'cover', label: 'Cover' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setFitMode(m.id)}
                  className={`py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                    fitMode === m.id
                      ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                      : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-xs font-mono font-semibold text-charcoal-700">
                Padding: {padding}px
              </span>
              <input
                type="range"
                min={0}
                max={160}
                value={padding}
                disabled={fitMode === 'cover'}
                onChange={(e) => setPadding(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-mono font-semibold text-charcoal-700">Bg Color</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-full h-9 rounded-lg border border-parchment-300 cursor-pointer"
              />
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">
              Optional Bottom Caption
            </span>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Optional headline text..."
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 text-xs"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showSafeArea}
              onChange={(e) => setShowSafeArea(e.target.checked)}
              className="accent-terracotta-600"
            />
            <span>Show Safe-Area Overlay (dashed terracotta guide)</span>
          </label>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-parchment-300">
            <button
              type="button"
              onClick={() => setExportFormat('image/png')}
              className={`py-2 rounded-xl text-xs font-mono font-bold border ${
                exportFormat === 'image/png'
                  ? 'bg-sage-700 text-parchment-50 border-sage-700'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              PNG
            </button>
            <button
              type="button"
              onClick={() => setExportFormat('image/webp')}
              className={`py-2 rounded-xl text-xs font-mono font-bold border ${
                exportFormat === 'image/webp'
                  ? 'bg-sage-700 text-parchment-50 border-sage-700'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              WebP
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export {preset.w}×{preset.h}</span>
          </button>
        </ToolPanel>

        <ToolPanel className="lg:col-span-7 flex flex-col justify-center items-center bg-parchment-100/80 min-h-[340px]">
          <canvas
            ref={previewCanvasRef}
            className="max-w-full max-h-[460px] w-auto h-auto rounded-xl border border-parchment-300 shadow-md"
          />
        </ToolPanel>
      </div>
    </div>
  );
}
