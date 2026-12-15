'use client';

import React, { useState } from 'react';
import { Check, Link2, Share2, ExternalLink } from 'lucide-react';

interface NoteShareBarProps {
  title: string;
  slug: string;
}

export default function NoteShareBar({ title, slug }: NoteShareBarProps) {
  const [copied, setCopied] = useState(false);

  const canonicalUrl = `https://vijithvenganoor.github.io/notes/${slug}/`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${title} — by @vijithvs`
  )}&url=${encodeURIComponent(canonicalUrl)}`;

  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    canonicalUrl
  )}`;

  return (
    <div className="mt-10 pt-6 border-t border-parchment-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
        <Share2 className="w-3.5 h-3.5 text-terracotta-600" />
        <span>Share This Note</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyLink}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-parchment-200/90 hover:bg-charcoal-900 hover:text-parchment-50 dark:hover:text-[#141210] text-charcoal-900 border border-parchment-300 text-xs font-mono font-semibold transition-colors"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-sage-700" />
          ) : (
            <Link2 className="w-3.5 h-3.5 text-terracotta-600" />
          )}
          <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
        </button>

        <a
          href={xShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-semibold transition-colors"
        >
          <span>Share on X</span>
          <ExternalLink className="w-3 h-3 opacity-80" />
        </a>

        <a
          href={linkedInShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage-700 hover:bg-sage-800 text-parchment-50 text-xs font-mono font-semibold transition-colors"
        >
          <span>Share on LinkedIn</span>
          <ExternalLink className="w-3 h-3 opacity-80" />
        </a>
      </div>
    </div>
  );
}
