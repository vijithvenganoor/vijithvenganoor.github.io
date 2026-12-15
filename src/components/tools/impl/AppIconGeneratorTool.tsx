'use client';

import React, { useState } from 'react';
import JSZip from 'jszip';
import { Archive, CheckCircle2 } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob } from '@/lib/toolUtils';

interface IconSpec {
  path: string;
  size: number;
  platform: 'Android' | 'iOS' | 'Web';
}

const ICON_SPECS: IconSpec[] = [
  // Web & PWA Favicons
  { path: 'web/favicon-16x16.png', size: 16, platform: 'Web' },
  { path: 'web/favicon-32x32.png', size: 32, platform: 'Web' },
  { path: 'web/apple-touch-icon-180x180.png', size: 180, platform: 'Web' },
  { path: 'web/android-chrome-192x192.png', size: 192, platform: 'Web' },
  { path: 'web/android-chrome-512x512.png', size: 512, platform: 'Web' },
  // Android Mipmaps
  { path: 'android/mipmap-mdpi/ic_launcher.png', size: 48, platform: 'Android' },
  { path: 'android/mipmap-hdpi/ic_launcher.png', size: 72, platform: 'Android' },
  { path: 'android/mipmap-xhdpi/ic_launcher.png', size: 96, platform: 'Android' },
  { path: 'android/mipmap-xxhdpi/ic_launcher.png', size: 144, platform: 'Android' },
  { path: 'android/mipmap-xxxhdpi/ic_launcher.png', size: 192, platform: 'Android' },
  { path: 'android/playstore-512x512.png', size: 512, platform: 'Android' },
  // iOS AppIcon
  { path: 'ios/AppIcon-20@2x.png', size: 40, platform: 'iOS' },
  { path: 'ios/AppIcon-20@3x.png', size: 60, platform: 'iOS' },
  { path: 'ios/AppIcon-29@2x.png', size: 58, platform: 'iOS' },
  { path: 'ios/AppIcon-29@3x.png', size: 87, platform: 'iOS' },
  { path: 'ios/AppIcon-40@2x.png', size: 80, platform: 'iOS' },
  { path: 'ios/AppIcon-40@3x.png', size: 120, platform: 'iOS' },
  { path: 'ios/AppIcon-60@2x.png', size: 120, platform: 'iOS' },
  { path: 'ios/AppIcon-60@3x.png', size: 180, platform: 'iOS' },
  { path: 'ios/AppIcon-76@2x.png', size: 152, platform: 'iOS' },
  { path: 'ios/AppIcon-83.5@2x.png', size: 167, platform: 'iOS' },
  { path: 'ios/AppIcon-1024.png', size: 1024, platform: 'iOS' },
];

function renderResizedPng(img: HTMLImageElement, size: number, roundedRadiusPct: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject(new Error('Canvas unavailable'));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (roundedRadiusPct > 0) {
      const r = (size * roundedRadiusPct) / 100;
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.arcTo(size, 0, size, size, r);
      ctx.arcTo(size, size, 0, size, r);
      ctx.arcTo(0, size, 0, 0, r);
      ctx.arcTo(0, 0, size, 0, r);
      ctx.closePath();
      ctx.clip();
    }

    ctx.drawImage(img, 0, 0, size, size);
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('PNG export failed'));
      else resolve(blob);
    }, 'image/png');
  });
}

export default function AppIconGeneratorTool() {
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceSize, setSourceSize] = useState<{ w: number; h: number } | null>(null);
  const [cornerRadius, setCornerRadius] = useState(0);
  const [generating, setGenerating] = useState(false);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f || !f.type.startsWith('image/')) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setSourceUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setSourceSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = url;
  };

  const handleGenerateZip = async () => {
    if (!sourceUrl) return;
    setGenerating(true);
    try {
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej();
        img.src = sourceUrl;
      });
      const zip = new JSZip();
      for (const spec of ICON_SPECS) {
        const blob = await renderResizedPng(img, spec.size, cornerRadius);
        zip.file(spec.path, blob);
      }
      const archive = await zip.generateAsync({ type: 'blob' });
      downloadBlob(archive, 'app-icons-bundle.zip');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <DropZone
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onFiles={handleFile}
        title="Upload your 1024×1024 master app icon or logo"
        subtitle="Generates Android (mdpi–xxxhdpi), iOS AppIcon, and Web Favicon PNGs in one ZIP"
      />

      {sourceUrl && sourceSize && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <ToolPanel className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold uppercase text-charcoal-700">Master Preview</span>
              <span className="text-sage-700 font-semibold">
                {sourceSize.w}×{sourceSize.h}px
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-parchment-100 border border-parchment-300 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sourceUrl}
                alt="Master App Icon"
                style={{ borderRadius: `${cornerRadius}%` }}
                className="w-40 h-40 object-cover shadow-md border border-parchment-300"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Rounded Corner Mask: {cornerRadius}%
              </label>
              <input
                type="range"
                min={0}
                max={25}
                value={cornerRadius}
                onChange={(e) => setCornerRadius(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </div>

            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateZip}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors shadow-sm disabled:opacity-50"
            >
              <Archive className="w-4 h-4" />
              <span>{generating ? 'Packaging ZIP...' : `Generate & Download ZIP (${ICON_SPECS.length} Icons)`}</span>
            </button>
          </ToolPanel>

          <ToolPanel className="lg:col-span-7 space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
              Included Asset Manifest ({ICON_SPECS.length} PNG files)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
              {ICON_SPECS.map((spec) => (
                <div
                  key={spec.path}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sage-700 shrink-0" />
                    <span className="truncate text-charcoal-800">{spec.path}</span>
                  </div>
                  <span className="text-[11px] font-bold text-terracotta-600 shrink-0 ml-2">
                    {spec.size}px
                  </span>
                </div>
              ))}
            </div>
          </ToolPanel>
        </div>
      )}
    </div>
  );
}
