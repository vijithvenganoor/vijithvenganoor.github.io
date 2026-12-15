'use client';

import React, { useState, useEffect } from 'react';
import exifr from 'exifr';
import { ShieldCheck, Download } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

export default function ImageMetadataTool() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [exifTags, setExifTags] = useState<Record<string, string>>({});
  const [cleanFormat, setCleanFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [strippedInfo, setStrippedInfo] = useState<{ blob: Blob; name: string } | null>(null);

  const { consumeTransferPayload } = useToolTransfer();

  const inspectFile = async (f: File) => {
    setFile(f);
    setStrippedInfo(null);
    const url = URL.createObjectURL(f);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });

    const img = new Image();
    img.onload = () => setDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = url;

    try {
      const parsed = await exifr.parse(f, { gps: true });
      if (parsed && typeof parsed === 'object') {
        const entries: Record<string, string> = {};
        Object.entries(parsed).forEach(([k, v]) => {
          if (v === undefined || v === null) return;
          if (v instanceof Date) entries[k] = v.toISOString();
          else if (typeof v === 'object') entries[k] = JSON.stringify(v);
          else entries[k] = String(v);
        });
        setExifTags(entries);
      } else {
        setExifTags({});
      }
    } catch {
      setExifTags({});
    }
  };

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      inspectFile(payload.files[0]);
    }
  }, [consumeTransferPayload]);

  const stripAndDownload = async (triggerDownload = true) => {
    if (!file || !previewUrl) return null;
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej();
      img.src = previewUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (cleanFormat === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob((b) => res(b), cleanFormat, 0.92)
    );
    if (!blob) return null;

    const ext = cleanFormat === 'image/png' ? 'png' : cleanFormat === 'image/webp' ? 'webp' : 'jpg';
    const base = file.name.replace(/\.[^.]+$/, '');
    const outName = `${base}-clean.${ext}`;
    setStrippedInfo({ blob, name: outName });
    if (triggerDownload) {
      downloadBlob(blob, outName);
    }
    return { blob, outName };
  };

  useToolChain(
    file
      ? [
          {
            label: 'Compress Image →',
            targetSlug: 'image-compressor',
            getPayload: () => ({
              type: 'file',
              files: [
                strippedInfo
                  ? new File([strippedInfo.blob], strippedInfo.name, { type: cleanFormat })
                  : file,
              ],
              detectedKind: 'Image',
            }),
          },
          {
            label: 'Frame in Social Studio →',
            targetSlug: 'social-image-studio',
            getPayload: () => ({
              type: 'file',
              files: [file],
              detectedKind: 'Image',
            }),
          },
        ]
      : [],
    [file, strippedInfo, cleanFormat]
  );

  const tagEntries = Object.entries(exifTags);

  return (
    <div className="space-y-4">
      <DropZone
        accept="image/*"
        onFiles={(files) => files[0] && inspectFile(files[0])}
        title="Drop a photo or screenshot to inspect EXIF & GPS metadata"
        subtitle="Canvas re-encoding strips all camera, lens, timestamp & GPS headers locally"
      />

      {file && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ToolPanel className="lg:col-span-5 space-y-4">
            {previewUrl && (
              <div className="rounded-xl bg-parchment-100 border border-parchment-300 p-3 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt={file.name} className="max-h-60 rounded-lg object-contain" />
              </div>
            )}

            <div className="space-y-1.5 text-xs font-mono">
              <div className="font-bold text-charcoal-900 truncate">{file.name}</div>
              <div className="text-charcoal-600">
                Size: {formatBytes(file.size)} • MIME: {file.type || 'unknown'}
              </div>
              {dims && (
                <div className="text-charcoal-600">
                  Dimensions: {dims.w}×{dims.h}px
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-parchment-300">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Clean Output Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['image/jpeg', 'image/png', 'image/webp'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setCleanFormat(fmt)}
                    className={`py-1.5 rounded-xl text-xs font-mono font-bold uppercase border ${
                      cleanFormat === fmt
                        ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                        : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                    }`}
                  >
                    {fmt.split('/')[1]}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => stripAndDownload(true)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-sage-700 hover:bg-sage-800 text-parchment-50 text-xs font-mono font-bold transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Strip All Metadata &amp; Download Clean Copy</span>
            </button>
          </ToolPanel>

          <ToolPanel className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
                Embedded EXIF / Metadata Tags ({tagEntries.length})
              </span>
              {tagEntries.length === 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-mono text-sage-700 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  No EXIF tags found
                </span>
              )}
            </div>

            {tagEntries.length === 0 ? (
              <div className="p-8 rounded-xl bg-parchment-100 border border-parchment-300 text-center text-xs font-mono text-charcoal-500">
                This image contains no readable EXIF, camera, or GPS metadata headers.
              </div>
            ) : (
              <div className="max-h-96 overflow-y-auto rounded-xl border border-parchment-300 bg-parchment-100/80 divide-y divide-parchment-200">
                {tagEntries.map(([k, v]) => (
                  <div key={k} className="px-3.5 py-2 flex items-start justify-between gap-4 text-xs font-mono">
                    <span className="font-bold text-charcoal-700 shrink-0">{k}</span>
                    <span className="text-charcoal-900 text-right break-all">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </ToolPanel>
        </div>
      )}
    </div>
  );
}
