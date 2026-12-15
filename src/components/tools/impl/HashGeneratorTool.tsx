'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { CopyButton, DropZone, ToolPanel } from '../ToolUI';
import { formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
type Algo = (typeof ALGOS)[number];

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function HashGeneratorTool() {
  const [mode, setMode] = useState<'text' | 'file'>('text');
  const [textInput, setTextInput] = useState('Hello from Vijith V S client-side Web Crypto lab!');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number>(0);
  const [uppercase, setUppercase] = useState(false);
  const [verifyHash, setVerifyHash] = useState('');
  const [hashes, setHashes] = useState<Record<Algo, string>>({
    'SHA-1': '',
    'SHA-256': '',
    'SHA-384': '',
    'SHA-512': '',
  });
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    if (payload.type === 'text' && payload.text) {
      setMode('text');
      setTextInput(payload.text);
    } else if (payload.type === 'file' && payload.files?.[0]) {
      setMode('file');
      handleFile([payload.files[0]]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consumeTransferPayload]);

  const computeDigests = async (buffer: ArrayBuffer) => {
    const entries = await Promise.all(
      ALGOS.map(async (algo) => {
        const digest = await crypto.subtle.digest(algo, buffer);
        return [algo, bufferToHex(digest)] as const;
      })
    );
    setHashes(Object.fromEntries(entries) as Record<Algo, string>);
  };

  useEffect(() => {
    if (mode !== 'text') return;
    const encoded = new TextEncoder().encode(textInput);
    computeDigests(encoded.buffer);
  }, [textInput, mode]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    setFileSize(file.size);
    const buffer = await file.arrayBuffer();
    await computeDigests(buffer);
  };

  const formattedHashes = Object.fromEntries(
    ALGOS.map((a) => [a, uppercase ? hashes[a].toUpperCase() : hashes[a]])
  ) as Record<Algo, string>;

  const normalizedVerify = verifyHash.trim().toLowerCase();
  const matchedAlgo = normalizedVerify
    ? ALGOS.find((a) => hashes[a].toLowerCase() === normalizedVerify)
    : undefined;

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              mode === 'text'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Hash Text
          </button>
          <button
            type="button"
            onClick={() => setMode('file')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
              mode === 'file'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Hash Local File
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-mono text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="accent-terracotta-600"
            />
            <span>UPPERCASE HEX</span>
          </label>
          {mode === 'text' && (
            <button
              type="button"
              onClick={() => setTextInput('vijithvenganoor.github.io')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
            >
              <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
              Sample
            </button>
          )}
        </div>
      </ToolPanel>

      {mode === 'text' ? (
        <ToolPanel className="space-y-2">
          <label className="block text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
            Input Text (UTF-8)
          </label>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            rows={4}
            placeholder="Enter text to compute cryptographic hashes..."
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>
      ) : (
        <div className="space-y-3">
          <DropZone
            onFiles={handleFile}
            title="Drop any file here to compute SHA checksums"
            subtitle="Uses native Web Crypto API (crypto.subtle.digest) locally"
          />
          {fileName && (
            <div className="px-4 py-2.5 rounded-xl bg-sage-50 border border-sage-200 text-xs font-mono text-sage-800">
              Loaded: <strong>{fileName}</strong> ({formatBytes(fileSize)})
            </div>
          )}
        </div>
      )}

      {/* Hash Outputs */}
      <div className="grid grid-cols-1 gap-3">
        {ALGOS.map((algo) => (
          <ToolPanel key={algo} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-xs font-mono font-bold text-terracotta-600">{algo}</div>
              <div className="font-mono text-xs text-charcoal-900 break-all select-all">
                {formattedHashes[algo] || 'Waiting for input...'}
              </div>
            </div>
            <CopyButton text={formattedHashes[algo]} label={`Copy ${algo}`} className="shrink-0" />
          </ToolPanel>
        ))}
      </div>

      {/* Verify Checksum */}
      <ToolPanel className="space-y-2">
        <label className="block text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
          Verify Expected Checksum (Optional)
        </label>
        <input
          type="text"
          value={verifyHash}
          onChange={(e) => setVerifyHash(e.target.value)}
          placeholder="Paste a SHA-1 / SHA-256 / SHA-384 / SHA-512 hash to compare..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
        />
        {normalizedVerify && (
          <div
            className={`text-xs font-mono flex items-center gap-2 pt-1 ${
              matchedAlgo ? 'text-sage-700 font-bold' : 'text-terracotta-700'
            }`}
          >
            {matchedAlgo ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Exact match with {matchedAlgo}!</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                <span>Does not match any generated digest.</span>
              </>
            )}
          </div>
        )}
      </ToolPanel>
    </div>
  );
}
