export type ToolCategoryId = 'developer' | 'image' | 'pdf' | 'finance' | 'media';

export interface ToolCategoryMeta {
  id: ToolCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ToolDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  category: ToolCategoryId;
  keywords: string[];
  iconName:
    | 'Braces'
    | 'KeyRound'
    | 'Fingerprint'
    | 'Binary'
    | 'GitCompare'
    | 'Regex'
    | 'ShieldCheck'
    | 'Link2'
    | 'Code2'
    | 'Image'
    | 'Minimize2'
    | 'Smartphone'
    | 'QrCode'
    | 'PenTool'
    | 'Palette'
    | 'FileImage'
    | 'Scissors'
    | 'FileText'
    | 'CaseSensitive'
    | 'AlignLeft'
    | 'Lock'
    | 'TrendingUp'
    | 'LineChart'
    | 'Clock'
    | 'FileCode2'
    | 'MonitorSmartphone'
    | 'Ruler'
    | 'Database'
    | 'CalendarClock'
    | 'Calculator'
    | 'Layers'
    | 'ScanText'
    | 'Languages'
    | 'AudioWaveform'
    | 'Table2'
    | 'FileStack'
    | 'Camera'
    | 'Frame'
    | 'FolderArchive'
    | 'Film'
    | 'ArrowLeftRight'
    | 'Sparkles'
    | 'Receipt'
    | 'FileSearch';
  badge?: string;
}

export const TOOL_CATEGORIES: ToolCategoryMeta[] = [
  {
    id: 'developer',
    label: 'Developer',
    shortLabel: 'Dev & Data',
    description: 'JSON, C#/TS, JWT, UUID, RegEx, Diff, SQL, Cron & Formatters',
  },
  {
    id: 'image',
    label: 'Image & Design',
    shortLabel: 'Image & SVG',
    description: 'Canvas Converter, Compressor, Play Store Graphics, DP, QR & SVG',
  },
  {
    id: 'pdf',
    label: 'PDF & Docs',
    shortLabel: 'PDF & Docs',
    description: 'Local PDF Merge/Split, GFM Markdown, Case, Word Count & Passwords',
  },
  {
    id: 'finance',
    label: 'Finance & Math',
    shortLabel: 'Finance',
    description: 'Swing Trade P&L, Position Sizing, Stock Average, SIP & IST Epoch',
  },
  {
    id: 'media',
    label: 'Text & Media',
    shortLabel: 'Text & Media',
    description: 'Offline OCR Image-to-Text, Manglish-to-Malayalam & Audio Trimmer',
  },
];

export const TOOLS_REGISTRY: ToolDefinition[] = [
  // Category A: Developer & Data Tools
  {
    slug: 'json-formatter',
    title: 'JSON Formatter & Validator',
    shortTitle: 'JSON Formatter',
    description: 'Format, minify, validate with line-level error hints, and inspect JSON trees.',
    seoTitle: 'JSON Formatter, Validator & Tree Viewer — Client-Side Tool',
    seoDescription:
      'Format, prettify (2 or 4 spaces), minify, and validate JSON with line-level syntax errors and collapsible tree view—100% offline in your browser.',
    category: 'developer',
    keywords: ['json', 'format', 'prettify', 'minify', 'validate', 'lint', 'tree', 'parse'],
    iconName: 'Braces',
    badge: 'Tree View',
  },
  {
    slug: 'jwt-decoder',
    title: 'JWT Decoder & Inspector',
    shortTitle: 'JWT Decoder',
    description: 'Decode JWT headers, payloads, and exp/iat timestamps in IST & UTC offline.',
    seoTitle: 'Offline JWT Decoder & Timestamp Inspector — Client-Side Tool',
    seoDescription:
      'Decode JSON Web Tokens (Header, Payload, Signature) and inspect exp/iat/nbf timestamps in local IST and UTC without sending tokens over the network.',
    category: 'developer',
    keywords: ['jwt', 'token', 'decode', 'auth', 'bearer', 'header', 'payload', 'exp', 'ist'],
    iconName: 'KeyRound',
    badge: 'Offline Safe',
  },
  {
    slug: 'uuid-generator',
    title: 'Bulk UUID / GUID Generator',
    shortTitle: 'UUID Generator',
    description: 'Generate bulk v4 UUIDs with uppercase, hyphen, and C# brace {} toggles.',
    seoTitle: 'Bulk UUID v4 & C# GUID Generator — Client-Side Tool',
    seoDescription:
      'Generate cryptographically random v4 UUIDs and GUIDs in bulk with uppercase, hyphen removal, and C# {braces} formatting options.',
    category: 'developer',
    keywords: ['uuid', 'guid', 'v4', 'id', 'csharp', 'bulk', 'random', 'braces'],
    iconName: 'Fingerprint',
  },
  {
    slug: 'base64',
    title: 'Base64 & Data URI Studio',
    shortTitle: 'Base64 Encoder',
    description: 'Encode/decode UTF-8 text and convert images or files into Base64 Data URIs.',
    seoTitle: 'Base64 Text & File Data URI Encoder/Decoder — Client-Side Tool',
    seoDescription:
      'Encode and decode UTF-8 Base64 strings or convert local images and files directly into copy-ready Base64 Data URIs in your browser.',
    category: 'developer',
    keywords: ['base64', 'encode', 'decode', 'data uri', 'image', 'file', 'utf8'],
    iconName: 'Binary',
  },
  {
    slug: 'text-diff',
    title: 'Visual Text & Code Diff',
    shortTitle: 'Text Diff',
    description: 'Compare original vs. modified text side-by-side or inline with line highlights.',
    seoTitle: 'Side-by-Side & Inline Text Diff Checker — Client-Side Tool',
    seoDescription:
      'Compare two blocks of text or code side-by-side or inline with instant additions, deletions, and line-level diff statistics in your browser.',
    category: 'developer',
    keywords: ['diff', 'compare', 'merge', 'side by side', 'inline', 'changes', 'git'],
    iconName: 'GitCompare',
  },
  {
    slug: 'regex-tester',
    title: 'JavaScript RegEx Tester',
    shortTitle: 'RegEx Tester',
    description: 'Test patterns live with match highlights, capture groups, and Indian presets.',
    seoTitle: 'Live JavaScript RegEx Tester & Presets — Client-Side Tool',
    seoDescription:
      'Test JavaScript regular expressions with live match highlighting, capture group breakdown, flags (g/i/m), and Email, Indian Mobile, PAN, and URL presets.',
    category: 'developer',
    keywords: ['regex', 'regexp', 'pattern', 'match', 'capture', 'pan', 'mobile', 'email'],
    iconName: 'Regex',
    badge: 'Presets',
  },
  {
    slug: 'hash-generator',
    title: 'Web Crypto Hash Generator',
    shortTitle: 'Hash Generator',
    description: 'Compute SHA-1, SHA-256, SHA-384, and SHA-512 hashes for text or dropped files.',
    seoTitle: 'SHA-1, SHA-256, SHA-384 & SHA-512 Hash Generator — Client-Side Tool',
    seoDescription:
      'Generate cryptographic SHA-1, SHA-256, SHA-384, and SHA-512 checksums from text or local files using the native Web Crypto API.',
    category: 'developer',
    keywords: ['hash', 'sha256', 'sha512', 'sha1', 'sha384', 'checksum', 'crypto', 'digest'],
    iconName: 'ShieldCheck',
  },
  {
    slug: 'url-encoder',
    title: 'URL Encoder & Query Parser',
    shortTitle: 'URL Encoder',
    description: 'Encode/decode URLs and edit query parameters in an interactive key-value table.',
    seoTitle: 'URL Encoder, Decoder & Query Parameter Editor — Client-Side Tool',
    seoDescription:
      'Encode or decode URL components and inspect, add, edit, or delete query string parameters in a live key-value table.',
    category: 'developer',
    keywords: ['url', 'uri', 'encode', 'decode', 'query', 'params', 'searchparams', 'percent'],
    iconName: 'Link2',
  },
  {
    slug: 'code-formatter',
    title: 'HTML, CSS & SQL Formatter',
    shortTitle: 'Code Formatter',
    description: 'Format and minify HTML markup, CSS stylesheets, and SQL queries locally.',
    seoTitle: 'HTML, CSS & SQL Formatter and Minifier — Client-Side Tool',
    seoDescription:
      'Beautify or minify HTML, CSS, and SQL queries cleanly inside your browser with zero server calls.',
    category: 'developer',
    keywords: ['html', 'css', 'sql', 'format', 'beautify', 'minify', 'query', 'pretty'],
    iconName: 'Code2',
  },

  // Category B: Image, App Asset & SVG Tools
  {
    slug: 'image-converter',
    title: 'Batch Image Format Converter',
    shortTitle: 'Image Converter',
    description: 'Convert batches between PNG, JPG, and WebP via Canvas with size comparison.',
    seoTitle: 'Batch PNG, JPG & WebP Image Converter — Client-Side Tool',
    seoDescription:
      'Drag and drop images to batch convert between PNG, JPG, and WebP locally using HTML5 Canvas with quality control and size savings.',
    category: 'image',
    keywords: ['webp', 'png', 'jpg', 'jpeg', 'convert', 'batch', 'image', 'canvas'],
    iconName: 'Image',
    badge: 'Batch',
  },
  {
    slug: 'image-compressor',
    title: 'Image Compressor & Resizer',
    shortTitle: 'Image Compressor',
    description: 'Compress and resize images by scale % or max dimensions with live preview.',
    seoTitle: 'Client-Side Image Compressor & Resizer — Free Browser Tool',
    seoDescription:
      'Shrink and resize PNG, JPG, and WebP images locally by percentage or max width/height with instant visual quality and byte comparison.',
    category: 'image',
    keywords: ['compress', 'resize', 'optimize', 'shrink', 'dimensions', 'quality', 'image'],
    iconName: 'Minimize2',
  },
  {
    slug: 'app-icon-generator',
    title: 'App Icon & Favicon ZIP Studio',
    shortTitle: 'App Icon Generator',
    description: 'Turn one 1024px logo into Android, iOS & Web Favicon sizes packed in a ZIP.',
    seoTitle: 'Android, iOS & Web Favicon App Icon Generator — Client-Side Tool',
    seoDescription:
      'Upload a 1024x1024 logo to generate Android (mdpi-xxxhdpi), iOS AppIcon, and Web Favicon PNGs packaged into a single downloadable ZIP.',
    category: 'image',
    keywords: ['icon', 'favicon', 'android', 'ios', 'zip', 'mdpi', 'xxxhdpi', 'pwa', '1024'],
    iconName: 'Smartphone',
    badge: 'ZIP Export',
  },
  {
    slug: 'qr-generator',
    title: 'Custom QR & UPI Code Studio',
    shortTitle: 'QR Generator',
    description: 'Create QR codes for URLs, Wi-Fi & UPI with colors and center logo upload.',
    seoTitle: 'Custom QR Code Generator with UPI, Wi-Fi & Center Logo — Client-Side',
    seoDescription:
      'Generate custom QR codes for URLs, plain text, Wi-Fi credentials, and UPI payments with color pickers, error correction, center logo overlay, and PNG/SVG export.',
    category: 'image',
    keywords: ['qr', 'qrcode', 'upi', 'wifi', 'logo', 'svg', 'png', 'payment'],
    iconName: 'QrCode',
    badge: 'UPI + Logo',
  },
  {
    slug: 'svg-optimizer',
    title: 'SVG Optimizer & JSX Converter',
    shortTitle: 'SVG Optimizer',
    description: 'Strip metadata/comments, minify SVG paths, preview live, and export clean JSX.',
    seoTitle: 'SVG Optimizer, Minifier & React JSX Converter — Client-Side Tool',
    seoDescription:
      'Clean and minify raw SVG markup by stripping editor metadata and comments, inspect live rendering, and copy clean SVG or React JSX.',
    category: 'image',
    keywords: ['svg', 'optimize', 'minify', 'jsx', 'react', 'vector', 'clean'],
    iconName: 'PenTool',
  },
  {
    slug: 'color-palette',
    title: 'Image Color Palette Extractor',
    shortTitle: 'Color Palette',
    description: 'Extract dominant Hex/RGB/Tailwind palettes from images or generate hex shades.',
    seoTitle: 'Image Color Extractor & Tailwind Shade Generator — Client-Side Tool',
    seoDescription:
      'Extract dominant color palettes from any uploaded image with Hex, RGB, and Tailwind-style stops, or generate harmonious tints and shades from any hex color.',
    category: 'image',
    keywords: ['color', 'palette', 'hex', 'rgb', 'tailwind', 'shades', 'extract', 'swatch'],
    iconName: 'Palette',
  },

  // Category C: PDF & Document Utilities
  {
    slug: 'images-to-pdf',
    title: 'Images to PDF Merger',
    shortTitle: 'Images to PDF',
    description: 'Reorder JPG/PNG images, choose A4 or Fit page size & margins, and merge to PDF.',
    seoTitle: 'JPG & PNG Images to PDF Merger — 100% Private Browser Tool',
    seoDescription:
      'Combine and reorder multiple JPG or PNG images into a single PDF document with A4 or Fit-to-Image sizing and custom margins locally via pdf-lib.',
    category: 'pdf',
    keywords: ['pdf', 'merge', 'images', 'jpg', 'png', 'a4', 'document', 'combine'],
    iconName: 'FileImage',
    badge: 'No Upload',
  },
  {
    slug: 'pdf-splitter',
    title: 'Local PDF Page Extractor',
    shortTitle: 'PDF Splitter',
    description: 'Inspect page count and extract specific page ranges (e.g. 1-3, 5) into a new PDF.',
    seoTitle: 'Private PDF Page Splitter & Extractor — Client-Side Tool',
    seoDescription:
      'Load a PDF completely offline, check total pages, and extract custom page ranges like 1-3, 5 into a clean new PDF without uploading files.',
    category: 'pdf',
    keywords: ['pdf', 'split', 'extract', 'pages', 'range', 'trim', 'cut'],
    iconName: 'Scissors',
    badge: 'No Upload',
  },
  {
    slug: 'markdown-preview',
    title: 'GFM Markdown Live Studio',
    shortTitle: 'Markdown Preview',
    description: 'Split-pane GitHub-flavored Markdown editor with stats and HTML/MD export.',
    seoTitle: 'Live GitHub-Flavored Markdown Editor & HTML Exporter',
    seoDescription:
      'Write GitHub-flavored Markdown with real-time split-pane preview, reading-time metrics, and instant HTML or Markdown file export.',
    category: 'pdf',
    keywords: ['markdown', 'md', 'gfm', 'preview', 'html', 'editor', 'readme', 'export'],
    iconName: 'FileText',
  },
  {
    slug: 'case-converter',
    title: 'Developer Case Converter',
    shortTitle: 'Case Converter',
    description: 'Transform text across camelCase, PascalCase, snake_case, kebab-case & Title Case.',
    seoTitle: 'camelCase, snake_case & Title Case Text Converter — Client-Side',
    seoDescription:
      'Instantly convert identifiers or prose between camelCase, PascalCase, snake_case, kebab-case, UPPERCASE, lowercase, and Title Case.',
    category: 'pdf',
    keywords: ['case', 'camel', 'pascal', 'snake', 'kebab', 'title', 'upper', 'lower'],
    iconName: 'CaseSensitive',
  },
  {
    slug: 'word-counter',
    title: 'Word Counter & Keyword Density',
    shortTitle: 'Word Counter',
    description: 'Track words, characters, sentences, reading time, and top keyword density.',
    seoTitle: 'Real-Time Word Counter, Reading Time & Keyword Density Tool',
    seoDescription:
      'Count characters, words, sentences, paragraphs, estimated reading and speaking times, plus top keyword frequency in real time.',
    category: 'pdf',
    keywords: ['word', 'counter', 'character', 'reading time', 'density', 'seo', 'text'],
    iconName: 'AlignLeft',
  },
  {
    slug: 'password-generator',
    title: 'Crypto Password & Passphrase Lab',
    shortTitle: 'Password Generator',
    description: 'Generate CSPRNG passwords & Diceware-style passphrases with entropy metrics.',
    seoTitle: 'Cryptographic Password & Passphrase Generator — Client-Side',
    seoDescription:
      'Generate secure random passwords and memorable passphrases offline using crypto.getRandomValues with real-time entropy bit strength.',
    category: 'pdf',
    keywords: ['password', 'passphrase', 'entropy', 'security', 'random', 'crypto', 'pin'],
    iconName: 'Lock',
  },

  // Category D: Finance & Quick Calculators
  {
    slug: 'swing-trade-calculator',
    title: 'Indian Swing Trade P&L Calculator',
    shortTitle: 'Swing Trade Calc',
    description: 'Estimate gross P&L, STT/exchange/DP charges & STCG tax impact in INR (₹).',
    seoTitle: 'Indian Equity Swing Trade P&L, Brokerage & STCG Calculator (INR)',
    seoDescription:
      'Calculate Indian equity delivery swing trade profit/loss, STT, exchange transaction fees, SEBI/stamp/DP charges, and estimated 20% STCG tax in INR.',
    category: 'finance',
    keywords: ['swing', 'trade', 'stock', 'indian', 'inr', 'stt', 'stcg', 'zerodha', 'pnl', 'equity'],
    iconName: 'TrendingUp',
    badge: 'INR (₹)',
  },
  {
    slug: 'sip-calculator',
    title: 'SIP & Lumpsum Wealth Calculator',
    shortTitle: 'SIP Calculator',
    description: 'Model SIP & lumpsum compounding with year-by-year breakdown charts in INR (₹).',
    seoTitle: 'Mutual Fund SIP & Lumpsum Compounding Calculator (INR)',
    seoDescription:
      'Interactive Indian SIP and lumpsum wealth calculator with inflation/step-up insights and a visual year-by-year invested vs. gains breakdown in INR.',
    category: 'finance',
    keywords: ['sip', 'lumpsum', 'mutual fund', 'compound', 'wealth', 'inr', 'cagr', 'calculator'],
    iconName: 'LineChart',
    badge: 'INR (₹)',
  },
  {
    slug: 'timestamp-converter',
    title: 'Epoch & IST/UTC Timestamp Studio',
    shortTitle: 'Timestamp Converter',
    description: 'Convert Unix seconds/milliseconds to IST & UTC human dates and back.',
    seoTitle: 'Unix Epoch Timestamp to IST & UTC Date Converter — Client-Side',
    seoDescription:
      'Convert Unix Epoch timestamps in seconds or milliseconds to human-readable IST (Asia/Kolkata) and UTC dates, or convert dates back to Epoch.',
    category: 'finance',
    keywords: ['timestamp', 'epoch', 'unix', 'ist', 'utc', 'date', 'time', 'milliseconds'],
    iconName: 'Clock',
    badge: 'IST + UTC',
  },

  // 10 Expanded Daily Utilities
  {
    slug: 'json-to-csharp-ts',
    title: 'JSON to C# POCO & TypeScript',
    shortTitle: 'JSON → C# / TS',
    description: 'Generate C# POCOs ([JsonPropertyName], nullables) & TypeScript interfaces from JSON.',
    seoTitle: 'JSON to C# Class & TypeScript Interface Generator — Client-Side',
    seoDescription:
      'Paste any JSON payload to generate C# POCO classes with optional [JsonPropertyName] attributes and nullable types alongside TypeScript interfaces.',
    category: 'developer',
    keywords: ['json', 'csharp', 'c#', 'poco', 'typescript', 'interface', 'type', 'dotnet', 'dto'],
    iconName: 'FileCode2',
    badge: 'C# + TS',
  },
  {
    slug: 'play-store-graphic',
    title: 'Play Store Feature Graphic Studio',
    shortTitle: 'Play Store Graphic',
    description: 'Create 1024×500 Play Store Feature Graphics & framed screenshots via Canvas.',
    seoTitle: 'Google Play Store 1024x500 Feature Graphic & Screenshot Studio',
    seoDescription:
      'Design 1024x500 Google Play Store Feature Graphics and device-framed app screenshots with custom gradients, headlines, and instant PNG export.',
    category: 'image',
    keywords: ['play store', 'feature graphic', '1024x500', 'screenshot', 'android', 'canvas', 'gradient'],
    iconName: 'MonitorSmartphone',
    badge: '1024×500',
  },
  {
    slug: 'android-dp-converter',
    title: 'Android DP / PX / SP & Aspect Ratio',
    shortTitle: 'Android DP Calc',
    description: 'Convert px, dp & sp across mdpi–xxxhdpi densities and calculate aspect ratios.',
    seoTitle: 'Android DP, PX & SP Density Converter & Aspect Ratio Calculator',
    seoDescription:
      'Convert pixel, dp, and sp values across all Android screen densities (mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi) with a screen aspect-ratio calculator.',
    category: 'image',
    keywords: ['android', 'dp', 'px', 'sp', 'mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi', 'aspect ratio'],
    iconName: 'Ruler',
  },
  {
    slug: 'list-to-sql',
    title: 'List to SQL IN / INSERT & JSON',
    shortTitle: 'List → SQL / JSON',
    description: 'Turn newline or CSV lists into SQL IN clauses, INSERT scripts, or unique JSON.',
    seoTitle: 'CSV & Newline List to SQL IN Clause, INSERT & JSON Converter',
    seoDescription:
      'Convert newline or comma-separated data into formatted SQL IN (...) clauses, multi-row SQL INSERT statements, or deduplicated JSON arrays.',
    category: 'developer',
    keywords: ['sql', 'in clause', 'insert', 'csv', 'list', 'dedupe', 'json array', 'query'],
    iconName: 'Database',
  },
  {
    slug: 'cron-parser',
    title: 'Cron Builder & IST Trigger Explainer',
    shortTitle: 'Cron Parser',
    description: 'Build & explain 5-field Cron expressions with the next 10 triggers in IST.',
    seoTitle: 'Cron Expression Builder, Explainer & Next 10 IST Triggers',
    seoDescription:
      'Interactive 5-field Cron expression builder and plain-English explainer displaying the next 10 scheduled trigger timestamps in IST (Asia/Kolkata).',
    category: 'developer',
    keywords: ['cron', 'schedule', 'crontab', 'ist', 'trigger', 'next run', 'timer'],
    iconName: 'CalendarClock',
    badge: 'IST',
  },
  {
    slug: 'position-size-calculator',
    title: 'Indian Swing Position Size Calculator',
    shortTitle: 'Position Size Calc',
    description: 'Compute exact share qty, position value, R:R ratio & breakeven in INR (₹).',
    seoTitle: 'Indian Swing Trading Position Size & Risk-Reward Calculator (INR)',
    seoDescription:
      'Calculate exact share quantity, capital allocation, risk-to-reward ratio, and breakeven points from your capital, risk %, entry, stop-loss, and target in INR.',
    category: 'finance',
    keywords: ['position size', 'risk', 'stop loss', 'swing', 'trading', 'inr', 'ratio', 'swingharvest'],
    iconName: 'Calculator',
    badge: 'INR (₹)',
  },
  {
    slug: 'stock-average-calculator',
    title: 'Stock Average Price Calculator',
    shortTitle: 'Stock Average Calc',
    description: 'Average multiple buy tranches to see total shares, cost & breakeven % move.',
    seoTitle: 'Multi-Tranche Stock Average Price & Breakeven Calculator (INR)',
    seoDescription:
      'Calculate new average buy price, total shares, total invested INR, and percentage move needed to break even across multiple stock buy tranches.',
    category: 'finance',
    keywords: ['stock average', 'averaging down', 'tranche', 'breakeven', 'shares', 'inr'],
    iconName: 'Layers',
    badge: 'INR (₹)',
  },
  {
    slug: 'ocr-image-to-text',
    title: 'Offline OCR Image-to-Text',
    shortTitle: 'OCR Image to Text',
    description: 'Extract text from screenshots & photos locally in-browser via Tesseract.js.',
    seoTitle: 'Client-Side OCR Image to Text Extractor (Tesseract.js) — Zero Upload',
    seoDescription:
      'Extract editable text from images and screenshots 100% locally inside your browser using Tesseract.js WASM OCR with zero server uploads.',
    category: 'media',
    keywords: ['ocr', 'image to text', 'tesseract', 'extract text', 'screenshot', 'scan'],
    iconName: 'ScanText',
    badge: 'Tesseract.js',
  },
  {
    slug: 'manglish-to-malayalam',
    title: 'Manglish to Malayalam Transliterator',
    shortTitle: 'Manglish → മലയാളം',
    description: 'Real-time phonetic transliteration from English Manglish to Unicode Malayalam.',
    seoTitle: 'Manglish to Malayalam Unicode Phonetic Transliterator — Client-Side',
    seoDescription:
      'Type phonetically in English (Manglish) and convert in real time to Unicode Malayalam (മലയാളം) script completely offline with one-click copy.',
    category: 'media',
    keywords: ['manglish', 'malayalam', 'transliterate', 'unicode', 'kerala', 'typing', 'font'],
    iconName: 'Languages',
    badge: 'മലയാളം',
  },
  {
    slug: 'audio-trimmer',
    title: 'Web Audio Waveform Trimmer',
    shortTitle: 'Audio Trimmer',
    description: 'Visualize audio waveforms, select start/end seconds & export trimmed WAV.',
    seoTitle: 'Client-Side Web Audio Waveform Trimmer & WAV Exporter',
    seoDescription:
      'Trim MP3, WAV, OGG, or M4A audio files locally using the native Web Audio API with live waveform display, preview playback, and WAV download.',
    category: 'media',
    keywords: ['audio', 'trim', 'cut', 'waveform', 'wav', 'mp3', 'sound', 'webaudio'],
    iconName: 'AudioWaveform',
    badge: 'Web Audio',
  },

  // 10 Studio Power Tools (35 -> 44)
  {
    slug: 'csv-studio',
    title: 'CSV Studio, Profiler & Chart Builder',
    shortTitle: 'CSV Studio',
    description: 'Filter, sort, profile columns, deduplicate rows, chart data & export CSV/JSON.',
    seoTitle: 'CSV Studio: Data Profiler, Cleaner & Chart Visualizer — Client-Side',
    seoDescription:
      'Upload or paste CSV data to search, sort, profile column types and missing values, remove duplicates, visualize bar/line charts, and export CSV or JSON locally.',
    category: 'developer',
    keywords: ['csv', 'table', 'profiler', 'deduplicate', 'chart', 'clean', 'json', 'spreadsheet'],
    iconName: 'Table2',
    badge: 'Studio',
  },
  {
    slug: 'pdf-studio',
    title: 'PDF Studio & Page Organizer',
    shortTitle: 'PDF Studio',
    description: 'Merge PDFs, reorder/rotate/delete pages, watermark & sign locally via pdf-lib.',
    seoTitle: 'PDF Studio: Merge, Reorder, Rotate, Watermark & Sign PDFs Offline',
    seoDescription:
      'Load local PDFs to merge files, reorder, rotate or delete pages, stamp diagonal text watermarks or canvas signatures, and download updated PDFs offline.',
    category: 'pdf',
    keywords: ['pdf', 'merge', 'reorder', 'rotate', 'watermark', 'signature', 'organize', 'studio'],
    iconName: 'FileStack',
    badge: 'Studio',
  },
  {
    slug: 'image-metadata',
    title: 'EXIF Inspector & Metadata Stripper',
    shortTitle: 'EXIF Stripper',
    description: 'Inspect camera/GPS EXIF tags and strip all metadata cleanly via Canvas.',
    seoTitle: 'EXIF Metadata Inspector & Privacy Stripper — Client-Side Tool',
    seoDescription:
      'Inspect hidden EXIF camera, lens, and GPS metadata inside photos and strip all metadata cleanly by re-encoding locally via HTML5 Canvas.',
    category: 'image',
    keywords: ['exif', 'metadata', 'gps', 'privacy', 'strip', 'remove', 'camera', 'photo'],
    iconName: 'Camera',
    badge: 'Privacy',
  },
  {
    slug: 'social-image-studio',
    title: 'Social Image & Safe-Area Studio',
    shortTitle: 'Social Image Studio',
    description: 'Frame images for Instagram, YouTube, X, LinkedIn & OG with safe-area guides.',
    seoTitle: 'Social Media Image Resizer & Safe-Area Frame Studio — Client-Side',
    seoDescription:
      'Resize and frame images for Instagram Posts/Stories, YouTube Thumbnails, X Posts, LinkedIn Banners, and OpenGraph cards with blur padding and PNG/WebP export.',
    category: 'image',
    keywords: ['instagram', 'youtube', 'og', 'twitter', 'linkedin', 'social', 'banner', 'thumbnail'],
    iconName: 'Frame',
    badge: 'Studio',
  },
  {
    slug: 'zip-studio',
    title: 'ZIP Archive Explorer & Packager',
    shortTitle: 'ZIP Studio',
    description: 'Browse & extract files inside .zip archives or bundle files into a new .zip.',
    seoTitle: 'Offline ZIP Archive Extractor & Creator — Client-Side Tool',
    seoDescription:
      'Inspect folder trees and extract individual files from .zip archives or bundle multiple local files into a compressed .zip entirely in your browser.',
    category: 'pdf',
    keywords: ['zip', 'archive', 'extract', 'compress', 'unzip', 'bundle', 'jszip'],
    iconName: 'FolderArchive',
    badge: 'Extract + Zip',
  },
  {
    slug: 'video-frames',
    title: 'Video Frame & Thumbnail Extractor',
    shortTitle: 'Video Frames',
    description: 'Scrub local MP4/WebM videos to capture PNG frames or a thumbnail ZIP grid.',
    seoTitle: 'Video Frame & Thumbnail Grid Extractor (MP4 / WebM) — Client-Side',
    seoDescription:
      'Load local MP4 or WebM videos via native HTML5 Video and Canvas to scrub timestamps, capture crisp PNG frames, or export evenly spaced thumbnail grids as ZIP.',
    category: 'media',
    keywords: ['video', 'frame', 'thumbnail', 'mp4', 'webm', 'screenshot', 'extract', 'zip'],
    iconName: 'Film',
    badge: 'Zero FFmpeg',
  },
  {
    slug: 'yaml-json',
    title: 'YAML ⇄ JSON & .ENV Converter',
    shortTitle: 'YAML ⇄ JSON / .ENV',
    description: 'Convert bidirectionally between YAML and JSON or parse .env files with linting.',
    seoTitle: 'Bidirectional YAML to JSON & .ENV Parser — Client-Side Tool',
    seoDescription:
      'Convert YAML to JSON, JSON to YAML, or parse and validate .env key-value files with instant syntax error detection completely offline.',
    category: 'developer',
    keywords: ['yaml', 'yml', 'json', 'env', 'dotenv', 'config', 'convert', 'kubernetes'],
    iconName: 'ArrowLeftRight',
    badge: 'YAML + .ENV',
  },
  {
    slug: 'css-design-studio',
    title: 'CSS Shadow, Gradient & Contrast Lab',
    shortTitle: 'CSS Design Studio',
    description: 'Build multi-layer box shadows, CSS gradients & WCAG 2.1 AA/AAA contrast ratios.',
    seoTitle: 'CSS Box-Shadow, Gradient & WCAG 2.1 Contrast Studio — Client-Side',
    seoDescription:
      'Visual CSS generator featuring a multi-layer box-shadow builder, linear/radial/conic gradient editor, and WCAG 2.1 AA/AAA contrast checker with Tailwind export.',
    category: 'image',
    keywords: ['css', 'box-shadow', 'gradient', 'wcag', 'contrast', 'accessibility', 'tailwind'],
    iconName: 'Sparkles',
    badge: 'WCAG + CSS',
  },
  {
    slug: 'invoice-generator',
    title: 'Client-Side Invoice & Receipt Builder',
    shortTitle: 'Invoice Generator',
    description: 'Create GST/tax invoices with logo, INR/USD/EUR & direct PDF download.',
    seoTitle: 'Free Invoice & Receipt PDF Generator (INR / USD / EUR) — Offline',
    seoDescription:
      'Build clean professional invoices with custom logo, seller/client details, line items, GST/tax & discount math, and direct client-side PDF download.',
    category: 'finance',
    keywords: ['invoice', 'receipt', 'pdf', 'gst', 'billing', 'inr', 'usd', 'freelance'],
    iconName: 'Receipt',
    badge: 'PDF Export',
  },
  {
    slug: 'file-inspector',
    title: 'Magic-Byte File & Hex Inspector',
    shortTitle: 'File Inspector',
    description: 'Detect true file signatures, inspect 256-byte Hex/ASCII dump & SHA-256 hash.',
    seoTitle: 'Magic-Byte File Signature, Hex Dump & SHA-256 Inspector — Offline',
    seoDescription:
      'Analyze any local file to detect its true magic-byte signature vs. extension, inspect the first 256 bytes in Hex + ASCII, and compute its SHA-256 digest.',
    category: 'developer',
    keywords: ['hex', 'magic bytes', 'signature', 'mime', 'file', 'sha256', 'binary', 'inspect'],
    iconName: 'FileSearch',
    badge: 'Hex + Magic',
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((t) => t.slug === slug);
}

export function getCategoryMeta(id: ToolCategoryId): ToolCategoryMeta {
  return TOOL_CATEGORIES.find((c) => c.id === id) ?? TOOL_CATEGORIES[0];
}
