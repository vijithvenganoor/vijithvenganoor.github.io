'use client';

import React, { useState, useEffect } from 'react';
import { Download, ScanText, AlertCircle } from 'lucide-react';
import { CopyButton, DropZone, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

export default function OcrImageToTextTool() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [language, setLanguage] = useState<'eng' | 'mal' | 'hin'>('eng');
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Idle — drop an image to extract text');
  const [running, setRunning] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      handleFiles([payload.files[0]]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consumeTransferPayload]);

  const runOcr = async (file: File, lang: string) => {
    setRunning(true);
    setError(null);
    setProgress(0);
    setStatusText('Loading Tesseract.js WASM engine locally...');

    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker(lang, 1, {
        logger: (m) => {
          if (typeof m.progress === 'number') {
            setProgress(Math.round(m.progress * 100));
          }
          if (m.status) {
            setStatusText(m.status);
          }
        },
      });
      const {
        data: { text },
      } = await worker.recognize(file);
      await worker.terminate();
      setExtractedText(text.trim());
      setProgress(100);
      setStatusText('Extraction complete (100% client-side)');
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'OCR failed. Ensure language data could be fetched into your browser cache.'
      );
      setStatusText('OCR error');
    } finally {
      setRunning(false);
    }
  };

  const handleFiles = (files: File[]) => {
    const f = files[0];
    if (!f || !f.type.startsWith('image/')) return;
    setImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(f);
    });
    runOcr(f, language);
  };

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-mono font-bold text-charcoal-700">
            <span>OCR Language:</span>
            <select
              value={language}
              disabled={running}
              onChange={(e) => setLanguage(e.target.value as 'eng' | 'mal' | 'hin')}
              className="px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            >
              <option value="eng">English (eng)</option>
              <option value="mal">Malayalam (mal)</option>
              <option value="hin">Hindi (hin)</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <CopyButton text={extractedText} label="Copy Text" />
          <button
            type="button"
            disabled={!extractedText}
            onClick={() => downloadTextFile(extractedText, 'ocr-output.txt')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            .txt
          </button>
        </div>
      </ToolPanel>

      <DropZone
        accept="image/*"
        onFiles={handleFiles}
        title="Drop a screenshot, receipt, or scanned image for offline OCR"
        subtitle="Runs locally via Tesseract.js WASM worker — image never leaves your browser"
      />

      {(running || progress > 0) && (
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-2 text-charcoal-800 font-semibold capitalize">
              <ScanText className="w-4 h-4 text-terracotta-600" />
              {statusText}
            </span>
            <span className="font-bold text-sage-700">{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-parchment-200 overflow-hidden">
            <div
              className="h-full bg-terracotta-600 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </ToolPanel>
      )}

      {error && (
        <div className="rounded-xl px-4 py-3 bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {(imageUrl || extractedText) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ToolPanel className="space-y-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
              Source Image
            </div>
            <div className="rounded-xl bg-parchment-100 border border-parchment-300 p-3 flex items-center justify-center min-h-[280px]">
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="OCR input"
                  className="max-h-80 object-contain rounded-lg"
                />
              )}
            </div>
          </ToolPanel>

          <ToolPanel className="space-y-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-sage-700">
              Extracted Text
            </div>
            <textarea
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              rows={13}
              placeholder={running ? 'Scanning text...' : 'Recognized text appears here...'}
              className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </ToolPanel>
        </div>
      )}
    </div>
  );
}
