'use client';

import React, { useState, useEffect } from 'react';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { ArrowUp, ArrowDown, Trash2, FileDown } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

type PageSizeOption = 'fit' | 'a4-portrait' | 'a4-landscape';

async function fileToPngBytes(file: File): Promise<Uint8Array> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error('Image load error'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((res, rej) => {
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('PNG export failed'))), 'image/png');
    });
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ImagesToPdfTool() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4-portrait');
  const [marginPt, setMarginPt] = useState(24);
  const [building, setBuilding] = useState(false);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.length) {
      handleFiles(payload.files);
    }
  }, [consumeTransferPayload]);

  const handleFiles = (files: File[]) => {
    const valid = files.filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) return;
    const added: ImageItem[] = valid.map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random()}`,
      file: f,
      previewUrl: URL.createObjectURL(f),
    }));
    setItems((prev) => [...prev, ...added]);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    setItems((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const buildPdf = async () => {
    if (items.length === 0) return;
    setBuilding(true);
    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of items) {
        const bytes = new Uint8Array(await item.file.arrayBuffer());
        let embedded;
        if (item.file.type === 'image/jpeg') {
          embedded = await pdfDoc.embedJpg(bytes);
        } else if (item.file.type === 'image/png') {
          embedded = await pdfDoc.embedPng(bytes);
        } else {
          const pngBytes = await fileToPngBytes(item.file);
          embedded = await pdfDoc.embedPng(pngBytes);
        }

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSize === 'fit') {
          const page = pdfDoc.addPage([imgW + marginPt * 2, imgH + marginPt * 2]);
          page.drawImage(embedded, {
            x: marginPt,
            y: marginPt,
            width: imgW,
            height: imgH,
          });
        } else {
          const [a4W, a4H] = PageSizes.A4;
          const pageW = pageSize === 'a4-portrait' ? a4W : a4H;
          const pageH = pageSize === 'a4-portrait' ? a4H : a4W;
          const page = pdfDoc.addPage([pageW, pageH]);

          const availW = Math.max(10, pageW - marginPt * 2);
          const availH = Math.max(10, pageH - marginPt * 2);
          const scale = Math.min(availW / imgW, availH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          const x = (pageW - drawW) / 2;
          const y = (pageH - drawH) / 2;

          page.drawImage(embedded, { x, y, width: drawW, height: drawH });
        }
      }

      const pdfBytes = await pdfDoc.save();
      downloadBlob(
        new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }),
        'merged-images.pdf'
      );
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-mono font-bold text-charcoal-700 flex items-center gap-2">
            <span>Page Size:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
              className="px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono"
            >
              <option value="a4-portrait">A4 Portrait</option>
              <option value="a4-landscape">A4 Landscape</option>
              <option value="fit">Fit to Image</option>
            </select>
          </label>

          <label className="text-xs font-mono font-bold text-charcoal-700 flex items-center gap-2">
            <span>Margin: {marginPt}pt</span>
            <input
              type="range"
              min={0}
              max={60}
              step={4}
              value={marginPt}
              onChange={(e) => setMarginPt(Number(e.target.value))}
              className="accent-terracotta-600"
            />
          </label>
        </div>

        <button
          type="button"
          disabled={items.length === 0 || building}
          onClick={buildPdf}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors disabled:opacity-40 shadow-sm"
        >
          <FileDown className="w-4 h-4" />
          <span>{building ? 'Generating PDF...' : `Merge ${items.length} Image(s) to PDF`}</span>
        </button>
      </ToolPanel>

      <DropZone
        multiple
        accept="image/jpeg,image/png,image/webp"
        onFiles={handleFiles}
        title="Drop JPG, PNG, or WebP images to merge into a PDF"
        subtitle="Reorder pages below — compiled locally with pdf-lib"
      />

      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => (
            <ToolPanel key={item.id} className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-sage-100 text-sage-800 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt={item.file.name}
                className="w-14 h-14 rounded-lg object-cover border border-parchment-300 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-charcoal-900 truncate">{item.file.name}</div>
                <div className="text-[11px] font-mono text-charcoal-500">
                  {formatBytes(item.file.size)}
                </div>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  className="p-1 rounded hover:bg-parchment-200 disabled:opacity-30"
                  aria-label="Move up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  className="p-1 rounded hover:bg-parchment-200 disabled:opacity-30"
                  aria-label="Move down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="p-1.5 rounded-lg text-charcoal-400 hover:text-terracotta-600 hover:bg-terracotta-50 shrink-0"
                aria-label="Remove image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </ToolPanel>
          ))}
        </div>
      )}
    </div>
  );
}
