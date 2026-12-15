'use client';

import React, { useState, useRef, useEffect } from 'react';
import JSZip from 'jszip';
import { Camera, Grid, Download, Archive } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

interface CapturedFrame {
  id: string;
  timeSec: number;
  dataUrl: string;
  blob: Blob;
}

export default function VideoFramesTool() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [duration, setDuration] = useState(0);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [gridCount, setGridCount] = useState(6);
  const [frames, setFrames] = useState<CapturedFrame[]>([]);
  const [extracting, setExtracting] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const { consumeTransferPayload } = useToolTransfer();

  const loadVideo = (file: File) => {
    setFrames([]);
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    setVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      loadVideo(payload.files[0]);
    }
  }, [consumeTransferPayload]);

  const captureAtCurrentTime = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
    if (!blob) return;
    const dataUrl = canvas.toDataURL('image/png');
    setFrames((prev) => [
      { id: `${Date.now()}-${Math.random()}`, timeSec: v.currentTime, dataUrl, blob },
      ...prev,
    ]);
  };

  const generateGrid = async () => {
    const v = videoRef.current;
    if (!v || !duration || !v.videoWidth) return;
    setExtracting(true);
    const originalTime = v.currentTime;
    const collected: CapturedFrame[] = [];

    try {
      const canvas = document.createElement('canvas');
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      for (let i = 0; i < gridCount; i++) {
        const target =
          gridCount === 1 ? duration / 2 : (i / (gridCount - 1)) * Math.max(0.1, duration - 0.1);
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            v.removeEventListener('seeked', onSeeked);
            resolve();
          };
          v.addEventListener('seeked', onSeeked);
          v.currentTime = target;
        });

        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
        if (blob) {
          collected.push({
            id: `grid-${i}-${Date.now()}`,
            timeSec: target,
            dataUrl: canvas.toDataURL('image/png'),
            blob,
          });
        }
      }
      setFrames(collected);
      v.currentTime = originalTime;
    } finally {
      setExtracting(false);
    }
  };

  const downloadZip = async () => {
    if (frames.length === 0) return;
    const zip = new JSZip();
    const base = fileName.replace(/\.[^.]+$/, '') || 'video';
    frames.forEach((f, idx) => {
      zip.file(`${base}-frame-${idx + 1}-${f.timeSec.toFixed(2)}s.png`, f.blob);
    });
    const out = await zip.generateAsync({ type: 'blob' });
    downloadBlob(out, `${base}-frames.zip`);
  };

  return (
    <div className="space-y-4">
      <DropZone
        accept="video/mp4,video/webm,video/*"
        onFiles={(files) => files[0] && loadVideo(files[0])}
        title="Drop a local MP4 or WebM video to extract full-res PNG frames"
        subtitle="Uses native HTML5 Video + Canvas — zero ffmpeg.wasm / SharedArrayBuffer"
      />

      {videoUrl && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ToolPanel className="lg:col-span-7 space-y-3">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                setDuration(v.duration || 0);
                setDims({ w: v.videoWidth, h: v.videoHeight });
              }}
              className="w-full rounded-xl bg-[#18181B] dark:bg-[#0D0C0B] max-h-[380px]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs font-mono text-charcoal-600">
                {dims ? `${dims.w}×${dims.h}px` : ''} • {duration.toFixed(2)}s
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={captureAtCurrentTime}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Capture Current Frame
                </button>
              </div>
            </div>
          </ToolPanel>

          <ToolPanel className="lg:col-span-5 space-y-4">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
              Auto Thumbnail Grid
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-mono text-charcoal-700">
                Evenly Spaced Frames: {gridCount}
              </span>
              <input
                type="range"
                min={2}
                max={12}
                value={gridCount}
                onChange={(e) => setGridCount(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </label>

            <button
              type="button"
              disabled={extracting}
              onClick={generateGrid}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sage-700 hover:bg-sage-800 text-parchment-50 text-xs font-mono font-bold transition-colors disabled:opacity-50"
            >
              <Grid className="w-4 h-4" />
              <span>{extracting ? 'Extracting Frames...' : `Extract ${gridCount} Thumbnails`}</span>
            </button>

            {frames.length > 0 && (
              <button
                type="button"
                onClick={downloadZip}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-parchment-200 hover:bg-parchment-300 text-charcoal-900 text-xs font-mono font-bold transition-colors"
              >
                <Archive className="w-4 h-4 text-terracotta-600" />
                <span>Download All ({frames.length}) as .zip</span>
              </button>
            )}
          </ToolPanel>
        </div>
      )}

      {frames.length > 0 && (
        <ToolPanel className="space-y-3">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
            Captured Frames ({frames.length})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {frames.map((f, idx) => (
              <div
                key={f.id}
                className="rounded-2xl border border-parchment-300 bg-parchment-100 overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.dataUrl} alt={`Frame ${idx + 1}`} className="w-full h-28 object-cover" />
                <div className="p-2 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-charcoal-700 font-bold">{f.timeSec.toFixed(2)}s</span>
                  <button
                    type="button"
                    onClick={() => downloadBlob(f.blob, `frame-${f.timeSec.toFixed(2)}s.png`)}
                    className="p-1 rounded-lg bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600"
                    aria-label="Download frame PNG"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </ToolPanel>
      )}
    </div>
  );
}
