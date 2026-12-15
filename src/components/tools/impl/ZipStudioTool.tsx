'use client';

import React, { useState, useEffect } from 'react';
import JSZip from 'jszip';
import { Download, Archive, File as FileIcon, Trash2 } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob, formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

interface ExtractedEntry {
  name: string;
  dir: boolean;
  size: number;
  getBlob: () => Promise<Blob>;
}

export default function ZipStudioTool() {
  const [mode, setMode] = useState<'extract' | 'create'>('extract');
  const [zipName, setZipName] = useState('');
  const [entries, setEntries] = useState<ExtractedEntry[]>([]);
  const [bundleFiles, setBundleFiles] = useState<File[]>([]);
  const [archiveOutName, setArchiveOutName] = useState('studio-bundle.zip');
  const [busy, setBusy] = useState(false);

  const { consumeTransferPayload } = useToolTransfer();

  const inspectZip = async (file: File) => {
    setBusy(true);
    setZipName(file.name);
    try {
      const zip = await JSZip.loadAsync(file);
      const list: ExtractedEntry[] = [];
      zip.forEach((relPath, obj) => {
        const raw = obj as unknown as { _data?: { uncompressedSize?: number } };
        list.push({
          name: relPath,
          dir: obj.dir,
          size: raw._data?.uncompressedSize ?? 0,
          getBlob: () => obj.async('blob'),
        });
      });
      setEntries(list);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.length) {
      const first = payload.files[0];
      if (first.name.toLowerCase().endsWith('.zip') || first.type.includes('zip')) {
        setMode('extract');
        inspectZip(first);
      } else {
        setMode('create');
        setBundleFiles(payload.files);
      }
    }
  }, [consumeTransferPayload]);

  const handleBuildZip = async () => {
    if (bundleFiles.length === 0) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      bundleFiles.forEach((f) => zip.file(f.name, f));
      const blob = await zip.generateAsync({ type: 'blob' });
      const out = archiveOutName.trim().endsWith('.zip')
        ? archiveOutName.trim()
        : `${archiveOutName.trim() || 'archive'}.zip`;
      downloadBlob(blob, out);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('extract')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
              mode === 'extract'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Extract &amp; Browse ZIP
          </button>
          <button
            type="button"
            onClick={() => setMode('create')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
              mode === 'create'
                ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
            }`}
          >
            Create ZIP Archive
          </button>
        </div>
      </ToolPanel>

      {mode === 'extract' ? (
        <div className="space-y-4">
          <DropZone
            accept=".zip,application/zip,application/x-zip-compressed"
            onFiles={(files) => files[0] && inspectZip(files[0])}
            title="Drop a .zip archive to browse its file tree & extract files"
            subtitle="Read and unpacked locally via JSZip — never uploaded"
          />

          {entries.length > 0 && (
            <ToolPanel className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-charcoal-900">
                  {zipName} ({entries.filter((e) => !e.dir).length} files)
                </span>
                {busy && <span className="text-terracotta-600">Reading...</span>}
              </div>

              <div className="divide-y divide-parchment-200 rounded-xl border border-parchment-300 bg-parchment-100/80 max-h-96 overflow-y-auto">
                {entries.map((entry) => (
                  <div
                    key={entry.name}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-mono"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileIcon className="w-3.5 h-3.5 text-sage-700 shrink-0" />
                      <span className="truncate text-charcoal-900">{entry.name}</span>
                    </div>
                    {!entry.dir && (
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-charcoal-500 text-[11px]">
                          {formatBytes(entry.size)}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            const blob = await entry.getBlob();
                            const short = entry.name.split('/').pop() || 'file';
                            downloadBlob(blob, short);
                          }}
                          className="p-1.5 rounded-lg bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] transition-colors"
                          aria-label={`Download ${entry.name}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ToolPanel>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <DropZone
            multiple
            onFiles={(files) => setBundleFiles((prev) => [...prev, ...files])}
            title="Drop any local files to package into a .zip archive"
            subtitle="Zipped directly in browser RAM via JSZip"
          />

          {bundleFiles.length > 0 && (
            <ToolPanel className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  value={archiveOutName}
                  onChange={(e) => setArchiveOutName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBundleFiles([])}
                    className="px-3 py-2 rounded-xl text-xs font-mono text-charcoal-600 hover:text-terracotta-600"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleBuildZip}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors"
                  >
                    <Archive className="w-4 h-4" />
                    <span>{busy ? 'Zipping...' : `Download ZIP (${bundleFiles.length})`}</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-parchment-200 rounded-xl border border-parchment-300 bg-parchment-100/80 max-h-72 overflow-y-auto">
                {bundleFiles.map((f, i) => (
                  <div
                    key={`${f.name}-${i}`}
                    className="px-3.5 py-2 flex items-center justify-between gap-3 text-xs font-mono"
                  >
                    <span className="truncate text-charcoal-900">{f.name}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-charcoal-500">{formatBytes(f.size)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setBundleFiles((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="text-charcoal-400 hover:text-terracotta-600"
                        aria-label="Remove file"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </ToolPanel>
          )}
        </div>
      )}
    </div>
  );
}
