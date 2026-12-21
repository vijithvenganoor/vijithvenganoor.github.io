import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import sharp from 'sharp';

const PROJECT_ROOT = process.cwd();
const NOTES_DIR = path.join(PROJECT_ROOT, 'content', 'notes');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'public', 'images', 'notes');

const WIDTH = 1200;
const HEIGHT = 630;

const FONT_SERIF = "Georgia, 'Liberation Serif', 'DejaVu Serif', 'Times New Roman', serif";
const FONT_SANS = "'Segoe UI', 'Liberation Sans', 'DejaVu Sans', Arial, sans-serif";
const FONT_MONO = "'Consolas', 'Liberation Mono', 'DejaVu Sans Mono', monospace";

const CATEGORY_PALETTES = {
  'AI Engineering': {
    primary: '#C85A32',
    secondary: '#3A5A40',
    washA: '#C85A32',
    washB: '#3A5A40',
    pillBg: '#FDF3EE',
    pillBorder: '#E9C5B6',
    pillText: '#A94723',
    motif: 'ai',
  },
  '.NET & Architecture': {
    primary: '#3A5A40',
    secondary: '#C85A32',
    washA: '#3A5A40',
    washB: '#C85A32',
    pillBg: '#EEF3EC',
    pillBorder: '#C5D3C0',
    pillText: '#2C4430',
    motif: 'dotnet',
  },
  'Mobile & Android': {
    primary: '#C85A32',
    secondary: '#2C3E4C',
    washA: '#C85A32',
    washB: '#3A5A40',
    pillBg: '#FDF3EE',
    pillBorder: '#E9C5B6',
    pillText: '#A94723',
    motif: 'mobile',
  },
  'Indie SaaS & Web': {
    primary: '#3A5A40',
    secondary: '#2C3E4C',
    washA: '#3A5A40',
    washB: '#2C3E4C',
    pillBg: '#EEF3EC',
    pillBorder: '#C5D3C0',
    pillText: '#2C4430',
    motif: 'web',
  },
  Learnings: {
    primary: '#3A5A40',
    secondary: '#C85A32',
    washA: '#2C3E4C',
    washB: '#C85A32',
    pillBg: '#EEF3EC',
    pillBorder: '#C5D3C0',
    pillText: '#2C4430',
    motif: 'learnings',
  },
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hashSlug(slug) {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function countWords(markdownBody) {
  const cleaned = markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#*_~>\[\]()!|.-]/g, ' ');
  return cleaned.trim().split(/\s+/).filter(Boolean).length;
}

function formatShortDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return String(isoDate || '').toUpperCase();
  return parsed
    .toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .toUpperCase();
}

function estimateCharWidth(ch, fontSize, isBoldSerif = false) {
  if (isBoldSerif) {
    if (ch === ' ') return fontSize * 0.30;
    if ('ijlI.,:;\'|!'.includes(ch)) return fontSize * 0.34;
    if ('frt-()[]{}'.includes(ch)) return fontSize * 0.44;
    if ('mwMW@&'.includes(ch)) return fontSize * 1.02;
    if (ch >= 'A' && ch <= 'Z') return fontSize * 0.78;
    if (ch >= '0' && ch <= '9') return fontSize * 0.64;
    return fontSize * 0.64;
  }
  if (ch === ' ') return fontSize * 0.28;
  if ('ijlI.,:;\'|!'.includes(ch)) return fontSize * 0.28;
  if ('frt-()[]{}'.includes(ch)) return fontSize * 0.38;
  if ('mwMW@&'.includes(ch)) return fontSize * 0.88;
  if (ch >= 'A' && ch <= 'Z') return fontSize * 0.68;
  if (ch >= '0' && ch <= '9') return fontSize * 0.58;
  return fontSize * 0.55;
}

function measureText(text, fontSize, isBoldSerif = false) {
  let w = 0;
  for (let i = 0; i < text.length; i += 1) {
    w += estimateCharWidth(text[i], fontSize, isBoldSerif);
  }
  return w;
}

function truncateAtWordBoundary(str, maxWidth, fontSize, isBoldSerif = false) {
  if (measureText(str, fontSize, isBoldSerif) <= maxWidth) return str;
  const words = str.trim().split(/\s+/);
  while (words.length > 1) {
    words.pop();
    const candidate = `${words.join(' ').replace(/[,:;—–-]+$/, '')}…`;
    if (measureText(candidate, fontSize, isBoldSerif) <= maxWidth) {
      return candidate;
    }
  }
  let rest = str.trim();
  while (rest.length > 1 && measureText(`${rest}…`, fontSize, isBoldSerif) > maxWidth) {
    rest = rest.slice(0, -1).replace(/\s+$/, '');
  }
  return `${rest}…`;
}

function wrapText(text, maxWidth, fontSize, maxLines, isBoldSerif = false) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [];

  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (!current || measureText(candidate, fontSize, isBoldSerif) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        lines.push(truncateAtWordBoundary(rest, maxWidth, fontSize, isBoldSerif));
        return lines;
      }
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function pickTitleMetrics(title) {
  const len = title.length;
  if (len <= 42) return { fontSize: 56, lineHeight: 66, maxLines: 3 };
  if (len <= 64) return { fontSize: 48, lineHeight: 58, maxLines: 3 };
  if (len <= 86) return { fontSize: 43, lineHeight: 53, maxLines: 4 };
  return { fontSize: 39, lineHeight: 48, maxLines: 4 };
}

function renderMotif(motif, palette, rng) {
  const shiftY = Math.round((rng() - 0.5) * 18);
  const cx = 1036;
  const cy = 298 + shiftY;
  const p = palette.primary;
  const s = palette.secondary;

  if (motif === 'ai') {
    return `
    <g transform="translate(${cx}, ${cy})" opacity="0.92">
      <circle cx="0" cy="0" r="108" fill="none" stroke="${s}" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.34"/>
      <circle cx="0" cy="0" r="76" fill="none" stroke="${p}" stroke-width="1.4" opacity="0.30"/>
      <polygon points="0,-90 78,-45 78,45 0,90 -78,45 -78,-45" fill="${p}" fill-opacity="0.05" stroke="${p}" stroke-width="1.5" opacity="0.45"/>
      <polygon points="0,-54 47,-27 47,27 0,54 -47,27 -47,-27" fill="${s}" fill-opacity="0.06" stroke="${s}" stroke-width="1.3" opacity="0.5"/>
      <line x1="0" y1="-90" x2="0" y2="90" stroke="#2C3E4C" stroke-width="1" opacity="0.18"/>
      <line x1="-78" y1="-45" x2="78" y2="45" stroke="#2C3E4C" stroke-width="1" opacity="0.18"/>
      <line x1="78" y1="-45" x2="-78" y2="45" stroke="#2C3E4C" stroke-width="1" opacity="0.18"/>
      <circle cx="0" cy="-90" r="5" fill="${p}" opacity="0.72"/>
      <circle cx="78" cy="-45" r="4.5" fill="${s}" opacity="0.68"/>
      <circle cx="78" cy="45" r="4.5" fill="${p}" opacity="0.62"/>
      <circle cx="0" cy="90" r="5" fill="${s}" opacity="0.72"/>
      <circle cx="-78" cy="45" r="4.5" fill="${p}" opacity="0.62"/>
      <circle cx="-78" cy="-45" r="4.5" fill="${s}" opacity="0.68"/>
      <circle cx="0" cy="0" r="12" fill="#FDFBF7" stroke="${p}" stroke-width="2" opacity="0.8"/>
      <circle cx="0" cy="0" r="4.5" fill="${p}" opacity="0.82"/>
    </g>`;
  }

  if (motif === 'dotnet') {
    return `
    <g transform="translate(${cx}, ${cy})" opacity="0.92">
      <circle cx="0" cy="0" r="108" fill="none" stroke="${p}" stroke-width="1.1" stroke-dasharray="3 6" opacity="0.28"/>
      <g transform="translate(0, -48)">
        <polygon points="0,-28 76,0 0,28 -76,0" fill="${p}" fill-opacity="0.09" stroke="${p}" stroke-width="1.5" opacity="0.62"/>
      </g>
      <g transform="translate(0, 0)">
        <polygon points="0,-28 76,0 0,28 -76,0" fill="${s}" fill-opacity="0.07" stroke="${s}" stroke-width="1.5" opacity="0.58"/>
      </g>
      <g transform="translate(0, 48)">
        <polygon points="0,-28 76,0 0,28 -76,0" fill="#2C3E4C" fill-opacity="0.05" stroke="#2C3E4C" stroke-width="1.4" opacity="0.45"/>
      </g>
      <line x1="0" y1="-76" x2="0" y2="76" stroke="${p}" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.38"/>
      <circle cx="0" cy="-48" r="5" fill="${p}" opacity="0.78"/>
      <circle cx="0" cy="0" r="5" fill="${s}" opacity="0.72"/>
      <circle cx="0" cy="48" r="5" fill="#2C3E4C" opacity="0.58"/>
      <text x="0" y="106" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" letter-spacing="2" fill="${p}" opacity="0.55">SPAN &amp; MEMORY</text>
    </g>`;
  }

  if (motif === 'mobile') {
    return `
    <g transform="translate(${cx}, ${cy})" opacity="0.92">
      <circle cx="0" cy="0" r="110" fill="none" stroke="${s}" stroke-width="1.1" stroke-dasharray="4 6" opacity="0.26"/>
      <rect x="-54" y="-92" width="108" height="184" rx="18" fill="#FDFBF7" fill-opacity="0.65" stroke="#2C3E4C" stroke-width="1.6" opacity="0.52"/>
      <rect x="-42" y="-68" width="84" height="136" rx="8" fill="${s}" fill-opacity="0.05" stroke="${s}" stroke-width="1.1" opacity="0.38"/>
      <line x1="-18" y1="-80" x2="18" y2="-80" stroke="#2C3E4C" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
      <circle cx="0" cy="80" r="4" fill="#2C3E4C" opacity="0.35"/>
      <rect x="-80" y="-26" width="102" height="60" rx="12" fill="#FDFBF7" fill-opacity="0.92" stroke="${p}" stroke-width="2" opacity="0.78"/>
      <circle cx="-54" cy="4" r="12" fill="${p}" fill-opacity="0.18" stroke="${p}" stroke-width="1.4"/>
      <line x1="-34" y1="-4" x2="8" y2="-4" stroke="#18181B" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
      <line x1="-34" y1="10" x2="-4" y2="10" stroke="${p}" stroke-width="2" stroke-linecap="round" opacity="0.58"/>
    </g>`;
  }

  if (motif === 'web') {
    return `
    <g transform="translate(${cx}, ${cy})" opacity="0.92">
      <circle cx="0" cy="0" r="108" fill="none" stroke="${p}" stroke-width="1.1" stroke-dasharray="4 6" opacity="0.28"/>
      <rect x="-78" y="-68" width="66" height="54" rx="10" fill="${p}" fill-opacity="0.08" stroke="${p}" stroke-width="1.5" opacity="0.58"/>
      <rect x="12" y="-68" width="66" height="54" rx="10" fill="${s}" fill-opacity="0.07" stroke="${s}" stroke-width="1.4" opacity="0.48"/>
      <rect x="-78" y="14" width="66" height="54" rx="10" fill="${s}" fill-opacity="0.07" stroke="${s}" stroke-width="1.4" opacity="0.48"/>
      <rect x="12" y="14" width="66" height="54" rx="10" fill="#C85A32" fill-opacity="0.09" stroke="#C85A32" stroke-width="1.5" opacity="0.6"/>
      <path d="M -12 -41 C 0 -41, 0 -41, 12 -41" fill="none" stroke="${p}" stroke-width="1.6" opacity="0.55"/>
      <path d="M 45 -14 C 45 0, 45 0, 45 14" fill="none" stroke="#C85A32" stroke-width="1.6" opacity="0.55"/>
      <path d="M -45 -14 C -45 0, -45 0, -45 14" fill="none" stroke="${s}" stroke-width="1.5" opacity="0.48"/>
      <circle cx="-12" cy="-41" r="3.5" fill="${p}" opacity="0.72"/>
      <circle cx="12" cy="-41" r="3.5" fill="${s}" opacity="0.72"/>
      <circle cx="45" cy="14" r="3.5" fill="#C85A32" opacity="0.78"/>
      <circle cx="-45" cy="14" r="3.5" fill="${p}" opacity="0.72"/>
    </g>`;
  }

  return `
  <g transform="translate(${cx}, ${cy})" opacity="0.92">
    <circle cx="0" cy="0" r="106" fill="none" stroke="${p}" stroke-width="1.2" opacity="0.28"/>
    <circle cx="0" cy="0" r="78" fill="none" stroke="${s}" stroke-width="1.2" stroke-dasharray="5 5" opacity="0.34"/>
    <circle cx="0" cy="0" r="46" fill="${p}" fill-opacity="0.06" stroke="${p}" stroke-width="1.4" opacity="0.45"/>
    <line x1="-114" y1="0" x2="114" y2="0" stroke="#2C3E4C" stroke-width="1" opacity="0.2"/>
    <line x1="0" y1="-114" x2="0" y2="114" stroke="#2C3E4C" stroke-width="1" opacity="0.2"/>
    <path d="M -88 18 C -56 -48, -22 46, 0 0 C 24 -48, 56 44, 88 -18" fill="none" stroke="${s}" stroke-width="2.2" stroke-linecap="round" opacity="0.62"/>
    <circle cx="-88" cy="18" r="4.5" fill="${s}" opacity="0.7"/>
    <circle cx="0" cy="0" r="5.5" fill="${p}" opacity="0.8"/>
    <circle cx="88" cy="-18" r="4.5" fill="${s}" opacity="0.7"/>
  </g>`;
}

function buildCoverSvg(note) {
  const {
    slug,
    title,
    summary,
    category,
    date,
    readingTimeLabel,
    series,
  } = note;

  const palette = CATEGORY_PALETTES[category] || CATEGORY_PALETTES.Learnings;
  const rng = createRng(hashSlug(slug));

  const wash1X = 950 + Math.round((rng() - 0.5) * 140);
  const wash1Y = 175 + Math.round((rng() - 0.5) * 90);
  const wash2X = 160 + Math.round((rng() - 0.5) * 120);
  const wash2Y = 510 + Math.round((rng() - 0.5) * 70);
  const wash3X = 1040 + Math.round((rng() - 0.5) * 90);
  const wash3Y = 470 + Math.round((rng() - 0.5) * 60);

  const catLabel = String(category || 'NOTE').toUpperCase();
  const catPillWidth = Math.max(120, Math.round(measureText(catLabel, 13, false) * 1.15 + 52));

  const seriesLabel =
    series && typeof series.part === 'number' && typeof series.total === 'number'
      ? `PART ${series.part} OF ${series.total}`
      : null;
  const seriesPillX = 80 + catPillWidth + 12;
  const seriesPillWidth = seriesLabel
    ? Math.round(measureText(seriesLabel, 12, false) * 1.15 + 32)
    : 0;

  const metaRight = `${formatShortDate(date)} · ${readingTimeLabel.toUpperCase()}`;

  const titleMaxWidth = 775;
  const { fontSize, lineHeight, maxLines } = pickTitleMetrics(title);
  const titleLines = wrapText(title, titleMaxWidth, fontSize, maxLines, true);
  const titleBlockHeight = titleLines.length * lineHeight;

  const showSummary = Boolean(summary && titleLines.length <= 3);
  const summaryFontSize = 20;
  const summaryLineHeight = 29;
  const summaryLines = showSummary
    ? wrapText(summary, 760, summaryFontSize, 2, false)
    : [];
  const summaryBlockHeight = summaryLines.length > 0 ? 22 + summaryLines.length * summaryLineHeight : 0;

  const accentBarHeight = 18;
  const totalHeroHeight = accentBarHeight + titleBlockHeight + summaryBlockHeight;
  const heroZoneTop = 136;
  const heroZoneBottom = 498;
  const heroStartY = Math.round(
    heroZoneTop + Math.max(0, (heroZoneBottom - heroZoneTop - totalHeroHeight) / 2)
  );

  const barY = heroStartY;
  const titleFirstBaseline = barY + accentBarHeight + Math.round(fontSize * 0.88);
  const summaryFirstBaseline =
    barY + accentBarHeight + titleBlockHeight + 22 + Math.round(summaryFontSize * 0.78);

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="80" y="${titleFirstBaseline + idx * lineHeight}" font-family="${FONT_SERIF}" font-size="${fontSize}" font-weight="700" fill="#18181B" letter-spacing="-0.8">${escapeXml(line)}</text>`
    )
    .join('\n    ');

  const summarySvg = summaryLines
    .map(
      (line, idx) =>
        `<text x="80" y="${summaryFirstBaseline + idx * summaryLineHeight}" font-family="${FONT_SANS}" font-size="${summaryFontSize}" font-weight="400" fill="#52525B">${escapeXml(line)}</text>`
    )
    .join('\n    ');

  const brushTilt = Math.round((rng() - 0.5) * 32);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <radialGradient id="parchmentBase" cx="35%" cy="32%" r="85%">
      <stop offset="0%" stop-color="#FDFBF7"/>
      <stop offset="52%" stop-color="#FAF7F2"/>
      <stop offset="86%" stop-color="#F2ECE1"/>
      <stop offset="100%" stop-color="#E8DFD1"/>
    </radialGradient>

    <radialGradient id="washPrimary" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${palette.washA}" stop-opacity="0.20"/>
      <stop offset="55%" stop-color="${palette.washA}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${palette.washA}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="washSecondary" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${palette.washB}" stop-opacity="0.18"/>
      <stop offset="55%" stop-color="${palette.washB}" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="${palette.washB}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="washSand" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#E8DFD1" stop-opacity="0.55"/>
      <stop offset="70%" stop-color="#DCE3D8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#FAF7F2" stop-opacity="0"/>
    </radialGradient>

    <pattern id="archGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#2C3E4C" stroke-width="0.7" stroke-opacity="0.06"/>
      <circle cx="0" cy="0" r="0.9" fill="#2C3E4C" fill-opacity="0.11"/>
    </pattern>

    <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${palette.primary}"/>
      <stop offset="100%" stop-color="${palette.secondary}"/>
    </linearGradient>

    <linearGradient id="brushRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.primary}" stop-opacity="0.12"/>
      <stop offset="60%" stop-color="${palette.secondary}" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#E8DFD1" stop-opacity="0"/>
    </linearGradient>

    <clipPath id="cardClip">
      <rect x="28" y="28" width="1144" height="574" rx="20"/>
    </clipPath>
  </defs>

  <!-- Base Parchment Canvas -->
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#parchmentBase)"/>

  <!-- Architectural Grid & Watercolor Washes inside Editorial Frame -->
  <g clip-path="url(#cardClip)">
    <rect x="28" y="28" width="1144" height="574" fill="url(#archGrid)"/>

    <!-- Soft Layered Watercolor Blooms -->
    <ellipse cx="${wash1X}" cy="${wash1Y}" rx="340" ry="260" fill="url(#washPrimary)"/>
    <ellipse cx="${wash2X}" cy="${wash2Y}" rx="360" ry="230" fill="url(#washSecondary)"/>
    <ellipse cx="${wash3X}" cy="${wash3Y}" rx="280" ry="210" fill="url(#washSand)"/>

    <!-- Hand-Swept Watercolor Brush Ribbons -->
    <path d="M 760 ${40 + brushTilt} C 910 ${92 + brushTilt}, 1030 ${12 + brushTilt}, 1210 ${108 + brushTilt} L 1210 ${186 + brushTilt} C 1030 ${90 + brushTilt}, 900 ${160 + brushTilt}, 740 ${112 + brushTilt} Z" fill="url(#brushRibbon)"/>
    <path d="M -20 558 C 190 508, 360 598, 590 546 L 590 640 L -20 640 Z" fill="${palette.secondary}" fill-opacity="0.045"/>

    <!-- Minimalist Architectural Ink Motif -->
    <g transform="translate(1036, 298) scale(0.9) translate(-1036, -298)">
      ${renderMotif(palette.motif, palette, rng)}
    </g>
  </g>

  <!-- Double-Ruled Editorial Studio Frame -->
  <rect x="28" y="28" width="1144" height="574" rx="20" fill="none" stroke="#DFD4C2" stroke-width="1.5"/>
  <rect x="38" y="38" width="1124" height="554" rx="14" fill="none" stroke="#E8DFD1" stroke-width="0.9" stroke-dasharray="2 4" opacity="0.8"/>

  <!-- Subtle Corner Registration Ticks -->
  <g stroke="${palette.primary}" stroke-width="2" stroke-linecap="round" opacity="0.55">
    <path d="M 28 58 L 28 48 Q 28 28 48 28 L 58 28" fill="none"/>
    <path d="M 1142 28 L 1152 28 Q 1172 28 1172 48 L 1172 58" fill="none"/>
    <path d="M 28 572 L 28 582 Q 28 602 48 602 L 58 602" fill="none"/>
    <path d="M 1142 602 L 1152 602 Q 1172 602 1172 582 L 1172 572" fill="none"/>
  </g>

  <!-- Top Eyebrow Row: Category Pill, Optional Series Pill & Date/Reading Time -->
  <g>
    <rect x="80" y="68" width="${catPillWidth}" height="34" rx="17" fill="${palette.pillBg}" stroke="${palette.pillBorder}" stroke-width="1.4"/>
    <circle cx="99" cy="85" r="4" fill="${palette.primary}"/>
    <text x="112" y="90" font-family="${FONT_MONO}" font-size="13" font-weight="700" letter-spacing="1.4" fill="${palette.pillText}">${escapeXml(catLabel)}</text>

    ${
      seriesLabel
        ? `<rect x="${seriesPillX}" y="68" width="${seriesPillWidth}" height="34" rx="17" fill="#F3EDE2" stroke="#D5C8B4" stroke-width="1.2"/>
    <text x="${seriesPillX + seriesPillWidth / 2}" y="89.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="700" letter-spacing="1.2" fill="#3A5A40">${escapeXml(seriesLabel)}</text>`
        : ''
    }

    <text x="1120" y="90" text-anchor="end" font-family="${FONT_MONO}" font-size="13" font-weight="600" letter-spacing="1.2" fill="#635E56">${escapeXml(metaRight)}</text>
  </g>

  <!-- Accent Rule + Title + Optional Excerpt -->
  <g>
    <rect x="80" y="${barY}" width="64" height="4" rx="2" fill="url(#accentBar)"/>
    ${titleSvg}
    ${summarySvg}
  </g>

  <!-- Signature Footer Bar -->
  <g>
    <line x1="80" y1="514" x2="1120" y2="514" stroke="#E2D6C3" stroke-width="1.2"/>

    <!-- Author Monogram Seal (matches site favicon) -->
    <circle cx="105" cy="554" r="23" fill="#FDFBF7" stroke="#DCE3D8" stroke-width="2"/>
    <circle cx="105" cy="554" r="18.5" fill="none" stroke="${palette.primary}" stroke-width="0.9" opacity="0.28"/>
    <text x="105" y="562" text-anchor="middle" font-family="${FONT_SERIF}" font-size="24" font-weight="700" fill="#3A5A40">V</text>

    <!-- Author Signature -->
    <text x="142" y="550" font-family="${FONT_SANS}" font-size="19" font-weight="700" fill="#18181B">Vijith V S</text>
    <text x="142" y="570" font-family="${FONT_SANS}" font-size="13.5" font-weight="400" fill="#52525B">Systems, Mobile &amp; AI Product Engineer</text>

    <!-- Canonical Notes Handle -->
    <text x="1120" y="559" text-anchor="end" font-family="${FONT_MONO}" font-size="14" font-weight="700" fill="#3A5A40">vijithvenganoor.github.io/notes</text>
  </g>
</svg>`;
}

async function main() {
  if (!fs.existsSync(NOTES_DIR)) {
    console.warn(`Notes directory not found: ${NOTES_DIR}`);
    return;
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const files = fs
    .readdirSync(NOTES_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b));

  let generatedCount = 0;
  let skippedCount = 0;

  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const fullPath = path.join(NOTES_DIR, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(raw);

    const defaultPublicPath = `/images/notes/${slug}-cover.png`;
    const customCover =
      typeof data.coverImage === 'string' && data.coverImage.trim().length > 0
        ? data.coverImage.trim()
        : '';

    if (customCover && customCover !== defaultPublicPath) {
      skippedCount += 1;
      console.log(`Skipped (custom coverImage): ${slug} -> ${customCover}`);
      continue;
    }

    const wordCount = countWords(content);
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

    const note = {
      slug,
      title: typeof data.title === 'string' ? data.title : slug,
      summary: typeof data.summary === 'string' ? data.summary : '',
      category: typeof data.category === 'string' ? data.category : 'Learnings',
      date: typeof data.date === 'string' ? data.date : '2026-01-01',
      readingTimeLabel: `${readingTimeMinutes} min read`,
      series:
        data.series && typeof data.series === 'object' && !Array.isArray(data.series)
          ? data.series
          : undefined,
    };

    const svg = buildCoverSvg(note);
    const outFile = path.join(OUTPUT_DIR, `${slug}-cover.png`);

    await sharp(Buffer.from(svg))
      .resize(WIDTH, HEIGHT)
      .png({ compressionLevel: 9 })
      .toFile(outFile);

    generatedCount += 1;
    console.log(`Generated cover (1200x630): public/images/notes/${slug}-cover.png`);
  }

  console.log(
    `Note covers complete: ${generatedCount} generated, ${skippedCount} skipped.`
  );
}

main().catch((err) => {
  console.error('Failed to generate note covers:', err);
  process.exit(1);
});
