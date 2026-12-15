'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Scissors, AlertCircle, FileCheck2 } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

function parsePageRanges(spec: string, maxPages: number): { pages: number[]; error: string | null } {
  const trimmed = spec.trim();
  if (!trimmed) return { pages: [], error: 'Enter a page range such as "1-3, 5".' };

  const result: number[] = [];
  const seen = new Set<number>();
  const parts = trimmed.split(',');

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end > maxPages || start > end) {
        return {
          pages: [],
          error: `Invalid range "${part}". Must be within 1-${maxPages}.`,
        };
      }
      for (let p = start; p <= end; p++) {
        if (!seen.has(p)) {
          seen.add(p);
          result.push(p);
        }
      }
    } else if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p < 1 || p > maxPages) {
        return { pages: [], error: `Page ${p} is out of bounds (1-${maxPages}).` };
      }
      if (!seen.has(p)) {
        seen.add(p);
        result.push(p);
      }
    } else {
      return { pages: [], error: `Invalid syntax "${part}". Use formats like "1-3, 5".` };
    }
  }

  return { pages: result, error: result.length === 0 ? 'No pages selected.' : null };
}

export default function PdfSplitterTool() {
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number; pages: number } | null>(null);
  const [rangeInput, setRangeInput] = useState('1');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      handleFiles([payload.files[0]]);
    }
  }, [consumeTransferPayload]);

  useToolChain(
    pdfBytes && fileMeta
      ? [
          {
            label: 'Open in PDF Studio →',
            targetSlug: 'pdf-studio',
            getPayload: () => ({
              type: 'file',
              files: [new File([new Uint8Array(pdfBytes)], fileMeta.name, { type: 'application/pdf' })],
              detectedKind: 'PDF Document',
            }),
          },
        ]
      : [],
    [pdfBytes, fileMeta]
  );

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setLoadError(null);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const count = doc.getPageCount();
      setPdfBytes(bytes);
      setFileMeta({ name: f.name, size: f.size, pages: count });
      setRangeInput(count > 1 ? `1-${Math.min(3, count)}` : '1');
    } catch {
      setLoadError('Unable to parse PDF. Ensure it is a valid, unencrypted PDF file.');
      setPdfBytes(null);
      setFileMeta(null);
    }
  };

  const parsed = useMemo(() => {
    if (!fileMeta) return { pages: [] as number[], error: null as string | null };
    return parsePageRanges(rangeInput, fileMeta.pages);
  }, [rangeInput, fileMeta]);

  const handleExtract = async () => {
    if (!pdfBytes || !fileMeta || parsed.pages.length === 0) return;
    setExtracting(true);
    try {
      const srcDoc = await PDFDocument.load(pdfBytes);
      const outDoc = await PDFDocument.create();
      const zeroIndexed = parsed.pages.map((p) => p - 1);
      const copied = await outDoc.copyPages(srcDoc, zeroIndexed);
      copied.forEach((page) => outDoc.addPage(page));
      const outBytes = await outDoc.save();
      const base = fileMeta.name.replace(/\.pdf$/i, '');
      downloadBlob(
        new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
        `${base}-pages.pdf`
      );
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="space-y-4">
      <DropZone
        accept="application/pdf,.pdf"
        onFiles={handleFiles}
        title="Drop a local PDF to inspect page count & extract pages"
        subtitle="100% private — your PDF is read directly in browser memory via pdf-lib"
      />

      {loadError && (
        <div className="rounded-xl px-4 py-3 bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {fileMeta && (
        <ToolPanel className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-parchment-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sage-100 border border-sage-200 text-sage-700 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-charcoal-900">{fileMeta.name}</div>
                <div className="text-xs font-mono text-charcoal-500">
                  {fileMeta.pages} total pages • {formatBytes(fileMeta.size)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRangeInput(`1-${fileMeta.pages}`)}
                className="px-2.5 py-1 rounded-lg bg-parchment-200 text-xs font-mono text-charcoal-800 hover:bg-parchment-300"
              >
                All
              </button>
              <button
                type="button"
                onClick={() => {
                  const odd = Array.from({ length: fileMeta.pages }, (_, i) => i + 1).filter(
                    (p) => p % 2 === 1
                  );
                  setRangeInput(odd.join(', '));
                }}
                className="px-2.5 py-1 rounded-lg bg-parchment-200 text-xs font-mono text-charcoal-800 hover:bg-parchment-300"
              >
                Odd Pages
              </button>
              <button
                type="button"
                onClick={() => {
                  const even = Array.from({ length: fileMeta.pages }, (_, i) => i + 1).filter(
                    (p) => p % 2 === 0
                  );
                  if (even.length) setRangeInput(even.join(', '));
                }}
                className="px-2.5 py-1 rounded-lg bg-parchment-200 text-xs font-mono text-charcoal-800 hover:bg-parchment-300"
              >
                Even Pages
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-8 space-y-1.5">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">
                Page Ranges to Extract (e.g. 1-3, 5, 8-10)
              </label>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="1-3, 5"
                className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
              />
            </div>

            <div className="md:col-span-4">
              <button
                type="button"
                disabled={!!parsed.error || parsed.pages.length === 0 || extracting}
                onClick={handleExtract}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors disabled:opacity-40"
              >
                <Scissors className="w-4 h-4" />
                <span>
                  {extracting
                    ? 'Extracting...'
                    : `Extract ${parsed.pages.length} Page${parsed.pages.length === 1 ? '' : 's'}`}
                </span>
              </button>
            </div>
          </div>

          {parsed.error ? (
            <div className="text-xs font-mono text-terracotta-600">{parsed.error}</div>
          ) : (
            <div className="text-xs font-mono text-sage-700">
              Selected pages: {parsed.pages.join(', ')}
            </div>
          )}
        </ToolPanel>
      )}
    </div>
  );
}
