'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Download, Sparkles, AlertCircle } from 'lucide-react';
import { CopyButton, DropZone, ToolPanel } from '../ToolUI';
import { downloadTextFile, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeUtf8Base64(b64: string): string {
  const clean = b64.replace(/^data:[^;]+;base64,/, '').trim();
  const binary = atob(clean);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export default function Base64Tool() {
  const [tab, setTab] = useState<'text' | 'file'>('text');
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode');
  const [plainInput, setPlainInput] = useState('Vijith V S — Kochi, Kerala 🌴');
  const [fileDataUri, setFileDataUri] = useState('');
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number; type: string } | null>(null);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    if (payload.type === 'text' && payload.text) {
      setTab('text');
      setDirection('decode');
      setPlainInput(payload.text.trim());
    } else if (payload.type === 'file' && payload.files?.[0]) {
      setTab('file');
      handleFileDrop([payload.files[0]]);
    }
  }, [consumeTransferPayload]);

  const { output, error } = (() => {
    if (!plainInput) return { output: '', error: null as string | null };
    try {
      return {
        output: direction === 'encode' ? encodeUtf8Base64(plainInput) : decodeUtf8Base64(plainInput),
        error: null,
      };
    } catch {
      return {
        output: '',
        error: 'Invalid Base64 input or non-UTF-8 binary payload.',
      };
    }
  })();

  const handleFileDrop = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileMeta({ name: file.name, size: file.size, type: file.type || 'application/octet-stream' });
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFileDataUri(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('text')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              tab === 'text'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Text Encode / Decode
          </button>
          <button
            type="button"
            onClick={() => setTab('file')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              tab === 'file'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Image / File to Data URI
          </button>
        </div>

        {tab === 'text' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (output) setPlainInput(output);
                setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800 transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-terracotta-600" />
              {direction === 'encode' ? 'Encoding → Switch to Decode' : 'Decoding → Switch to Encode'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection('encode');
                setPlainInput('{"author":"Vijith V S","mode":"client-side"}');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
            >
              <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
              Sample
            </button>
          </div>
        )}
      </ToolPanel>

      {tab === 'text' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ToolPanel className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
              <span className="font-bold uppercase tracking-wider">
                {direction === 'encode' ? 'Plain UTF-8 Text' : 'Base64 String'}
              </span>
              <button
                type="button"
                onClick={() => setPlainInput('')}
                className="hover:text-terracotta-600"
              >
                Clear
              </button>
            </div>
            <textarea
              value={plainInput}
              onChange={(e) => setPlainInput(e.target.value)}
              rows={12}
              spellCheck={false}
              className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </ToolPanel>

          <ToolPanel className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
                {direction === 'encode' ? 'Base64 Output' : 'Decoded UTF-8 Text'}
              </span>
              <div className="flex items-center gap-2">
                <CopyButton text={output} disabled={!!error || !output} />
                <button
                  type="button"
                  disabled={!!error || !output}
                  onClick={() => downloadTextFile(output, direction === 'encode' ? 'encoded.txt' : 'decoded.txt')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>
            </div>
            {error ? (
              <div className="p-4 rounded-xl bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : (
              <textarea
                readOnly
                value={output}
                rows={12}
                className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none"
              />
            )}
          </ToolPanel>
        </div>
      ) : (
        <div className="space-y-4">
          <DropZone
            onFiles={handleFileDrop}
            title="Drop any image or file to generate a Base64 Data URI"
            subtitle="Supports PNG, JPG, WebP, SVG, fonts, or small binary files"
          />

          {fileDataUri && fileMeta && (
            <ToolPanel className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-mono text-charcoal-700">
                  <strong className="text-charcoal-900">{fileMeta.name}</strong> •{' '}
                  {formatBytes(fileMeta.size)} • {fileMeta.type}
                </div>
                <div className="flex items-center gap-2">
                  <CopyButton text={fileDataUri} label="Copy Data URI" />
                  <button
                    type="button"
                    onClick={() => downloadTextFile(fileDataUri, `${fileMeta.name}.base64.txt`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .txt
                  </button>
                </div>
              </div>

              {fileMeta.type.startsWith('image/') && (
                <div className="p-4 rounded-xl bg-parchment-100 border border-parchment-300 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fileDataUri}
                    alt={fileMeta.name}
                    className="max-h-48 rounded-lg object-contain"
                  />
                </div>
              )}

              <textarea
                readOnly
                value={fileDataUri}
                rows={6}
                className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-[11px] text-charcoal-900 focus:outline-none"
              />
            </ToolPanel>
          )}
        </div>
      )}
    </div>
  );
}
