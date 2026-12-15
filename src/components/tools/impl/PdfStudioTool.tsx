'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { ArrowUp, ArrowDown, RotateCw, Trash2, FileDown, PenLine } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

interface LoadedPdf {
  id: string;
  name: string;
  bytes: Uint8Array;
}

interface PageEntry {
  id: string;
  docId: string;
  docName: string;
  pageIndex: number; // 0-based
  rotation: number; // 0, 90, 180, 270
}

export default function PdfStudioTool() {
  const [docs, setDocs] = useState<LoadedPdf[]>([]);
  const [pages, setPages] = useState<PageEntry[]>([]);
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.22);
  const [hasSignature, setHasSignature] = useState(false);
  const [stampAllPages, setStampAllPages] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const { consumeTransferPayload } = useToolTransfer();

  const loadFiles = async (files: File[]) => {
    setError(null);
    const pdfFiles = files.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfFiles.length === 0) return;

    const newDocs: LoadedPdf[] = [];
    const newPages: PageEntry[] = [];

    for (const f of pdfFiles) {
      try {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const doc = await PDFDocument.load(bytes);
        const docId = `${f.name}-${Date.now()}-${Math.random()}`;
        newDocs.push({ id: docId, name: f.name, bytes });
        const count = doc.getPageCount();
        for (let i = 0; i < count; i++) {
          newPages.push({
            id: `${docId}-p${i}`,
            docId,
            docName: f.name,
            pageIndex: i,
            rotation: 0,
          });
        }
      } catch {
        setError(`Could not parse ${f.name}. Ensure it is an unencrypted PDF.`);
      }
    }

    if (newDocs.length > 0) {
      setDocs((prev) => [...prev, ...newDocs]);
      setPages((prev) => [...prev, ...newPages]);
    }
  };

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files) {
      loadFiles(payload.files);
    }
  }, [consumeTransferPayload]);

  const buildPdfBytes = async (): Promise<Uint8Array> => {
    const outDoc = await PDFDocument.create();
    const loadedMap = new Map<string, PDFDocument>();

    for (const d of docs) {
      loadedMap.set(d.id, await PDFDocument.load(d.bytes));
    }

    let sigImage: Awaited<ReturnType<PDFDocument['embedPng']>> | null = null;
    if (hasSignature && sigCanvasRef.current) {
      const dataUrl = sigCanvasRef.current.toDataURL('image/png');
      const pngBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
      sigImage = await outDoc.embedPng(pngBytes);
    }

    const font = watermarkText.trim() ? await outDoc.embedFont(StandardFonts.HelveticaBold) : null;

    for (let i = 0; i < pages.length; i++) {
      const entry = pages[i];
      const srcDoc = loadedMap.get(entry.docId);
      if (!srcDoc) continue;
      const [copied] = await outDoc.copyPages(srcDoc, [entry.pageIndex]);
      if (entry.rotation !== 0) {
        const currentAngle = copied.getRotation().angle;
        copied.setRotation(degrees((currentAngle + entry.rotation) % 360));
      }
      const added = outDoc.addPage(copied);
      const { width, height } = added.getSize();

      if (watermarkText.trim() && font) {
        const wm = watermarkText.trim();
        const fontSize = Math.max(24, Math.min(54, width / 11));
        added.drawText(wm, {
          x: width * 0.16,
          y: height * 0.42,
          size: fontSize,
          font,
          color: rgb(0.78, 0.35, 0.2),
          opacity: watermarkOpacity,
          rotate: degrees(35),
        });
      }

      if (sigImage && (stampAllPages || i === pages.length - 1)) {
        const sigW = Math.min(160, width * 0.28);
        const sigH = (sigImage.height / sigImage.width) * sigW;
        added.drawImage(sigImage, {
          x: width - sigW - 36,
          y: 32,
          width: sigW,
          height: sigH,
        });
      }
    }

    return outDoc.save();
  };

  useToolChain(
    pages.length > 0
      ? [
          {
            label: 'Split Pages in PDF Splitter →',
            targetSlug: 'pdf-splitter',
            getPayload: () => {
              if (!docs[0]) return null;
              const f = new File([new Uint8Array(docs[0].bytes)], docs[0].name, {
                type: 'application/pdf',
              });
              return { type: 'file', files: [f], detectedKind: 'PDF Document' };
            },
          },
        ]
      : [],
    [pages.length, docs]
  );

  const handleExport = async () => {
    if (pages.length === 0) return;
    setExporting(true);
    try {
      const bytes = await buildPdfBytes();
      downloadBlob(
        new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        'pdf-studio-export.pdf'
      );
    } finally {
      setExporting(false);
    }
  };

  const clearSignature = () => {
    const c = sigCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx?.clearRect(0, 0, c.width, c.height);
    setHasSignature(false);
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = sigCanvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  return (
    <div className="space-y-4">
      <DropZone
        multiple
        accept="application/pdf,.pdf"
        onFiles={loadFiles}
        title="Drop one or more PDF files to merge, reorder, rotate, watermark & sign"
        subtitle="100% client-side editing powered by pdf-lib"
      />

      {error && (
        <div className="p-3 rounded-xl bg-terracotta-50 border border-terracotta-500/40 text-xs font-mono text-terracotta-700">
          {error}
        </div>
      )}

      {pages.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Page Organizer */}
          <ToolPanel className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
                Page Organizer ({pages.length} pages across {docs.length} file{docs.length > 1 ? 's' : ''})
              </span>
              <button
                type="button"
                onClick={() => {
                  setDocs([]);
                  setPages([]);
                }}
                className="text-xs font-mono text-terracotta-600 hover:underline"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {pages.map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-sage-700 text-parchment-50 text-[11px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-charcoal-900 truncate">
                        {p.docName} — Page {p.pageIndex + 1}
                      </div>
                      {p.rotation !== 0 && (
                        <div className="text-[10px] text-terracotta-600">
                          Rotated +{p.rotation}°
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        setPages((prev) => {
                          const next = [...prev];
                          [next[idx], next[idx - 1]] = [next[idx - 1], next[idx]];
                          return next;
                        });
                      }}
                      className="p-1.5 rounded-lg hover:bg-parchment-200 disabled:opacity-30"
                      aria-label="Move page up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === pages.length - 1}
                      onClick={() => {
                        setPages((prev) => {
                          const next = [...prev];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          return next;
                        });
                      }}
                      className="p-1.5 rounded-lg hover:bg-parchment-200 disabled:opacity-30"
                      aria-label="Move page down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPages((prev) =>
                          prev.map((item) =>
                            item.id === p.id
                              ? { ...item, rotation: (item.rotation + 90) % 360 }
                              : item
                          )
                        )
                      }
                      className="p-1.5 rounded-lg hover:bg-parchment-200 text-sage-700"
                      aria-label="Rotate 90 degrees"
                      title="Rotate 90°"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPages((prev) => prev.filter((item) => item.id !== p.id))}
                      className="p-1.5 rounded-lg hover:bg-terracotta-50 text-charcoal-400 hover:text-terracotta-600"
                      aria-label="Delete page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </ToolPanel>

          {/* Watermark & Signature Pad */}
          <ToolPanel className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700 block">
                Diagonal Watermark (Optional)
              </label>
              <input
                type="text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="e.g. CONFIDENTIAL / DRAFT"
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
              {watermarkText && (
                <label className="block space-y-1">
                  <span className="text-[11px] font-mono text-charcoal-600">
                    Opacity: {Math.round(watermarkOpacity * 100)}%
                  </span>
                  <input
                    type="range"
                    min={0.05}
                    max={0.6}
                    step={0.05}
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="w-full accent-terracotta-600"
                  />
                </label>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-parchment-300">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
                  <PenLine className="w-3.5 h-3.5 text-terracotta-600" />
                  Draw Signature (Optional)
                </span>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="text-xs font-mono text-charcoal-500 hover:text-terracotta-600"
                >
                  Clear Pad
                </button>
              </div>
              <canvas
                ref={sigCanvasRef}
                width={380}
                height={140}
                onPointerDown={(e) => {
                  drawingRef.current = true;
                  const ctx = sigCanvasRef.current?.getContext('2d');
                  if (!ctx) return;
                  const pos = getPointerPos(e);
                  ctx.strokeStyle = '#18181B';
                  ctx.lineWidth = 2.5;
                  ctx.lineCap = 'round';
                  ctx.beginPath();
                  ctx.moveTo(pos.x, pos.y);
                }}
                onPointerMove={(e) => {
                  if (!drawingRef.current) return;
                  const ctx = sigCanvasRef.current?.getContext('2d');
                  if (!ctx) return;
                  const pos = getPointerPos(e);
                  ctx.lineTo(pos.x, pos.y);
                  ctx.stroke();
                  setHasSignature(true);
                }}
                onPointerUp={() => {
                  drawingRef.current = false;
                }}
                onPointerLeave={() => {
                  drawingRef.current = false;
                }}
                className="w-full h-32 rounded-xl bg-parchment-100 border border-parchment-300 touch-none cursor-crosshair"
              />
              {hasSignature && (
                <label className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stampAllPages}
                    onChange={(e) => setStampAllPages(e.target.checked)}
                    className="accent-terracotta-600"
                  />
                  <span>Stamp signature on all pages (default: last page)</span>
                </label>
              )}
            </div>

            <button
              type="button"
              disabled={exporting}
              onClick={handleExport}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors shadow-sm disabled:opacity-50"
            >
              <FileDown className="w-4 h-4" />
              <span>{exporting ? 'Building PDF...' : 'Download Updated PDF'}</span>
            </button>
          </ToolPanel>
        </div>
      )}
    </div>
  );
}
