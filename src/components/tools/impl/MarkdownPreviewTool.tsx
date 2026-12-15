'use client';

import React, { useState, useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Download, Sparkles } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';

const SAMPLE_MD = `# Utility Suite Notes

Built with **warm alabaster parchment** (\`#FAF7F2\`) and *100% client-side* tooling.

## Checklist
- [x] Zero backend uploads
- [x] GitHub-Flavored Markdown tables
- [ ] Export clean HTML or Markdown

| Shortcut | Action |
| --- | --- |
| \`Ctrl+K\` | Open Quick Command Palette |
| \`Esc\` | Close modal |

> Privacy-first software runs right where your data already lives.
`;

export default function MarkdownPreviewTool() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);

  const renderedHtml = useMemo(() => {
    const raw = marked.parse(markdown, { gfm: true, breaks: true }) as string;
    if (typeof window === 'undefined') return raw;
    return DOMPurify.sanitize(raw);
  }, [markdown]);

  const stats = useMemo(() => {
    const words = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
    const chars = markdown.length;
    const readMin = Math.max(1, Math.ceil(words / 200));
    return { words, chars, readMin };
  }, [markdown]);

  const fullHtmlDoc = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Markdown Export</title></head>
<body style="font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6;">
${renderedHtml}
</body>
</html>`;

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-charcoal-600">
          <span>
            <strong className="text-charcoal-900">{stats.words}</strong> words
          </span>
          <span>•</span>
          <span>
            <strong className="text-charcoal-900">{stats.chars}</strong> chars
          </span>
          <span>•</span>
          <span>
            ~<strong className="text-sage-700">{stats.readMin} min</strong> read
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMarkdown(SAMPLE_MD)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
          <CopyButton text={renderedHtml} label="Copy HTML" />
          <button
            type="button"
            onClick={() => downloadTextFile(markdown, 'document.md', 'text/markdown')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-900"
          >
            <Download className="w-3.5 h-3.5" />
            .md
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(fullHtmlDoc, 'document.html', 'text/html')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 hover:bg-sage-800 text-parchment-50"
          >
            <Download className="w-3.5 h-3.5" />
            .html
          </button>
        </div>
      </ToolPanel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Markdown Input (GFM)</span>
            <button type="button" onClick={() => setMarkdown('')} className="hover:text-terracotta-600">
              Clear
            </button>
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            rows={18}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
            Live Preview
          </div>
          <div
            className="p-4 rounded-xl bg-parchment-100 border border-parchment-300 min-h-[380px] max-h-[460px] overflow-y-auto text-sm text-charcoal-800 leading-relaxed space-y-3 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h1]:text-charcoal-900 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-charcoal-900 [&_h3]:text-base [&_h3]:font-bold [&_code]:font-mono [&_code]:text-xs [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-parchment-200 [&_pre]:p-3 [&_pre]:rounded-xl [&_pre]:bg-[#18181B] dark:[&_pre]:bg-[#0D0C0B] [&_pre]:text-[#FAF7F2] dark:[&_pre]:text-[#F2ECE1] [&_pre]:overflow-x-auto [&_blockquote]:border-l-4 [&_blockquote]:border-terracotta-600 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-charcoal-600 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-parchment-300 [&_th]:bg-parchment-200 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-parchment-300 [&_td]:px-2.5 [&_td]:py-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-terracotta-600 [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        </ToolPanel>
      </div>
    </div>
  );
}
