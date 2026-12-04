---
title: "Building 44 Zero-Backend Browser Tools with Global Paste & Tool Chaining on GitHub Pages"
date: "2026-12-03"
updatedAt: "2026-12-04"
summary: "How client-side HTML5 Canvas, pdf-lib, Web Crypto, and an in-memory ToolTransferContext eliminate backend servers, avoid SharedArrayBuffer pitfalls on static hosts, and power instant multi-tool workflows."
tags:
  - "Next.js"
  - "Web Audio"
  - "Canvas API"
  - "Architecture"
category: "Indie SaaS & Web"
featured: true
relatedTools:
  - "json-formatter"
  - "image-compressor"
  - "pdf-studio"
---

Shipping a developer and creator utility suite usually invites unnecessary backend complexity: temporary S3 buckets, cleanup cron jobs, CORS headers, rate limits, and privacy policies explaining what happens to uploaded tax invoices or JWT secrets. Yet modern browsers ship extraordinarily capable runtimes out of the box—if you respect the constraints of static hosting.

My goal for `/tools` was strict: **44 fast, privacy-first tools hosted completely on GitHub Pages (`output: 'export'`, `trailingSlash: true`) with zero backend compute**. Every JSON formatter, image compressor, OCR reader, ZIP extractor, and PDF studio runs entirely inside the visitor's tab.

## Why Static Export Changes Your Architecture

When Next.js exports static HTML/JS bundles to a CDN like GitHub Pages, you give up server routes and custom HTTP response headers. That single constraint immediately rules out popular WebAssembly builds like multi-threaded `ffmpeg.wasm` unless you wire fragile Service Worker shims.

> **Core Rule:** On GitHub Pages, never assume `crossOriginIsolated` or `SharedArrayBuffer` availability. Choose pure TypeScript/Canvas pipelines or single-threaded WASM builds that degrade predictably across desktop and mobile Safari.

Instead of fighting missing COOP/COEP headers, every tool in the suite relies on native browser APIs and pure-JS libraries:

| Workload | Browser / Static Strategy | Why It Works on Static Hosts |
| --- | --- | --- |
| Image conversion & compression | HTML5 `<canvas>` (`toBlob`) + `OffscreenCanvas` | Hardware-accelerated encoding, zero heap copy |
| PDF merge, split & rotate | `pdf-lib` pure JS byte manipulation | Works synchronously on raw `ArrayBuffer` |
| Audio trim & waveform | Web Audio API (`decodeAudioData` + `OfflineAudioContext`) | Direct PCM slicing to WAV without WASM |
| Hashing & UUIDs | `window.crypto.subtle` & `crypto.randomUUID()` | Native CSPRNG and SHA-256/512 acceleration |

## Eliminating Re-Uploads with `ToolTransferContext`

Traditional single-purpose web tools trap users in an annoying loop: open Compressor → export PNG → navigate to Image Converter → re-open OS file picker → upload again.

To break that loop without persisting sensitive user payloads to disk or external servers, I built `ToolTransferContext`—a tiny React context mounted above Next.js App Router transitions. Because `Link` navigation in a static Next.js app preserves mounted client providers, an in-memory `File[]` or raw text string survives route changes seamlessly.

```ts
export type DetectedKind =
  | 'json'
  | 'yaml'
  | 'csv'
  | 'jwt'
  | 'sql'
  | 'image'
  | 'pdf'
  | 'audio'
  | 'zip'
  | 'text';

export interface TransferPayload {
  type: 'file' | 'text';
  files?: File[];
  text?: string;
  detectedKind: DetectedKind;
  sourceSlug?: string;
  timestamp: number;
}
```

When you drop a `.png` file anywhere on `/tools/`, or copy a JSON string and press `Ctrl+V` inside the `/tools/` shell, a lightweight content inspector classifies the payload in less than two milliseconds:

```ts
export function detectTextPayload(raw: string): {
  kind: DetectedKind;
  suggestedSlugs: string[];
} {
  const trimmed = raw.trim();
  if (/^eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\./.test(trimmed)) {
    return { kind: 'jwt', suggestedSlugs: ['jwt-decoder', 'base64'] };
  }
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      JSON.parse(trimmed);
      return {
        kind: 'json',
        suggestedSlugs: ['json-formatter', 'json-to-csharp-ts', 'yaml-json'],
      };
    } catch {
      return { kind: 'text', suggestedSlugs: ['json-formatter', 'text-diff'] };
    }
  }
  return { kind: 'text', suggestedSlugs: ['word-counter', 'case-converter'] };
}
```

Notice the user experience payoff: once a tool reads `consumeTransferPayload()` inside its mount `useEffect`, the input state hydrates immediately—no double file dialogs, no network round-trip, and memory clears cleanly once consumed.

## Chaining Tools Inside a Single Output Toolbar

Even better than global drag-and-drop is **explicit tool chaining**. When `/tools/image-compressor` finishes shrinking a 4 MB screenshot down to 190 KB, exporting shouldn't force the user back to the directory.

Each studio tool wraps its processed `Blob` in a clean `File` object and renders a **"Send Output To →"** action bar:

```ts
const handleHandoff = (targetSlug: string, blob: Blob, filename: string) => {
  const nextFile = new File([blob], filename, { type: blob.type });
  setTransferPayload({
    type: 'file',
    files: [nextFile],
    detectedKind: 'image',
    sourceSlug: 'image-compressor',
    timestamp: Date.now(),
  });
  router.push(`/tools/${targetSlug}/`);
};
```

In a single click, that compressed image lands inside `/tools/images-to-pdf/` or `/tools/play-store-graphic/` ready for framing. Similarly, formatted JSON flows straight into `/tools/json-to-csharp-ts/` to emit production DTOs.

### Handling Large Binary Objects Safely

One subtle bug when passing `Blob` URLs between browser components is leaking memory via unreleased `URL.createObjectURL()` handles. Two rules keep long sessions lean on mobile devices:

1. Store actual `File` references (or bounded slices) inside `ToolTransferContext` rather than `blob:` string URLs, letting each mounted tool own its own object URL lifecycle cleanly inside `useEffect` cleanup (`URL.revokeObjectURL`).
2. Keep `localStorage` history strictly to metadata (filename, byte size, category badge, and timestamp), never raw multi-megabyte binary payloads that would blow the 5 MB quota.

## Lessons from Shipping 44 Tools on Static Hosting

Building without a backend forces disciplined engineering: strict client bundle budgets, lazy dynamic imports for heavy parsers like `tesseract.js`, deterministic cleanup of WebGL/Audio contexts on unmount, and crisp mobile layouts where `<pre>` outputs and dropzones never stretch past `100vw`. The result is an asset bundle that serves globally at CDN speed with \$0/month runtime cost and complete user privacy by design.
