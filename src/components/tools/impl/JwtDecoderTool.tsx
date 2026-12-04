'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { AlertCircle, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { useToolTransfer } from '@/context/ToolTransferContext';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ2aWppdGhfdnMiLCJuYW1lIjoiVmlqaXRoIFYgUyIsInJvbGUiOiJTZW5pb3IgRW5naW5lZXIiLCJpYXQiOjE3MzMwMDAwMDAsImV4cCI6MTg5MzQ1NjAwMH0.demo_signature_offline_only';

function decodeBase64Url(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function formatEpochISTAndUTC(sec: number) {
  const date = new Date(sec * 1000);
  const ist = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'medium',
    hour12: true,
  }).format(date);
  const utc = date.toUTCString();
  const local = date.toLocaleString();
  return { ist, utc, local };
}

export default function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text) {
      setToken(payload.text.trim());
    }
  }, [consumeTransferPayload]);

  const decoded = useMemo(() => {
    const trimmed = token.trim();
    if (!trimmed) return { empty: true, error: null as string | null, header: null, payload: null, signature: '' };
    const parts = trimmed.split('.');
    if (parts.length < 2 || parts.length > 3) {
      return {
        empty: false,
        error: 'JWT must have 3 dot-separated parts (Header.Payload.Signature).',
        header: null,
        payload: null,
        signature: '',
      };
    }
    try {
      const header = JSON.parse(decodeBase64Url(parts[0])) as Record<string, unknown>;
      const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
      return {
        empty: false,
        error: null,
        header,
        payload,
        signature: parts[2] ?? '',
      };
    } catch {
      return {
        empty: false,
        error: 'Unable to decode Base64Url JSON in JWT header or payload.',
        header: null,
        payload: null,
        signature: '',
      };
    }
  }, [token]);

  const timeClaims = useMemo(() => {
    if (!decoded.payload) return [];
    const keys = ['iat', 'nbf', 'exp'] as const;
    return keys
      .filter((k) => typeof decoded.payload?.[k] === 'number')
      .map((k) => {
        const val = decoded.payload![k] as number;
        const formatted = formatEpochISTAndUTC(val);
        const isExpired = k === 'exp' ? val * 1000 < Date.now() : false;
        return { key: k, val, isExpired, ...formatted };
      });
  }, [decoded.payload]);

  const headerStr = decoded.header ? JSON.stringify(decoded.header, null, 2) : '';
  const payloadStr = decoded.payload ? JSON.stringify(decoded.payload, null, 2) : '';

  return (
    <div className="space-y-4">
      <ToolPanel className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-sage-700 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Tokens are decoded strictly in memory — never transmitted</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setToken(SAMPLE_JWT)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
              Sample JWT
            </button>
            <button
              type="button"
              onClick={() => setToken('')}
              className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border border-parchment-300 text-charcoal-600 hover:text-charcoal-900"
            >
              Clear
            </button>
          </div>
        </div>

        <textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder="Paste your JWT (eyJhbGciOi...) here..."
          className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600 break-all"
        />

        {decoded.error && (
          <div className="rounded-xl px-3.5 py-2.5 bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{decoded.error}</span>
          </div>
        )}
      </ToolPanel>

      {decoded.header && decoded.payload && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ToolPanel className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-terracotta-600">
                  Header (Algorithm &amp; Type)
                </span>
                <CopyButton text={headerStr} label="Copy Header" />
              </div>
              <pre className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 overflow-auto max-h-72">
                {headerStr}
              </pre>
            </ToolPanel>

            <ToolPanel className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-sage-700">
                  Payload (Claims)
                </span>
                <CopyButton text={payloadStr} label="Copy Payload" />
              </div>
              <pre className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 overflow-auto max-h-72">
                {payloadStr}
              </pre>
            </ToolPanel>
          </div>

          {timeClaims.length > 0 && (
            <ToolPanel className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
                <Clock className="w-4 h-4 text-terracotta-600" />
                <span>Decoded Timestamp Claims (IST &amp; UTC)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {timeClaims.map((c) => (
                  <div
                    key={c.key}
                    className="p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold uppercase text-charcoal-900">
                        {c.key === 'exp'
                          ? 'Expires (exp)'
                          : c.key === 'iat'
                          ? 'Issued At (iat)'
                          : 'Not Before (nbf)'}
                      </span>
                      {c.key === 'exp' && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            c.isExpired
                              ? 'bg-terracotta-100 text-terracotta-700'
                              : 'bg-sage-100 text-sage-700'
                          }`}
                        >
                          {c.isExpired ? 'EXPIRED' : 'VALID'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-charcoal-600">
                      <div>
                        <span className="text-charcoal-400">IST:</span> {c.ist}
                      </div>
                      <div>
                        <span className="text-charcoal-400">UTC:</span> {c.utc}
                      </div>
                      <div>
                        <span className="text-charcoal-400">Epoch:</span> {c.val}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ToolPanel>
          )}
        </>
      )}
    </div>
  );
}
