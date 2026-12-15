'use client';

import React, { useEffect, useRef } from 'react';

interface NoteBodyClientProps {
  html: string;
}

const LANGUAGE_LABELS: Record<string, string> = {
  csharp: 'C#',
  cs: 'C#',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  javascript: 'JavaScript',
  kotlin: 'Kotlin',
  kt: 'Kotlin',
  json: 'JSON',
  sql: 'SQL',
  bash: 'Bash',
  sh: 'Shell',
  css: 'CSS',
  html: 'HTML',
  xml: 'XML',
  yaml: 'YAML',
};

function detectCodeLanguage(codeEl: HTMLElement): string {
  const classes = Array.from(codeEl.classList);
  for (const cls of classes) {
    if (cls.startsWith('language-')) {
      const raw = cls.replace('language-', '').toLowerCase();
      return LANGUAGE_LABELS[raw] ?? raw.toUpperCase();
    }
  }
  return 'Code';
}

export default function NoteBodyClient({ html }: NoteBodyClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    // Enhance code blocks with language badge + 1-click Copy button
    const preBlocks = Array.from(root.querySelectorAll('pre'));
    for (const pre of preBlocks) {
      if (pre.parentElement?.classList.contains('note-code-shell')) continue;

      const shell = document.createElement('div');
      shell.className = 'note-code-shell';

      const codeEl = pre.querySelector('code');
      const langLabel = codeEl ? detectCodeLanguage(codeEl) : 'Code';

      const bar = document.createElement('div');
      bar.className =
        'flex items-center justify-between px-3.5 py-2 bg-[#262220] dark:bg-[#191614] border-b border-stone-700/70 dark:border-[#2F2A25] text-[11px] font-mono text-stone-300';

      const badge = document.createElement('span');
      badge.className = 'uppercase tracking-wider font-semibold text-amber-300/90';
      badge.textContent = langLabel;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className =
        'px-2.5 py-1 rounded-md bg-stone-800 hover:bg-terracotta-600 text-stone-100 dark:hover:text-[#141210] border border-stone-600/80 transition-colors font-mono text-[11px] font-semibold';
      copyBtn.textContent = 'Copy';

      copyBtn.addEventListener('click', async () => {
        const text = codeEl?.innerText ?? pre.innerText ?? '';
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = 'Copied';
          copyBtn.classList.add('bg-sage-700', 'border-sage-600', 'dark:text-[#141210]');
          window.setTimeout(() => {
            copyBtn.textContent = 'Copy';
            copyBtn.classList.remove('bg-sage-700', 'border-sage-600', 'dark:text-[#141210]');
          }, 1800);
        } catch {
          copyBtn.textContent = 'Failed';
          window.setTimeout(() => {
            copyBtn.textContent = 'Copy';
          }, 1500);
        }
      });

      bar.appendChild(badge);
      bar.appendChild(copyBtn);

      pre.parentNode?.insertBefore(shell, pre);
      shell.appendChild(bar);
      shell.appendChild(pre);
    }

    // Wrap tables inside horizontal scroll containers for safe mobile viewports
    const tables = Array.from(root.querySelectorAll('table'));
    for (const table of tables) {
      if (table.parentElement?.dataset.tableScroll === 'true') continue;
      const wrapper = document.createElement('div');
      wrapper.dataset.tableScroll = 'true';
      wrapper.className =
        'w-full max-w-full overflow-x-auto my-6 rounded-2xl border border-parchment-300';
      table.parentNode?.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }
  }, [html]);

  return (
    <div
      ref={containerRef}
      className="note-prose"
      // HTML generated strictly from local build-time Markdown files (allowDangerousHtml omitted)
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
