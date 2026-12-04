export interface ToolSuggestion {
  slug: string;
  title: string;
  reason: string;
}

export interface DetectionResult {
  detectedKind: string;
  summary: string;
  suggestions: ToolSuggestion[];
}

export function detectFilesContent(files: File[]): DetectionResult {
  if (files.length === 0) {
    return { detectedKind: 'Empty', summary: 'No files selected', suggestions: [] };
  }

  const first = files[0];
  const name = first.name.toLowerCase();
  const mime = (first.type || '').toLowerCase();
  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
  const sizeStr =
    totalBytes < 1024
      ? `${totalBytes} B`
      : totalBytes < 1048576
      ? `${(totalBytes / 1024).toFixed(1)} KB`
      : `${(totalBytes / 1048576).toFixed(2)} MB`;

  const countLabel =
    files.length === 1 ? first.name : `${files.length} files`;

  if (mime === 'image/svg+xml' || name.endsWith('.svg')) {
    return {
      detectedKind: 'SVG Vector',
      summary: `Detected: ${countLabel} (${sizeStr})`,
      suggestions: [
        { slug: 'svg-optimizer', title: 'SVG Optimizer', reason: 'Minify paths & export JSX' },
        { slug: 'image-converter', title: 'Image Converter', reason: 'Rasterize to PNG / WebP' },
        { slug: 'file-inspector', title: 'File Inspector', reason: 'Inspect bytes & SHA-256' },
      ],
    };
  }

  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|avif)$/.test(name)) {
    return {
      detectedKind: files.length > 1 ? 'Image Batch' : 'Image',
      summary: `Detected: ${files.length} ${files.length === 1 ? 'image' : 'images'} (${sizeStr})`,
      suggestions: [
        { slug: 'image-compressor', title: 'Image Compressor', reason: 'Resize & shrink file size' },
        { slug: 'image-converter', title: 'Image Converter', reason: 'Convert PNG / JPG / WebP' },
        { slug: 'image-metadata', title: 'EXIF Metadata Stripper', reason: 'Inspect & strip camera/GPS EXIF' },
        { slug: 'social-image-studio', title: 'Social Image Studio', reason: 'Fit Instagram / YT / OG frames' },
        { slug: 'ocr-image-to-text', title: 'OCR Image-to-Text', reason: 'Extract text offline' },
        { slug: 'images-to-pdf', title: 'Images to PDF', reason: 'Merge into a PDF document' },
      ],
    };
  }

  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    return {
      detectedKind: 'PDF Document',
      summary: `Detected: ${countLabel} (${sizeStr})`,
      suggestions: [
        { slug: 'pdf-studio', title: 'PDF Studio & Organizer', reason: 'Reorder, rotate, watermark & sign' },
        { slug: 'pdf-splitter', title: 'PDF Splitter', reason: 'Extract page ranges locally' },
        { slug: 'file-inspector', title: 'File Inspector', reason: 'Verify magic bytes & SHA-256' },
      ],
    };
  }

  if (mime === 'text/csv' || name.endsWith('.csv')) {
    return {
      detectedKind: 'CSV Dataset',
      summary: `Detected: ${countLabel} (${sizeStr})`,
      suggestions: [
        { slug: 'csv-studio', title: 'CSV Studio', reason: 'Filter, profile, clean & chart' },
        { slug: 'list-to-sql', title: 'List to SQL / JSON', reason: 'Convert to SQL IN or INSERT' },
        { slug: 'file-inspector', title: 'File Inspector', reason: 'Inspect bytes & checksum' },
      ],
    };
  }

  if (mime === 'application/json' || name.endsWith('.json')) {
    return {
      detectedKind: 'JSON File',
      summary: `Detected: ${countLabel} (${sizeStr})`,
      suggestions: [
        { slug: 'json-formatter', title: 'JSON Formatter', reason: 'Prettify, validate & tree view' },
        { slug: 'json-to-csharp-ts', title: 'JSON to C# / TypeScript', reason: 'Generate POCOs & interfaces' },
        { slug: 'yaml-json', title: 'YAML ⇄ JSON', reason: 'Convert JSON to YAML' },
      ],
    };
  }

  if (mime === 'application/zip' || mime === 'application/x-zip-compressed' || name.endsWith('.zip')) {
    return {
      detectedKind: 'ZIP Archive',
      summary: `Detected: ${countLabel} (${sizeStr})`,
      suggestions: [
        { slug: 'zip-studio', title: 'ZIP Archive Explorer', reason: 'Browse & extract files locally' },
        { slug: 'file-inspector', title: 'File Inspector', reason: 'Inspect header bytes & SHA-256' },
      ],
    };
  }

  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)$/.test(name)) {
    return {
      detectedKind: 'Audio File',
      summary: `Detected: ${countLabel} (${sizeStr})`,
      suggestions: [
        { slug: 'audio-trimmer', title: 'Audio Trimmer', reason: 'Cut waveform & export WAV' },
        { slug: 'file-inspector', title: 'File Inspector', reason: 'Inspect magic bytes & SHA-256' },
      ],
    };
  }

  if (mime.startsWith('video/') || /\.(mp4|webm|mov|mkv)$/.test(name)) {
    return {
      detectedKind: 'Video File',
      summary: `Detected: ${countLabel} (${sizeStr})`,
      suggestions: [
        { slug: 'video-frames', title: 'Video Frame Extractor', reason: 'Capture PNG frames & thumbnail grid' },
        { slug: 'file-inspector', title: 'File Inspector', reason: 'Inspect magic bytes & SHA-256' },
      ],
    };
  }

  return {
    detectedKind: 'Binary / Generic File',
    summary: `Detected: ${countLabel} (${sizeStr})`,
    suggestions: [
      { slug: 'file-inspector', title: 'File Inspector', reason: 'Magic bytes, Hex dump & SHA-256' },
      { slug: 'hash-generator', title: 'Hash Generator', reason: 'Compute SHA-1 / SHA-256 / SHA-512' },
      { slug: 'zip-studio', title: 'ZIP Studio', reason: 'Package files into a .zip archive' },
      { slug: 'base64', title: 'Base64 Data URI', reason: 'Encode file as Base64 URI' },
    ],
  };
}

export function detectTextContent(rawText: string): DetectionResult {
  const trimmed = rawText.trim();
  const charSummary = `${rawText.length.toLocaleString()} chars`;

  // 1. JWT: starts with eyJ and has 2 dots
  if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(trimmed)) {
    return {
      detectedKind: 'JWT Token',
      summary: `Detected: JWT Token (${charSummary})`,
      suggestions: [
        { slug: 'jwt-decoder', title: 'JWT Decoder', reason: 'Decode header, payload & IST exp' },
        { slug: 'base64', title: 'Base64 Studio', reason: 'Inspect raw Base64 segments' },
      ],
    };
  }

  // 2. Valid JSON
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed);
      return {
        detectedKind: 'JSON Payload',
        summary: `Detected: Valid JSON (${charSummary})`,
        suggestions: [
          { slug: 'json-formatter', title: 'JSON Formatter', reason: 'Format, minify & inspect tree' },
          { slug: 'json-to-csharp-ts', title: 'JSON to C# / TypeScript', reason: 'Generate C# POCOs & TS types' },
          { slug: 'yaml-json', title: 'YAML ⇄ JSON', reason: 'Convert to YAML' },
        ],
      };
    } catch {
      // fall through
    }
  }

  // 3. SVG markup
  if (trimmed.toLowerCase().startsWith('<svg') || /^<\?xml[\s\S]*<svg/i.test(trimmed)) {
    return {
      detectedKind: 'SVG Markup',
      summary: `Detected: SVG Vector Markup (${charSummary})`,
      suggestions: [
        { slug: 'svg-optimizer', title: 'SVG Optimizer', reason: 'Clean, minify & convert to JSX' },
      ],
    };
  }

  // 4. 10-digit or 13-digit Unix timestamp
  if (/^\d{10}$/.test(trimmed) || /^\d{13}$/.test(trimmed)) {
    return {
      detectedKind: 'Unix Timestamp',
      summary: `Detected: ${trimmed.length}-digit Epoch Timestamp`,
      suggestions: [
        { slug: 'timestamp-converter', title: 'Timestamp Converter', reason: 'Convert to IST & UTC date' },
      ],
    };
  }

  // 5. 5-part Cron expression
  const cronParts = trimmed.split(/\s+/);
  if (
    cronParts.length === 5 &&
    cronParts.every((p) => /^[\d*\/,\-A-Za-z]+$/.test(p)) &&
    cronParts.some((p) => /[\*\/\-]/.test(p) || /^\d+$/.test(p))
  ) {
    return {
      detectedKind: 'Cron Expression',
      summary: `Detected: 5-field Cron ("${trimmed}")`,
      suggestions: [
        { slug: 'cron-parser', title: 'Cron Expression Parser', reason: 'Explain & show next 10 IST runs' },
      ],
    };
  }

  // 6. Hex / RGB / HSL color string
  if (
    /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(trimmed) ||
    /^rgba?\(\s*\d+/i.test(trimmed) ||
    /^hsla?\(\s*\d+/i.test(trimmed)
  ) {
    return {
      detectedKind: 'Color Value',
      summary: `Detected: Color (${trimmed})`,
      suggestions: [
        { slug: 'css-design-studio', title: 'CSS Design Studio', reason: 'Test contrast, shadows & gradients' },
        { slug: 'color-palette', title: 'Color Palette', reason: 'Generate Tailwind shades & tints' },
      ],
    };
  }

  // 7. HTTP(S) URL
  if (/^https?:\/\/[^\s]+$/i.test(trimmed)) {
    return {
      detectedKind: 'URL',
      summary: `Detected: Web URL (${charSummary})`,
      suggestions: [
        { slug: 'qr-generator', title: 'QR Code Generator', reason: 'Generate QR with optional logo' },
        { slug: 'url-encoder', title: 'URL Encoder & Parser', reason: 'Edit query parameters visually' },
      ],
    };
  }

  // 8. Long Base64 string
  if (
    trimmed.length >= 24 &&
    !trimmed.includes(' ') &&
    /^(?:data:[^;]+;base64,)?[A-Za-z0-9+/]+={0,2}$/.test(trimmed) &&
    (trimmed.startsWith('data:') || trimmed.length % 4 === 0)
  ) {
    return {
      detectedKind: 'Base64 String',
      summary: `Detected: Base64 Payload (${charSummary})`,
      suggestions: [
        { slug: 'base64', title: 'Base64 Encoder/Decoder', reason: 'Decode UTF-8 text or Data URI' },
        { slug: 'hash-generator', title: 'Hash Generator', reason: 'Compute SHA digests' },
      ],
    };
  }

  // 9. Multi-line CSV-like text
  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  if (lines.length >= 2 && lines.every((l) => l.includes(','))) {
    return {
      detectedKind: 'CSV / Delimited Data',
      summary: `Detected: ${lines.length} CSV-like lines`,
      suggestions: [
        { slug: 'csv-studio', title: 'CSV Studio', reason: 'Interactive table, profiler & chart' },
        { slug: 'list-to-sql', title: 'List to SQL / JSON', reason: 'Format SQL IN / INSERT clauses' },
      ],
    };
  }

  // 10. Plain text fallback
  return {
    detectedKind: 'Plain Text',
    summary: `Detected: Text (${charSummary})`,
    suggestions: [
      { slug: 'word-counter', title: 'Word Counter', reason: 'Word count & keyword density' },
      { slug: 'case-converter', title: 'Case Converter', reason: 'camelCase, snake_case & Title Case' },
      { slug: 'text-diff', title: 'Text Diff', reason: 'Compare against modified text' },
      { slug: 'markdown-preview', title: 'Markdown Preview', reason: 'Render GFM & export HTML' },
      { slug: 'hash-generator', title: 'Hash Generator', reason: 'Compute SHA-256 / SHA-512' },
    ],
  };
}
