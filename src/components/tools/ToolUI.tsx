'use client';

import React, { useState, useRef } from 'react';
import { Check, Copy, UploadCloud } from 'lucide-react';
import { copyTextToClipboard } from '@/lib/toolUtils';
import { trackToolEvent } from '@/lib/analytics';

export function CopyButton({
  text,
  label = 'Copy Result',
  className = '',
  disabled = false,
}: {
  text: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text || disabled) return;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      if (typeof window !== 'undefined' && window.__vjActiveToolSlug) {
        trackToolEvent(window.__vjActiveToolSlug, 'copy');
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !text}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed ${
        copied
          ? 'bg-sage-700 text-parchment-50 dark:text-[#141210]'
          : 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600'
      } ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied!' : label}</span>
    </button>
  );
}

export function ToolPanel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`min-w-0 max-w-full rounded-2xl bg-parchment-50/90 border border-parchment-300 shadow-glass p-4 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function DropZone({
  onFiles,
  accept,
  multiple = false,
  title = 'Drop files here or click to browse',
  subtitle = 'Processed 100% locally in your browser',
  className = '',
}: {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (list.length > 0) {
      onFiles(multiple ? list : [list[0]]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length > 0) {
      onFiles(multiple ? list : [list[0]]);
    }
    e.target.value = '';
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all ${
        dragging
          ? 'border-terracotta-600 bg-terracotta-50/70'
          : 'border-parchment-400 bg-parchment-100/80 hover:border-sage-700 hover:bg-parchment-200/50'
      } ${className}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />
      <div className="w-11 h-11 rounded-2xl bg-parchment-200 border border-parchment-300 text-terracotta-600 flex items-center justify-center mx-auto mb-3">
        <UploadCloud className="w-5 h-5" />
      </div>
      <div className="text-sm font-semibold text-charcoal-900">{title}</div>
      <p className="text-xs font-mono text-charcoal-500 mt-1">{subtitle}</p>
    </div>
  );
}
