'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

export interface TransferPayload {
  type: 'file' | 'text';
  files?: File[];
  text?: string;
  detectedKind: string;
  timestamp: number;
}

export interface RecentLocalFile {
  id: string;
  name: string;
  size: number;
  type: string;
  thumbnailDataUrl?: string;
  addedAt: number;
}

interface ToolTransferContextType {
  transferPayload: TransferPayload | null;
  setTransferPayload: (payload: TransferPayload | null) => void;
  consumeTransferPayload: () => TransferPayload | null;
  recentFiles: RecentLocalFile[];
  addRecentFiles: (files: File[]) => void;
  clearRecentFiles: () => void;
}

const RECENT_FILES_KEY = 'vj_tools_recent_files_v1';
const MAX_RECENT_FILES = 5;

const ToolTransferContext = createContext<ToolTransferContextType | undefined>(undefined);

async function makeTinyThumbnail(file: File): Promise<string | undefined> {
  if (!file.type.startsWith('image/')) return undefined;
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        const scale = Math.max(48 / img.naturalWidth, 48 / img.naturalHeight);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        ctx.drawImage(img, (48 - w) / 2, (48 - h) / 2, w, h);
        resolve(canvas.toDataURL('image/webp', 0.65));
      } catch {
        resolve(undefined);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(undefined);
    };
    img.src = url;
  });
}

export function ToolTransferProvider({ children }: { children: React.ReactNode }) {
  const [transferPayload, setTransferPayloadState] = useState<TransferPayload | null>(null);
  const payloadRef = useRef<TransferPayload | null>(null);
  const [recentFiles, setRecentFiles] = useState<RecentLocalFile[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_FILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setRecentFiles(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const setTransferPayload = useCallback((payload: TransferPayload | null) => {
    payloadRef.current = payload;
    setTransferPayloadState(payload);
  }, []);

  const consumeTransferPayload = useCallback((): TransferPayload | null => {
    const current = payloadRef.current;
    if (!current) return null;
    // Clear asynchronously after mount ticks so React 18 StrictMode double-effects still receive it cleanly
    window.setTimeout(() => {
      if (payloadRef.current === current) {
        payloadRef.current = null;
        setTransferPayloadState(null);
      }
    }, 150);
    return current;
  }, []);

  const addRecentFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const entries: RecentLocalFile[] = await Promise.all(
      files.slice(0, MAX_RECENT_FILES).map(async (f) => ({
        id: `${f.name}-${f.size}-${Date.now()}-${Math.random()}`,
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        thumbnailDataUrl: await makeTinyThumbnail(f),
        addedAt: Date.now(),
      }))
    );

    setRecentFiles((prev) => {
      const deduped = prev.filter((p) => !entries.some((e) => e.name === p.name && e.size === p.size));
      const updated = [...entries, ...deduped].slice(0, MAX_RECENT_FILES);
      try {
        localStorage.setItem(RECENT_FILES_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      return updated;
    });
  }, []);

  const clearRecentFiles = useCallback(() => {
    setRecentFiles([]);
    try {
      localStorage.removeItem(RECENT_FILES_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <ToolTransferContext.Provider
      value={{
        transferPayload,
        setTransferPayload,
        consumeTransferPayload,
        recentFiles,
        addRecentFiles,
        clearRecentFiles,
      }}
    >
      {children}
    </ToolTransferContext.Provider>
  );
}

export function useToolTransfer() {
  const ctx = useContext(ToolTransferContext);
  if (!ctx) {
    throw new Error('useToolTransfer must be used within ToolTransferProvider');
  }
  return ctx;
}
