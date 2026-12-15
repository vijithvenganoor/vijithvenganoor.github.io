'use client';

import React, { useState, useEffect, useCallback } from 'react';
import JSZip from 'jszip';
import { Download, Trash2, Archive } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

type TargetFormat = 'image/webp' | 'image/png' | 'image/jpeg';

interface ConvertedItem {
  id: string;
  originalName: string;
  originalSize: number;
  originalUrl: string;
  convertedBlob: Blob;
  convertedUrl: string;
  convertedSize: number;
  width: number;
  height: number;
}

const EXT_MAP: Record<TargetFormat, string> = {
  'image/webp': 'webp',
  'image/png': 'png',
  'image/jpeg': 'jpg',
};

function convertFileWithCanvas(
  file: File,
  format: TargetFormat,
  quality: number
): Promise<ConvertedItem> {
  return new Promise((resolve, reject) => {
    const imgUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Failed to encode image'));
            return;
          }
          resolve({
            id: `${file.name}-${Date.now()}-${Math.random()}`,
            originalName: file.name,
            originalSize: file.size,
            originalUrl: imgUrl,
            convertedBlob: blob,
            convertedUrl: URL.createObjectURL(blob),
            convertedSize: blob.size,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        },
        format,
        format === 'image/png' ? undefined : quality / 100
      );
    };
    img.onerror = () => reject(new Error(`Unable to load ${file.name}`));
    img.src = imgUrl;
  });
}

export default function ImageConverterTool() {
  const [sourceFiles, setSourceFiles] = useState<File[]>([]);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/webp');
  const [quality, setQuality] = useState(85);
  const [results, setResults] = useState<ConvertedItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.length) {
      const valid = payload.files.filter((f) => f.type.startsWith('image/'));
      if (valid.length > 0) setSourceFiles(valid);
    }
  }, [consumeTransferPayload]);

  useToolChain(
    results.length > 0
      ? [
          {
            label: 'Compress Converted Image →',
            targetSlug: 'image-compressor',
            getPayload: () => {
              const first = results[0];
              if (!first) return null;
              const ext = EXT_MAP[targetFormat];
              const name = `${first.originalName.replace(/\.[^.]+$/, '')}.${ext}`;
              return {
                type: 'file',
                files: [new File([first.convertedBlob], name, { type: targetFormat })],
                detectedKind: 'Image',
              };
            },
          },
          {
            label: 'Frame in Social Studio →',
            targetSlug: 'social-image-studio',
            getPayload: () => {
              const first = results[0];
              if (!first) return null;
              const ext = EXT_MAP[targetFormat];
              const name = `${first.originalName.replace(/\.[^.]+$/, '')}.${ext}`;
              return {
                type: 'file',
                files: [new File([first.convertedBlob], name, { type: targetFormat })],
                detectedKind: 'Image',
              };
            },
          },
        ]
      : [],
    [results, targetFormat]
  );

  const processBatch = useCallback(
    async (files: File[], fmt: TargetFormat, q: number) => {
      if (files.length === 0) {
        setResults([]);
        return;
      }
      setProcessing(true);
      try {
        const items = await Promise.all(files.map((f) => convertFileWithCanvas(f, fmt, q)));
        setResults((prev) => {
          prev.forEach((p) => {
            URL.revokeObjectURL(p.originalUrl);
            URL.revokeObjectURL(p.convertedUrl);
          });
          return items;
        });
      } finally {
        setProcessing(false);
      }
    },
    []
  );

  useEffect(() => {
    processBatch(sourceFiles, targetFormat, quality);
  }, [sourceFiles, targetFormat, quality, processBatch]);

  const handleDrop = (files: File[]) => {
    const valid = files.filter((f) => f.type.startsWith('image/'));
    if (valid.length > 0) {
      setSourceFiles((prev) => [...prev, ...valid]);
    }
  };

  const downloadZip = async () => {
    if (results.length === 0) return;
    const zip = new JSZip();
    const ext = EXT_MAP[targetFormat];
    results.forEach((item) => {
      const base = item.originalName.replace(/\.[^.]+$/, '');
      zip.file(`${base}.${ext}`, item.convertedBlob);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    downloadBlob(content, `converted-${ext}-batch.zip`);
  };

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-mono font-bold text-charcoal-700">Convert to:</span>
          {(['image/webp', 'image/png', 'image/jpeg'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setTargetFormat(fmt)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase border transition-colors ${
                targetFormat === fmt
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              {EXT_MAP[fmt]}
            </button>
          ))}

          {targetFormat !== 'image/png' && (
            <label className="flex items-center gap-2 text-xs font-mono text-charcoal-700 ml-2">
              <span>Quality: {quality}%</span>
              <input
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="accent-terracotta-600"
              />
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          {results.length > 0 && (
            <>
              <button
                type="button"
                onClick={downloadZip}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 hover:bg-sage-800 text-parchment-50 transition-colors"
              >
                <Archive className="w-3.5 h-3.5" />
                Download All (.zip)
              </button>
              <button
                type="button"
                onClick={() => setSourceFiles([])}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border border-parchment-300 text-charcoal-600 hover:text-terracotta-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </>
          )}
        </div>
      </ToolPanel>

      <DropZone
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/svg+xml"
        onFiles={handleDrop}
        title="Drop PNG, JPG, or WebP images here for batch conversion"
        subtitle="Converted locally via HTML5 Canvas — zero uploads"
      />

      {processing && (
        <div className="text-xs font-mono text-terracotta-600">Converting images in Canvas...</div>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((item) => {
            const delta = item.originalSize - item.convertedSize;
            const pct = Math.round((delta / Math.max(1, item.originalSize)) * 100);
            const ext = EXT_MAP[targetFormat];
            const outName = `${item.originalName.replace(/\.[^.]+$/, '')}.${ext}`;
            return (
              <ToolPanel key={item.id} className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.convertedUrl}
                  alt={outName}
                  className="w-16 h-16 rounded-xl object-cover border border-parchment-300 bg-parchment-100 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-bold text-charcoal-900 truncate">{outName}</div>
                  <div className="text-[11px] font-mono text-charcoal-500">
                    {item.width}×{item.height}px
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-charcoal-500">{formatBytes(item.originalSize)}</span>
                    <span>→</span>
                    <span className="font-bold text-charcoal-900">
                      {formatBytes(item.convertedSize)}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        pct >= 0
                          ? 'bg-sage-100 text-sage-800'
                          : 'bg-terracotta-100 text-terracotta-700'
                      }`}
                    >
                      {pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(item.convertedBlob, outName)}
                  className="p-2.5 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] transition-colors shrink-0"
                  aria-label={`Download ${outName}`}
                >
                  <Download className="w-4 h-4" />
                </button>
              </ToolPanel>
            );
          })}
        </div>
      )}
    </div>
  );
}
