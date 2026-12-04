import type { ToolDefinition } from './toolsRegistry';

export interface ToolFaqItem {
  question: string;
  answer: string;
}

const TOOL_FAQS: Record<string, ToolFaqItem[]> = {
  'json-formatter': [
    {
      question: 'Does this JSON formatter send my payload to a server?',
      answer: 'No. All JSON parsing, formatting, minification, and tree inspection runs 100% locally in your browser via native JSON.parse and JSON.stringify.',
    },
    {
      question: 'Can it pinpoint where a JSON syntax error occurred?',
      answer: 'Yes. Invalid JSON triggers an error banner showing the exact line and column number where parsing failed.',
    },
    {
      question: 'What formatting options are supported?',
      answer: 'You can prettify with 2 or 4 spaces, minify into a single line, explore a collapsible interactive tree view, and copy or download the .json file.',
    },
  ],
  'jwt-decoder': [
    {
      question: 'Is it safe to paste production JWTs here?',
      answer: 'Yes for inspection—decoding happens purely in browser memory with zero network requests. Still, treat live bearer tokens carefully and clear them when done.',
    },
    {
      question: 'How are exp, iat, and nbf timestamps displayed?',
      answer: 'Numeric Unix timestamp claims are automatically converted into readable IST (Asia/Kolkata) and UTC dates alongside an active or expired badge.',
    },
    {
      question: 'Does this tool verify the cryptographic signature?',
      answer: 'No. It decodes and inspects the Base64Url Header and Payload offline without requiring your secret or public key.',
    },
  ],
  'uuid-generator': [
    {
      question: 'How are the v4 UUIDs generated?',
      answer: 'Each UUID is generated locally using the browser CSPRNG (crypto.randomUUID or crypto.getRandomValues) with version 4 and variant bits set.',
    },
    {
      question: 'How many UUIDs can I generate at once?',
      answer: 'You can generate between 1 and 500 v4 UUIDs/GUIDs in a single batch and copy all or download them as a .txt file.',
    },
    {
      question: 'Does it support C# GUID formatting?',
      answer: 'Yes. Toggle UPPERCASE, remove hyphens, or wrap each ID in curly braces {} for C# and SQL Server workflows.',
    },
  ],
  base64: [
    {
      question: 'Are uploaded images or files uploaded anywhere for Base64 conversion?',
      answer: 'No. Files are read locally via the browser FileReader API to produce copy-ready Base64 Data URIs entirely offline.',
    },
    {
      question: 'Does text encoding support Unicode and emojis?',
      answer: 'Yes. Text encoding and decoding use TextEncoder and TextDecoder with UTF-8 so non-ASCII characters and emojis round-trip cleanly.',
    },
    {
      question: 'What file types can be converted to Data URIs?',
      answer: 'Any PNG, JPG, WebP, SVG, font, or small binary asset supported by your browser can be converted into a Data URI.',
    },
  ],
  'text-diff': [
    {
      question: 'Is my source code or text stored or transmitted?',
      answer: 'No. Line-by-line comparisons run strictly in browser memory with zero backend storage or analytics on your content.',
    },
    {
      question: 'Which diff view modes are included?',
      answer: 'You can switch instantly between a side-by-side comparison table and a unified inline diff with line numbers and added/removed counts.',
    },
    {
      question: 'Can I copy the diff output?',
      answer: 'Yes. Click Copy Diff to copy a unified +/- patch summary of all added, removed, and unchanged lines.',
    },
  ],
  'regex-tester': [
    {
      question: 'Which regular expression engine does this tester use?',
      answer: 'It uses your browser’s native JavaScript RegExp engine, supporting g (global), i (case-insensitive), and m (multiline) flags.',
    },
    {
      question: 'What presets are built in?',
      answer: 'One-click presets are included for Email addresses, Indian Mobile numbers (+91), PAN card numbers, and HTTP/HTTPS URLs.',
    },
    {
      question: 'Does it show capture groups?',
      answer: 'Yes. Every match is highlighted inline and listed alongside its index and numbered capture group values.',
    },
  ],
  'hash-generator': [
    {
      question: 'How are hashes calculated in the browser?',
      answer: 'Text and dropped files are hashed natively via the Web Crypto API (crypto.subtle.digest) without uploading data anywhere.',
    },
    {
      question: 'Which SHA algorithms are supported?',
      answer: 'It computes SHA-1, SHA-256, SHA-384, and SHA-512 simultaneously for both UTF-8 text and local files.',
    },
    {
      question: 'Can I verify an existing checksum?',
      answer: 'Yes. Paste an expected hash in the verification box to confirm whether it matches any of the generated digests.',
    },
  ],
  'url-encoder': [
    {
      question: 'What is the difference between encodeURIComponent and encodeURI?',
      answer: 'encodeURIComponent encodes reserved characters like &, =, and / for query values, while encodeURI preserves full URL structure.',
    },
    {
      question: 'Can I edit URL query parameters visually?',
      answer: 'Yes. Paste any full URL to inspect, add, edit, or delete query parameters in a live key-value table that rebuilds the URL automatically.',
    },
    {
      question: 'Does URL parsing happen offline?',
      answer: 'Yes. All encoding, decoding, and URLSearchParams editing runs locally in your browser.',
    },
  ],
  'code-formatter': [
    {
      question: 'Which languages can this formatter beautify and minify?',
      answer: 'It formats and minifies HTML markup, CSS stylesheets, and SQL queries directly inside your browser.',
    },
    {
      question: 'Is my SQL schema or HTML sent to any API?',
      answer: 'No. Formatting runs completely client-side using bundled JavaScript formatters with zero server calls.',
    },
    {
      question: 'Can I download the formatted code?',
      answer: 'Yes. You can copy the output to clipboard or download it with the matching .html, .css, or .sql extension.',
    },
  ],
  'image-converter': [
    {
      question: 'How are PNG, JPG, and WebP conversions performed offline?',
      answer: 'Images are decoded in your browser and re-encoded via HTML5 Canvas.toBlob() without uploading files to any server.',
    },
    {
      question: 'Can I convert multiple images at once?',
      answer: 'Yes. Drag and drop a batch of images, inspect before/after file sizes, and download individually or as a single .zip archive.',
    },
    {
      question: 'How are transparent PNGs handled when converting to JPG?',
      answer: 'Transparent pixels are automatically composited onto a clean white background before JPEG encoding.',
    },
  ],
  'image-compressor': [
    {
      question: 'Does compressing an image upload it to a cloud server?',
      answer: 'No. Resizing and compression run locally on your device using HTML5 Canvas with instant visual quality comparison.',
    },
    {
      question: 'Can I resize by both percentage and max width?',
      answer: 'Yes. Choose Scale % or set a Max Width in pixels while preserving the original aspect ratio.',
    },
    {
      question: 'Which output formats give the smallest file size?',
      answer: 'WebP typically yields the best size-to-quality ratio for the web, while JPG offers universal compatibility.',
    },
  ],
  'app-icon-generator': [
    {
      question: 'What icon sizes are included in the downloaded ZIP?',
      answer: 'The bundle includes Android mipmap densities (mdpi through xxxhdpi + Play Store 512px), iOS AppIcon sizes (including 1024px), and Web/PWA favicons (16px to 512px).',
    },
    {
      question: 'What source image dimensions work best?',
      answer: 'A square 1024×1024 PNG or SVG logo produces crisp downscaled icons across every target density.',
    },
    {
      question: 'Are my brand assets kept private?',
      answer: 'Yes. Every icon is rendered locally on HTML5 Canvas and zipped in-browser via JSZip.',
    },
  ],
  'qr-generator': [
    {
      question: 'What QR payload types are supported?',
      answer: 'You can generate QR codes for URLs, Plain Text, Wi-Fi network credentials, and Indian UPI payment links (upi://pay).',
    },
    {
      question: 'Can I add a center logo without breaking scan reliability?',
      answer: 'Yes. Uploading a center logo automatically switches error correction to Level H (30% recovery) so scanners still read the QR reliably.',
    },
    {
      question: 'Which export formats are available?',
      answer: 'You can export high-resolution PNG images or scalable SVG vector files, both supporting custom colors and center logos.',
    },
  ],
  'svg-optimizer': [
    {
      question: 'What does the SVG optimizer remove?',
      answer: 'It strips XML declarations, DOCTYPEs, editor comments, <metadata> tags, and Inkscape/Sodipodi/Sketch namespace attributes while collapsing whitespace.',
    },
    {
      question: 'Can it convert SVG attributes to React JSX?',
      answer: 'Yes. Switch to the React JSX tab to automatically convert attributes like stroke-width and class into camelCased JSX props.',
    },
    {
      question: 'Does it render a live preview?',
      answer: 'Yes. The right pane shows a live rendered preview alongside before-and-after byte savings.',
    },
  ],
  'color-palette': [
    {
      question: 'How does image color extraction work offline?',
      answer: 'Your image is sampled onto an offscreen HTML5 Canvas locally and quantized into dominant RGB/Hex clusters.',
    },
    {
      question: 'Can I generate a Tailwind color scale from a hex code?',
      answer: 'Yes. Pick any hex color or click an extracted swatch to generate 50–900 tints and shades with a copyable Tailwind config snippet.',
    },
    {
      question: 'Are uploaded photos sent anywhere?',
      answer: 'No. Pixel analysis happens exclusively in your browser memory.',
    },
  ],
  'images-to-pdf': [
    {
      question: 'Are my photos or documents uploaded to create the PDF?',
      answer: 'No. Images are embedded and compiled into a PDF directly inside your browser using pdf-lib.',
    },
    {
      question: 'Which image formats and page sizes are supported?',
      answer: 'You can merge JPG, PNG, and WebP images, reorder them, and export as A4 Portrait, A4 Landscape, or Fit to Image with custom margins.',
    },
    {
      question: 'Is there a file upload limit?',
      answer: 'There are no server limits since everything runs locally—only your browser’s available memory applies.',
    },
  ],
  'pdf-splitter': [
    {
      question: 'How private is this PDF page extractor?',
      answer: '100% private. Your PDF is parsed and split completely offline in browser memory via pdf-lib.',
    },
    {
      question: 'How do I specify page ranges?',
      answer: 'Enter comma-separated pages or ranges such as "1-3, 5, 8-10", or use the All, Odd Pages, and Even Pages quick buttons.',
    },
    {
      question: 'Does it work on password-protected PDFs?',
      answer: 'Encrypted PDFs must be unlocked first, as client-side splitting requires an unencrypted PDF.',
    },
  ],
  'markdown-preview': [
    {
      question: 'Does it support GitHub-Flavored Markdown (GFM)?',
      answer: 'Yes. Tables, task checklists, fenced code blocks, blockquotes, and line breaks are rendered in real time.',
    },
    {
      question: 'Is the rendered HTML sanitized?',
      answer: 'Yes. All HTML output is sanitized locally with DOMPurify before previewing.',
    },
    {
      question: 'What export options are available?',
      answer: 'You can copy the rendered HTML, download a standalone .html document, or save your raw .md file.',
    },
  ],
  'case-converter': [
    {
      question: 'Which naming conventions are supported?',
      answer: 'It converts text across camelCase, PascalCase, snake_case, kebab-case, UPPERCASE, lowercase, and Title Case.',
    },
    {
      question: 'Can I convert multiple variable names at once?',
      answer: 'Yes. Paste a multi-line list of identifiers or headings and each line is converted independently.',
    },
    {
      question: 'Does it run offline?',
      answer: 'Yes. All string transformations execute instantaneously in JavaScript in your browser.',
    },
  ],
  'word-counter': [
    {
      question: 'What metrics does the Word Counter calculate?',
      answer: 'It tracks words, total characters, characters without spaces, sentences, paragraphs, estimated reading/speaking time, and top keyword density.',
    },
    {
      question: 'Can I exclude common stop words from keyword density?',
      answer: 'Yes. Toggle "Skip stop words" to focus keyword frequency on meaningful terms in your draft.',
    },
    {
      question: 'Is my writing stored anywhere?',
      answer: 'No. Text is processed strictly in memory and never transmitted over the network.',
    },
  ],
  'password-generator': [
    {
      question: 'How random are the generated passwords?',
      answer: 'Every password and passphrase is generated offline using crypto.getRandomValues() with rejection sampling to eliminate modulo bias.',
    },
    {
      question: 'What is the difference between a password and a passphrase?',
      answer: 'Random passwords maximize character entropy across symbols and digits, while passphrases combine random dictionary words for easier memorability.',
    },
    {
      question: 'Are generated passwords logged or saved?',
      answer: 'Never. Passwords exist only in your current browser tab until you copy or regenerate them.',
    },
  ],
  'swing-trade-calculator': [
    {
      question: 'Which Indian equity delivery charges are included?',
      answer: 'It estimates 0.1% STT on buy+sell turnover, NSE/BSE exchange transaction charges, SEBI turnover fee, 0.015% buy-side stamp duty, DP charge, and 18% GST.',
    },
    {
      question: 'How is STCG / LTCG tax calculated?',
      answer: 'You can toggle between 20% STCG (Section 111A), 12.5% LTCG, or 0% pre-tax to estimate post-tax net profit on positive gains.',
    },
    {
      question: 'Does this replace official broker contract notes?',
      answer: 'No. Estimates are for quick swing trade planning; always verify final charges against your broker’s contract note.',
    },
  ],
  'sip-calculator': [
    {
      question: 'Can I combine an initial lumpsum with a monthly SIP?',
      answer: 'Yes. Set both Initial Lumpsum and Monthly SIP (including an optional annual step-up %) to model combined compounding in INR.',
    },
    {
      question: 'How is compounding calculated?',
      answer: 'Balances compound monthly using your expected annual return rate divided by 12 across the selected investment horizon.',
    },
    {
      question: 'Can I export the year-by-year breakdown?',
      answer: 'Yes. You can copy the summary or download the complete year-by-year schedule as a CSV file.',
    },
  ],
  'timestamp-converter': [
    {
      question: 'Does it auto-detect seconds vs. milliseconds?',
      answer: 'Yes. Auto-detect automatically treats large timestamps (>1e11) as milliseconds and smaller ones as seconds, or you can override manually.',
    },
    {
      question: 'Which timezones are displayed?',
      answer: 'Every timestamp is shown in IST (Asia/Kolkata), UTC, ISO 8601, and your browser’s local timezone.',
    },
    {
      question: 'Can I convert an IST date back into Unix Epoch?',
      answer: 'Yes. Pick a date and time in IST or UTC on the right panel to get exact Epoch seconds and milliseconds.',
    },
  ],
  'json-to-csharp-ts': [
    {
      question: 'What C# features does the generator support?',
      answer: 'It generates PascalCased C# POCO classes with optional [JsonPropertyName] attributes, nullable (?) annotations, and List<T> collections.',
    },
    {
      question: 'Does it handle nested JSON objects and arrays?',
      answer: 'Yes. Nested objects are recursively extracted into separate C# classes and TypeScript interfaces or type aliases.',
    },
    {
      question: 'Is my API response payload kept private?',
      answer: 'Yes. Code generation runs 100% client-side with zero external requests.',
    },
  ],
  'play-store-graphic': [
    {
      question: 'What dimensions does Google Play Store require for Feature Graphics?',
      answer: 'Google Play requires a 1024×500 PNG or JPEG Feature Graphic. This studio exports an exact 1024×500 PNG from HTML5 Canvas.',
    },
    {
      question: 'Can I also create framed app screenshots?',
      answer: 'Yes. Switch to Phone Frame (1080×1920) and upload your app screen to export Play Store-ready 9:16 framed screenshots.',
    },
    {
      question: 'Are my uploaded app screenshots sent to a server?',
      answer: 'No. All gradients, typography, and device framing are composited locally on HTML5 Canvas.',
    },
  ],
  'android-dp-converter': [
    {
      question: 'How do dp and px relate across Android densities?',
      answer: '1 dp equals 1 px at mdpi (160 dpi), scaling by 0.75× (ldpi), 1.5× (hdpi), 2× (xhdpi), 3× (xxhdpi), and 4× (xxxhdpi).',
    },
    {
      question: 'What is the difference between dp and sp?',
      answer: 'dp scales strictly with screen density, whereas sp (scale-independent pixels) also multiplies by the user’s system font-size preference.',
    },
    {
      question: 'What does the screen aspect-ratio calculator compute?',
      answer: 'Given width, height, and diagonal inches, it computes the simplified ratio (e.g. 20:9), decimal ratio, and PPI density bucket.',
    },
  ],
  'list-to-sql': [
    {
      question: 'What input delimiters are supported?',
      answer: 'You can paste items separated by newlines, commas, or semicolons—ideal for spreadsheets, CSV exports, and log IDs.',
    },
    {
      question: 'Can it deduplicate and escape SQL single quotes?',
      answer: 'Yes. Deduplicate removes repeated entries while preserving order, and single quotes inside strings are safely doubled (\'\') for SQL.',
    },
    {
      question: 'What output formats can I generate?',
      answer: 'Generate SQL IN (...) clauses, multi-row SQL INSERT INTO statements, or formatted JSON arrays.',
    },
  ],
  'cron-parser': [
    {
      question: 'Which timezone are the next 10 trigger timestamps calculated in?',
      answer: 'All upcoming trigger timestamps are evaluated and displayed in IST (Asia/Kolkata, UTC+05:30) alongside their UTC equivalent.',
    },
    {
      question: 'What Cron syntax is supported?',
      answer: 'Standard 5-field Cron expressions (minute, hour, day-of-month, month, day-of-week) including *, */n steps, ranges, lists, and MON–SUN / JAN–DEC names.',
    },
    {
      question: 'Are there quick presets for Indian market schedules?',
      answer: 'Yes. One-click presets include NSE/BSE Market Open (9:15 AM IST) and Market Close (3:30 PM IST) on weekdays.',
    },
  ],
  'position-size-calculator': [
    {
      question: 'How is optimal share quantity calculated?',
      answer: 'Share quantity equals floor((Capital × Risk %) / |Entry Price − Stop-Loss Price|), capping your maximum loss at your chosen risk percentage.',
    },
    {
      question: 'Does it support both Long and Short setups?',
      answer: 'Yes. Setting Stop-Loss below Entry computes a Long setup; setting Stop-Loss above Entry automatically switches to a Short setup.',
    },
    {
      question: 'Why does breakeven differ slightly from my entry price?',
      answer: 'Breakeven includes estimated Indian equity delivery charges (STT, stamp duty, exchange fees, and DP fee) divided across your share count.',
    },
  ],
  'stock-average-calculator': [
    {
      question: 'How many buy tranches can I add?',
      answer: 'You can add as many buy tranches as needed, each with its own buy price (₹) and share quantity, to calculate your weighted average cost.',
    },
    {
      question: 'How is the breakeven percentage move computed?',
      answer: 'When your Current Market Price (CMP) is below your new average price, it shows the exact % gain required from CMP to reach your average.',
    },
    {
      question: 'Is my portfolio data saved or uploaded?',
      answer: 'No. Calculations run purely in your browser tab without storing or transmitting your holdings.',
    },
  ],
  'ocr-image-to-text': [
    {
      question: 'How does OCR run without uploading my image?',
      answer: 'It uses Tesseract.js WebAssembly workers inside your browser so your image pixels stay completely on your device.',
    },
    {
      question: 'Which languages are supported?',
      answer: 'You can run OCR in English (eng), Malayalam (mal), or Hindi (hin) using Tesseract trained data.',
    },
    {
      question: 'Why is the first scan slightly slower?',
      answer: 'On the first run for a language, your browser downloads and caches the Tesseract language model locally before recognizing text.',
    },
  ],
  'manglish-to-malayalam': [
    {
      question: 'How does Manglish to Malayalam transliteration work?',
      answer: 'It phonetically maps English character sequences (like namaskaram, aa, ee, zh, nj, ch) to Unicode Malayalam vowels, consonants, matras, and chillu letters in real time.',
    },
    {
      question: 'Does it work offline without Google Input Tools?',
      answer: 'Yes. The entire transliteration state machine runs locally in JavaScript with zero external API calls.',
    },
    {
      question: 'Can I copy the output into WhatsApp, docs, or code?',
      answer: 'Yes. The output is standard Unicode Malayalam (മലയാളം), ready to paste anywhere.',
    },
  ],
  'audio-trimmer': [
    {
      question: 'Why does this audio trimmer work on GitHub Pages without SharedArrayBuffer?',
      answer: 'Instead of ffmpeg.wasm, it uses the browser’s native Web Audio API (AudioContext.decodeAudioData) and encodes the trimmed slice directly into a 16-bit PCM WAV file.',
    },
    {
      question: 'Which input audio formats can I trim?',
      answer: 'Any format your browser can decode—typically MP3, WAV, OGG, AAC, and M4A—can be visualized and trimmed.',
    },
    {
      question: 'Can I preview the trimmed clip before downloading?',
      answer: 'Yes. Adjust the start and end sliders on the waveform and click Preview Selection to listen before exporting WAV.',
    },
  ],
  'csv-studio': [
    {
      question: 'What data cleaning operations are built into CSV Studio?',
      answer: 'You can search and sort columns, inspect inferred column types and missing counts, trim cell whitespace, remove duplicate rows, and export cleaned CSV or JSON.',
    },
    {
      question: 'Can I visualize CSV columns as charts?',
      answer: 'Yes. Select any label column and numeric value column to render an interactive bar or line chart directly in the browser.',
    },
    {
      question: 'Are large CSV files uploaded anywhere?',
      answer: 'Never. All parsing, profiling, deduplication, and chart rendering happen locally in browser memory.',
    },
  ],
  'pdf-studio': [
    {
      question: 'How does PDF Studio edit pages without uploading my PDF?',
      answer: 'It uses pdf-lib in JavaScript to load local PDFs in memory, merge multiple documents, reorder, rotate, delete pages, stamp watermarks or signatures, and export a new PDF.',
    },
    {
      question: 'Can I draw a signature or add a diagonal watermark?',
      answer: 'Yes. You can configure a custom diagonal text watermark and draw a signature on the built-in signature pad to stamp onto your PDF.',
    },
    {
      question: 'Does it work on password-protected PDFs?',
      answer: 'Unencrypted PDFs work out of the box; encrypted PDFs must be unlocked before editing locally.',
    },
  ],
  'image-metadata': [
    {
      question: 'What metadata can this tool detect inside photos?',
      answer: 'It reads EXIF/TIFF tags via exifr including camera make/model, lens, focal length, shutter speed, ISO, timestamps, and GPS coordinates when present.',
    },
    {
      question: 'How does stripping metadata work?',
      answer: 'Clicking Strip All Metadata re-draws the image pixels onto a fresh HTML5 Canvas and exports a brand-new PNG, JPG, or WebP with zero embedded EXIF/GPS headers.',
    },
    {
      question: 'Are my private photos ever transmitted?',
      answer: 'No. Both inspection and metadata stripping run 100% offline in your browser.',
    },
  ],
  'social-image-studio': [
    {
      question: 'Which social platform presets are included?',
      answer: 'Includes Instagram Post (1080×1080), Instagram Story/Reel (1080×1920), YouTube Thumbnail (1280×720), X Post (1600×900), LinkedIn Banner (1584×396), and OG Card (1200×630).',
    },
    {
      question: 'What are the safe-area overlays for?',
      answer: 'Toggleable safe-area guides show where profile icons, UI chrome, or cropping bars sit so headlines and subjects stay visible.',
    },
    {
      question: 'Can I export in both PNG and WebP?',
      answer: 'Yes. Adjust fit mode (Contain/Blur/Cover), padding, and optional headline text, then export crisp PNG or WebP files.',
    },
  ],
  'zip-studio': [
    {
      question: 'Can I extract individual files from a ZIP without extracting everything?',
      answer: 'Yes. In Extract Mode, browse the full archive tree with compressed/uncompressed sizes and download any individual file.',
    },
    {
      question: 'Can I create a new ZIP archive from multiple local files?',
      answer: 'Yes. Switch to Create Mode, drop multiple files, pick an archive filename, and generate a downloadable .zip via JSZip.',
    },
    {
      question: 'Is there any server upload size limit?',
      answer: 'Zero files are uploaded—archives are read and built entirely in your browser RAM.',
    },
  ],
  'video-frames': [
    {
      question: 'Why does Video Frame Extractor work without ffmpeg.wasm or SharedArrayBuffer?',
      answer: 'It decodes local MP4 and WebM videos using the browser’s native HTML5 <video> element and captures exact frames onto an HTML5 <canvas>.',
    },
    {
      question: 'Can I capture both a single timestamp and a thumbnail grid?',
      answer: 'Yes. Scrub to any second for a full-resolution PNG frame or auto-extract a grid of evenly spaced thumbnails downloadable individually or as a .zip.',
    },
    {
      question: 'Are my videos uploaded to a server?',
      answer: 'Never. Video playback and frame capture happen strictly inside your browser.',
    },
  ],
  'yaml-json': [
    {
      question: 'What formats does this converter support?',
      answer: 'Convert bidirectionally between YAML and JSON, or switch to .ENV mode to parse, validate, and convert .env files to JSON/YAML.',
    },
    {
      question: 'Does it report line-level syntax errors?',
      answer: 'Yes. Invalid YAML or JSON syntax immediately displays the parser error message and line position.',
    },
    {
      question: 'Is it safe to paste config files and manifests?',
      answer: 'Yes for offline inspection—everything runs purely in browser memory with zero network calls.',
    },
  ],
  'css-design-studio': [
    {
      question: 'What can I build inside CSS Design Studio?',
      answer: 'Design multi-layer box shadows, edit Linear/Radial/Conic gradients, and verify WCAG 2.1 AA/AAA color contrast ratios.',
    },
    {
      question: 'Does it output both plain CSS and Tailwind classes?',
      answer: 'Yes. Every shadow and gradient generates copy-ready CSS rules alongside Tailwind arbitrary-value snippets.',
    },
    {
      question: 'How is WCAG 2.1 contrast calculated?',
      answer: 'It computes relative luminance of foreground and background colors to report the exact contrast ratio (e.g., 12.4:1) and AA/AAA pass status for normal and large text.',
    },
  ],
  'invoice-generator': [
    {
      question: 'How is the PDF invoice generated without a backend?',
      answer: 'Invoices are rendered directly inside your browser using pdf-lib with your logo, seller/client details, line items, GST/tax, and discounts.',
    },
    {
      question: 'Which currencies and tax formats are supported?',
      answer: 'Switch instantly between INR (₹), USD ($), and EUR (€) with configurable GST/tax percentage and discount fields.',
    },
    {
      question: 'Are my client billing details stored anywhere?',
      answer: 'No. Everything stays in your active browser session and downloads directly as a PDF.',
    },
  ],
  'file-inspector': [
    {
      question: 'What are magic-byte file signatures?',
      answer: 'Magic bytes are the leading hex bytes in a file header (such as 89 50 4E 47 for PNG or 25 50 44 46 for PDF) that reveal the true file format regardless of its filename extension.',
    },
    {
      question: 'What does the Hex + ASCII dump show?',
      answer: 'It displays the first 256 bytes of any dropped file in classic 16-byte hexadecimal rows alongside printable ASCII characters.',
    },
    {
      question: 'How is the SHA-256 checksum computed?',
      answer: 'Using the browser’s native Web Crypto API (crypto.subtle.digest) completely offline.',
    },
  ],
};

export function getToolFaqs(tool: ToolDefinition): ToolFaqItem[] {
  return (
    TOOL_FAQS[tool.slug] ?? [
      {
        question: `Does ${tool.title} upload my data?`,
        answer: 'No. Everything executes 100% client-side inside your browser with zero server uploads.',
      },
      {
        question: `Is ${tool.title} free to use?`,
        answer: 'Yes. All utilities in the suite are free, ad-free, and require no account or sign-in.',
      },
      {
        question: `Can I use ${tool.title} on mobile?`,
        answer: 'Yes. Every utility is responsive and works on both desktop and mobile browsers.',
      },
    ]
  );
}
