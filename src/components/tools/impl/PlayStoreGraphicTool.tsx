'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Download, Upload, X } from 'lucide-react';
import { ToolPanel } from '../ToolUI';
import { downloadBlob } from '@/lib/toolUtils';

type CanvasMode = 'feature' | 'screenshot';

const GRADIENT_PRESETS = [
  { name: 'Watercolor Studio', c1: '#18181B', c2: '#3A5A40', text: '#FAF7F2' },
  { name: 'Terracotta Dawn', c1: '#C85A32', c2: '#2C3E4C', text: '#FAF7F2' },
  { name: 'Warm Parchment', c1: '#FAF7F2', c2: '#E8DFD1', text: '#18181B' },
  { name: 'Emerald Fintech', c1: '#0F2922', c2: '#3A5A40', text: '#FAF7F2' },
];

export default function PlayStoreGraphicTool() {
  const [mode, setMode] = useState<CanvasMode>('feature');
  const [headline, setHeadline] = useState('ByteBuddy Focus Companion');
  const [subheadline, setSubheadline] = useState('Mindful screen-time pet built with Kotlin & React Native');
  const [badge, setBadge] = useState('ZERO ADS • ON-DEVICE');
  const [gradStart, setGradStart] = useState('#18181B');
  const [gradEnd, setGradEnd] = useState('#3A5A40');
  const [textColor, setTextColor] = useState('#FAF7F2');
  const [accentColor, setAccentColor] = useState('#C85A32');
  const [angleDeg, setAngleDeg] = useState(135);
  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const width = mode === 'feature' ? 1024 : 1080;
  const height = mode === 'feature' ? 500 : 1920;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Gradient background
    const rad = (angleDeg * Math.PI) / 180;
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.hypot(width, height) / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(rad) * r,
      cy - Math.sin(rad) * r,
      cx + Math.cos(rad) * r,
      cy + Math.sin(rad) * r
    );
    grad.addColorStop(0, gradStart);
    grad.addColorStop(1, gradEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle decorative soft radial glow
    const glow = ctx.createRadialGradient(width * 0.8, height * 0.2, 20, width * 0.8, height * 0.2, width * 0.55);
    glow.addColorStop(0, `${accentColor}44`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const drawWrappedText = (
      text: string,
      x: number,
      y: number,
      maxW: number,
      lineH: number,
      align: CanvasTextAlign
    ) => {
      ctx.textAlign = align;
      const words = text.split(/\s+/);
      let line = '';
      let currY = y;
      for (let i = 0; i < words.length; i++) {
        const test = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, x, currY);
          line = words[i];
          currY += lineH;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, x, currY);
      return currY;
    };

    if (mode === 'feature') {
      // Left copy + Right phone/icon card
      const leftX = 68;
      if (badge.trim()) {
        ctx.font = '700 18px monospace';
        const bw = ctx.measureText(badge).width + 32;
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.roundRect(leftX, 88, bw, 36, 18);
        ctx.fill();
        ctx.fillStyle = '#FAF7F2';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, leftX + 16, 106);
      }

      ctx.textBaseline = 'top';
      ctx.fillStyle = textColor;
      ctx.font = '800 54px Inter, system-ui, sans-serif';
      const endY = drawWrappedText(headline, leftX, 152, 540, 64, 'left');

      ctx.globalAlpha = 0.86;
      ctx.font = '400 24px Inter, system-ui, sans-serif';
      drawWrappedText(subheadline, leftX, endY + 76, 520, 34, 'left');
      ctx.globalAlpha = 1;

      // Device / Feature Card on right
      const frameX = 665;
      const frameY = 58;
      const frameW = 290;
      const frameH = 384;
      ctx.fillStyle = '#111114';
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 34);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.stroke();

      const screenX = frameX + 14;
      const screenY = frameY + 14;
      const screenW = frameW - 28;
      const screenH = frameH - 28;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(screenX, screenY, screenW, screenH, 24);
      ctx.clip();
      if (uploadedImg) {
        const scale = Math.max(screenW / uploadedImg.width, screenH / uploadedImg.height);
        const dw = uploadedImg.width * scale;
        const dh = uploadedImg.height * scale;
        ctx.drawImage(uploadedImg, screenX + (screenW - dw) / 2, screenY + (screenH - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#FAF7F2';
        ctx.fillRect(screenX, screenY, screenW, screenH);
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(screenX + screenW / 2, screenY + screenH / 2 - 20, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181B';
        ctx.font = '700 18px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Upload App UI', screenX + screenW / 2, screenY + screenH / 2 + 52);
      }
      ctx.restore();
    } else {
      // 1080x1920 Portrait Framed App Screenshot
      if (badge.trim()) {
        ctx.font = '700 28px monospace';
        const bw = ctx.measureText(badge).width + 52;
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.roundRect((width - bw) / 2, 110, bw, 56, 28);
        ctx.fill();
        ctx.fillStyle = '#FAF7F2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, width / 2, 138);
      }

      ctx.textBaseline = 'top';
      ctx.fillStyle = textColor;
      ctx.font = '800 78px Inter, system-ui, sans-serif';
      const endY = drawWrappedText(headline, width / 2, 210, 900, 92, 'center');

      ctx.globalAlpha = 0.86;
      ctx.font = '400 38px Inter, system-ui, sans-serif';
      drawWrappedText(subheadline, width / 2, endY + 108, 880, 52, 'center');
      ctx.globalAlpha = 1;

      // Phone mockup frame
      const frameW = 760;
      const frameH = 1320;
      const frameX = (width - frameW) / 2;
      const frameY = 540;
      ctx.fillStyle = '#111114';
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 68);
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.stroke();

      const screenX = frameX + 26;
      const screenY = frameY + 26;
      const screenW = frameW - 52;
      const screenH = frameH - 52;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(screenX, screenY, screenW, screenH, 48);
      ctx.clip();
      if (uploadedImg) {
        const scale = Math.max(screenW / uploadedImg.width, screenH / uploadedImg.height);
        const dw = uploadedImg.width * scale;
        const dh = uploadedImg.height * scale;
        ctx.drawImage(uploadedImg, screenX + (screenW - dw) / 2, screenY + (screenH - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#FAF7F2';
        ctx.fillRect(screenX, screenY, screenW, screenH);
        ctx.fillStyle = '#18181B';
        ctx.font = '700 34px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Drop App Screenshot', width / 2, screenY + screenH / 2);
      }
      ctx.restore();
    }
  }, [mode, width, height, headline, subheadline, badge, gradStart, gradEnd, textColor, accentColor, angleDeg, uploadedImg]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setUploadedImg(img);
    img.src = url;
    e.target.value = '';
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, mode === 'feature' ? 'play-store-feature-1024x500.png' : 'play-store-screenshot-1080x1920.png');
      }
    }, 'image/png');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <ToolPanel className="lg:col-span-5 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('feature')}
            className={`py-2 px-3 rounded-xl text-xs font-mono font-bold border ${
              mode === 'feature'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Feature (1024×500)
          </button>
          <button
            type="button"
            onClick={() => setMode('screenshot')}
            className={`py-2 px-3 rounded-xl text-xs font-mono font-bold border ${
              mode === 'screenshot'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Phone Frame (1080×1920)
          </button>
        </div>

        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Eyebrow Badge</span>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Headline</span>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 text-sm font-semibold"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Subheadline</span>
            <textarea
              rows={2}
              value={subheadline}
              onChange={(e) => setSubheadline(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 text-xs"
            />
          </label>
        </div>

        {/* Gradient Presets */}
        <div className="space-y-2 pt-2 border-t border-parchment-300">
          <span className="text-xs font-mono font-bold text-charcoal-700 block">Theme Presets</span>
          <div className="grid grid-cols-2 gap-2">
            {GRADIENT_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setGradStart(p.c1);
                  setGradEnd(p.c2);
                  setTextColor(p.text);
                }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 hover:border-terracotta-500 text-[11px] font-mono text-left"
              >
                <span
                  className="w-4 h-4 rounded-full shrink-0 border border-charcoal-300"
                  style={{ background: `linear-gradient(135deg, ${p.c1}, ${p.c2})` }}
                />
                <span className="truncate">{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Color Pickers */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Start', val: gradStart, set: setGradStart },
            { label: 'End', val: gradEnd, set: setGradEnd },
            { label: 'Text', val: textColor, set: setTextColor },
            { label: 'Accent', val: accentColor, set: setAccentColor },
          ].map((c) => (
            <label key={c.label} className="space-y-1 block text-center">
              <span className="text-[10px] font-mono text-charcoal-600 block">{c.label}</span>
              <input
                type="color"
                value={c.val}
                onChange={(e) => c.set(e.target.value)}
                className="w-full h-8 rounded-lg border border-parchment-300 cursor-pointer"
              />
            </label>
          ))}
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-mono font-semibold text-charcoal-700">
            Gradient Angle: {angleDeg}°
          </span>
          <input
            type="range"
            min={0}
            max={360}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            className="w-full accent-terracotta-600"
          />
        </label>

        {/* Screenshot Upload */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-parchment-300">
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-parchment-200 hover:bg-parchment-300 text-xs font-mono font-semibold text-charcoal-900"
          >
            <Upload className="w-3.5 h-3.5 text-terracotta-600" />
            {uploadedImg ? 'Replace Screen Art' : 'Upload App Screen'}
          </button>
          {uploadedImg && (
            <button
              type="button"
              onClick={() => setUploadedImg(null)}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-mono text-terracotta-600"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </ToolPanel>

      {/* Canvas Preview */}
      <ToolPanel className="lg:col-span-7 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-bold uppercase tracking-wider text-charcoal-700">
            Canvas Preview ({width}×{height}px)
          </span>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export PNG
          </button>
        </div>

        <div className="rounded-2xl bg-parchment-100 border border-parchment-300 p-4 flex items-center justify-center min-h-[340px]">
          <canvas
            ref={canvasRef}
            className={`rounded-xl shadow-md border border-parchment-300 ${
              mode === 'feature' ? 'w-full h-auto max-w-[680px]' : 'h-[480px] w-auto'
            }`}
          />
        </div>
      </ToolPanel>
    </div>
  );
}
