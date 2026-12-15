'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { CopyButton, DropZone, ToolPanel } from '../ToolUI';
import { formatBytes } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

interface MagicMatch {
  label: string;
  exts: string[];
  check: (bytes: Uint8Array) => boolean;
}

const MAGIC_SIGNATURES: MagicMatch[] = [
  {
    label: 'PNG Image',
    exts: ['png'],
    check: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  {
    label: 'JPEG Image',
    exts: ['jpg', 'jpeg'],
    check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    label: 'WebP Image (RIFF/WEBP)',
    exts: ['webp'],
    check: (b) =>
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
  },
  {
    label: 'GIF Image',
    exts: ['gif'],
    check: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38,
  },
  {
    label: 'PDF Document (%PDF)',
    exts: ['pdf'],
    check: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46,
  },
  {
    label: 'ZIP Archive / OOXML / APK',
    exts: ['zip', 'docx', 'xlsx', 'pptx', 'apk', 'jar'],
    check: (b) => b[0] === 0x50 && b[1] === 0x4b && (b[2] === 0x03 || b[2] === 0x05),
  },
  {
    label: 'MP4 / ISO Base Media',
    exts: ['mp4', 'm4a', 'mov'],
    check: (b) => b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70,
  },
  {
    label: 'WAV Audio (RIFF/WAVE)',
    exts: ['wav'],
    check: (b) =>
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x41 && b[10] === 0x56 && b[11] === 0x45,
  },
  {
    label: 'MP3 Audio (ID3 / Frame)',
    exts: ['mp3'],
    check: (b) => (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0),
  },
  {
    label: 'ELF Executable (Linux)',
    exts: ['elf', 'so', 'bin', ''],
    check: (b) => b[0] === 0x7f && b[1] === 0x45 && b[2] === 0x4c && b[3] === 0x46,
  },
  {
    label: 'Windows PE / EXE / DLL',
    exts: ['exe', 'dll', 'sys'],
    check: (b) => b[0] === 0x4d && b[1] === 0x5a,
  },
  {
    label: 'GZIP Archive',
    exts: ['gz', 'tgz'],
    check: (b) => b[0] === 0x1f && b[1] === 0x8b,
  },
  {
    label: 'SQLite 3 Database',
    exts: ['sqlite', 'db', 'sqlite3'],
    check: (b) => b[0] === 0x53 && b[1] === 0x51 && b[2] === 0x4c && b[3] === 0x69,
  },
];

function buildHexRows(bytes: Uint8Array) {
  const rows: { offset: string; hex: string; ascii: string }[] = [];
  const len = Math.min(256, bytes.length);
  for (let i = 0; i < len; i += 16) {
    const slice = bytes.slice(i, i + 16);
    const hex = Array.from(slice, (b) => b.toString(16).padStart(2, '0')).join(' ');
    const ascii = Array.from(slice, (b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
    rows.push({
      offset: i.toString(16).padStart(4, '0'),
      hex: hex.padEnd(47, ' '),
      ascii,
    });
  }
  return rows;
}

export default function FileInspectorTool() {
  const [info, setInfo] = useState<{
    name: string;
    size: number;
    mime: string;
    ext: string;
    detectedLabel: string;
    extMatches: boolean | null;
    sha256: string;
    hexRows: { offset: string; hex: string; ascii: string }[];
  } | null>(null);

  const { consumeTransferPayload } = useToolTransfer();

  const inspectFile = async (file: File) => {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const header = bytes.slice(0, 256);
    const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
    const match = MAGIC_SIGNATURES.find((sig) => sig.check(header));
    const extMatches = match ? match.exts.includes(ext) : null;

    const digest = await crypto.subtle.digest('SHA-256', buf);
    const sha256 = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');

    setInfo({
      name: file.name,
      size: file.size,
      mime: file.type || 'application/octet-stream',
      ext: ext || '(none)',
      detectedLabel: match ? match.label : 'Text / Unrecognized Binary',
      extMatches,
      sha256,
      hexRows: buildHexRows(header),
    });
  };

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      inspectFile(payload.files[0]);
    }
  }, [consumeTransferPayload]);

  return (
    <div className="space-y-4">
      <DropZone
        onFiles={(files) => files[0] && inspectFile(files[0])}
        title="Drop any file to inspect its magic-byte signature, Hex dump & SHA-256"
        subtitle="100% local ArrayBuffer & Web Crypto inspection"
      />

      {info && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <ToolPanel className="p-4 space-y-1">
              <div className="text-[11px] font-mono uppercase text-charcoal-500">File &amp; Size</div>
              <div className="text-sm font-bold text-charcoal-900 truncate">{info.name}</div>
              <div className="text-xs font-mono text-charcoal-600">{formatBytes(info.size)}</div>
            </ToolPanel>

            <ToolPanel className="p-4 space-y-1">
              <div className="text-[11px] font-mono uppercase text-charcoal-500">Declared Ext / MIME</div>
              <div className="text-sm font-bold font-mono text-charcoal-900">.{info.ext}</div>
              <div className="text-xs font-mono text-charcoal-600 truncate">{info.mime}</div>
            </ToolPanel>

            <ToolPanel className="p-4 space-y-1">
              <div className="text-[11px] font-mono uppercase text-charcoal-500">Magic-Byte Signature</div>
              <div className="text-sm font-bold text-terracotta-600">{info.detectedLabel}</div>
              {info.extMatches !== null && (
                <div
                  className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold ${
                    info.extMatches ? 'text-sage-700' : 'text-terracotta-700'
                  }`}
                >
                  {info.extMatches ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" /> Matches .{info.ext}
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" /> Mismatch vs .{info.ext}
                    </>
                  )}
                </div>
              )}
            </ToolPanel>

            <ToolPanel className="p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-charcoal-500">SHA-256</span>
                <CopyButton text={info.sha256} label="Copy" className="py-0.5 px-2 text-[10px]" />
              </div>
              <div className="text-[11px] font-mono font-semibold text-charcoal-900 break-all">
                {info.sha256}
              </div>
            </ToolPanel>
          </div>

          <ToolPanel className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
                First 256 Bytes — Hex &amp; ASCII Dump
              </span>
              <CopyButton
                text={info.hexRows.map((r) => `${r.offset}  ${r.hex}  |${r.ascii}|`).join('\n')}
                label="Copy Hex"
              />
            </div>

            <div className="rounded-xl bg-[#18181B] dark:bg-[#0D0C0B] text-[#FAF7F2] dark:text-[#F2ECE1] border border-transparent dark:border-[#2F2A25] p-4 overflow-x-auto font-mono text-[11px] leading-relaxed">
              {info.hexRows.map((r) => (
                <div key={r.offset} className="whitespace-pre">
                  <span className="text-[#E07A52]">{r.offset}</span>
                  {'  '}
                  <span className="text-[#FAF7F2] dark:text-[#F2ECE1]">{r.hex}</span>
                  {'  '}
                  <span className="text-[#B8C7B2] dark:text-[#88B892]">|{r.ascii}|</span>
                </div>
              ))}
            </div>
          </ToolPanel>
        </div>
      )}
    </div>
  );
}
