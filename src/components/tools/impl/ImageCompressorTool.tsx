'use client';

import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

export default function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [origInfo, setOrigInfo] = useState<{ url: string; width: number; height: number } | null>(null);
  const [resizeMode, setResizeMode] = useState<'percent' | 'maxWidth'>('percent');
  const [scalePct, setScalePct] = useState(80);
  const [maxWidth, setMaxWidth] = useState(1280);
  const [quality, setQuality] = useState(78);
  const [outputFormat, setOutputFormat] = useState<'image/webp' | 'image/jpeg'>('image/webp');
  const [compressed, setCompressed] = useState<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
  } | null>(null);

  const { consumeTransferPayload } = useToolTransfer();

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f || !f.type.startsWith('image/')) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setFile(f);
      setOrigInfo({ url, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;
  };

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      handleFile([payload.files[0]]);
    }
  }, [consumeTransferPayload]);

  useToolChain(
    file && compressed
      ? [
          {
            label: 'Convert Format →',
            targetSlug: 'image-converter',
            getPayload: () => {
              const ext = outputFormat === 'image/webp' ? 'webp' : 'jpg';
              const base = file.name.replace(/\.[^.]+$/, '');
              return {
                type: 'file',
                files: [new File([compressed.blob], `${base}-compressed.${ext}`, { type: outputFormat })],
                detectedKind: 'Image',
              };
            },
          },
          {
            label: 'Merge to PDF →',
            targetSlug: 'images-to-pdf',
            getPayload: () => {
              const ext = outputFormat === 'image/webp' ? 'webp' : 'jpg';
              const base = file.name.replace(/\.[^.]+$/, '');
              return {
                type: 'file',
                files: [new File([compressed.blob], `${base}-compressed.${ext}`, { type: outputFormat })],
                detectedKind: 'Image',
              };
            },
          },
        ]
      : [],
    [file, compressed, outputFormat]
  );

  useEffect(() => {
    if (!file || !origInfo) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      let targetW = img.naturalWidth;
      let targetH = img.naturalHeight;

      if (resizeMode === 'percent') {
        const factor = scalePct / 100;
        targetW = Math.max(1, Math.round(img.naturalWidth * factor));
        targetH = Math.max(1, Math.round(img.naturalHeight * factor));
      } else if (maxWidth > 0 && img.naturalWidth > maxWidth) {
        const ratio = maxWidth / img.naturalWidth;
        targetW = maxWidth;
        targetH = Math.max(1, Math.round(img.naturalHeight * ratio));
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (outputFormat === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);

      canvas.toBlob(
        (blob) => {
          if (!blob || cancelled) return;
          setCompressed((prev) => {
            if (prev) URL.revokeObjectURL(prev.url);
            return {
              blob,
              url: URL.createObjectURL(blob),
              width: targetW,
              height: targetH,
            };
          });
        },
        outputFormat,
        quality / 100
      );
    };
    img.src = origInfo.url;
    return () => {
      cancelled = true;
    };
  }, [file, origInfo, resizeMode, scalePct, maxWidth, quality, outputFormat]);

  const savedPct =
    file && compressed
      ? Math.round(((file.size - compressed.blob.size) / Math.max(1, file.size)) * 100)
      : 0;

  return (
    <div className="space-y-4">
      <DropZone
        accept="image/*"
        onFiles={handleFile}
        title="Drop an image to compress & resize locally"
        subtitle="Adjust percentage scale or max width, quality, and output codec"
      />

      {file && origInfo && (
        <>
          <ToolPanel className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Resize Mode
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setResizeMode('percent')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                    resizeMode === 'percent'
                      ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                      : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                  }`}
                >
                  Scale %
                </button>
                <button
                  type="button"
                  onClick={() => setResizeMode('maxWidth')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                    resizeMode === 'maxWidth'
                      ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                      : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                  }`}
                >
                  Max Width
                </button>
              </div>
            </div>

            {resizeMode === 'percent' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-charcoal-700 block">
                  Scale: {scalePct}%
                </label>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={scalePct}
                  onChange={(e) => setScalePct(Number(e.target.value))}
                  className="w-full accent-terracotta-600"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-charcoal-700 block">
                  Max Width (px)
                </label>
                <input
                  type="number"
                  min={64}
                  max={8000}
                  value={maxWidth}
                  onChange={(e) => setMaxWidth(Number(e.target.value) || 1280)}
                  className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Quality: {quality}%
              </label>
              <input
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Codec
              </label>
              <div className="flex gap-2">
                {(['image/webp', 'image/jpeg'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setOutputFormat(fmt)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-bold uppercase border ${
                      outputFormat === fmt
                        ? 'bg-sage-700 text-parchment-50 border-sage-700'
                        : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                    }`}
                  >
                    {fmt === 'image/webp' ? 'WebP' : 'JPG'}
                  </button>
                ))}
              </div>
            </div>
          </ToolPanel>

          {compressed && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ToolPanel className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-charcoal-700 uppercase">Original</span>
                  <span className="text-charcoal-600">
                    {origInfo.width}×{origInfo.height}px • {formatBytes(file.size)}
                  </span>
                </div>
                <div className="rounded-xl bg-parchment-100 border border-parchment-300 p-3 flex items-center justify-center min-h-[240px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={origInfo.url}
                    alt="Original preview"
                    className="max-h-72 object-contain rounded-lg"
                  />
                </div>
              </ToolPanel>

              <ToolPanel className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-bold text-sage-700 uppercase">Compressed Preview</span>
                  <div className="flex items-center gap-2">
                    <span className="text-charcoal-800 font-semibold">
                      {compressed.width}×{compressed.height}px • {formatBytes(compressed.blob.size)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        savedPct >= 0
                          ? 'bg-sage-100 text-sage-800'
                          : 'bg-terracotta-100 text-terracotta-700'
                      }`}
                    >
                      {savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-parchment-100 border border-parchment-300 p-3 flex items-center justify-center min-h-[240px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={compressed.url}
                    alt="Compressed preview"
                    className="max-h-72 object-contain rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const ext = outputFormat === 'image/webp' ? 'webp' : 'jpg';
                    const base = file.name.replace(/\.[^.]+$/, '');
                    downloadBlob(compressed.blob, `${base}-compressed.${ext}`);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Compressed Image
                </button>
              </ToolPanel>
            </div>
          )}
        </>
      )}
    </div>
  );
}
