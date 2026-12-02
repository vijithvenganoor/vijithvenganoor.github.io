'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { getToolBySlug } from '@/lib/toolsRegistry';
import ToolShell from './ToolShell';

function ToolLoadingSkeleton() {
  return (
    <div className="rounded-2xl bg-parchment-50/90 border border-parchment-300 p-8 text-center font-mono text-xs text-charcoal-500 animate-pulse">
      Loading client-side tool...
    </div>
  );
}

const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  'json-formatter': dynamic(() => import('./impl/JsonFormatterTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'jwt-decoder': dynamic(() => import('./impl/JwtDecoderTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'uuid-generator': dynamic(() => import('./impl/UuidGeneratorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  base64: dynamic(() => import('./impl/Base64Tool'), {
    loading: ToolLoadingSkeleton,
  }),
  'text-diff': dynamic(() => import('./impl/TextDiffTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'regex-tester': dynamic(() => import('./impl/RegexTesterTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'hash-generator': dynamic(() => import('./impl/HashGeneratorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'url-encoder': dynamic(() => import('./impl/UrlEncoderTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'code-formatter': dynamic(() => import('./impl/CodeFormatterTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'image-converter': dynamic(() => import('./impl/ImageConverterTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'image-compressor': dynamic(() => import('./impl/ImageCompressorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'app-icon-generator': dynamic(() => import('./impl/AppIconGeneratorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'qr-generator': dynamic(() => import('./impl/QrGeneratorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'svg-optimizer': dynamic(() => import('./impl/SvgOptimizerTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'color-palette': dynamic(() => import('./impl/ColorPaletteTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'images-to-pdf': dynamic(() => import('./impl/ImagesToPdfTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'pdf-splitter': dynamic(() => import('./impl/PdfSplitterTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'markdown-preview': dynamic(() => import('./impl/MarkdownPreviewTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'case-converter': dynamic(() => import('./impl/CaseConverterTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'word-counter': dynamic(() => import('./impl/WordCounterTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'password-generator': dynamic(() => import('./impl/PasswordGeneratorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'swing-trade-calculator': dynamic(() => import('./impl/SwingTradeCalculatorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'sip-calculator': dynamic(() => import('./impl/SipCalculatorTool'), {
    loading: ToolLoadingSkeleton,
  }),
  'timestamp-converter': dynamic(() => import('./impl/TimestampConverterTool'), {
    loading: ToolLoadingSkeleton,
  }),
};

export default function ToolRenderer({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  const Component = TOOL_COMPONENTS[slug];

  if (!tool || !Component) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-mono text-sm text-charcoal-700">
        Tool not found.
      </div>
    );
  }

  return (
    <ToolShell tool={tool}>
      <Component />
    </ToolShell>
  );
}
