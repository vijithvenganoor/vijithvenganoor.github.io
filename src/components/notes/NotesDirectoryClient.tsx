'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Clock,
  Calendar,
  ArrowRight,
  Sparkles,
  BookOpen,
  Tag,
  X,
} from 'lucide-react';
import {
  NOTE_CATEGORIES,
  formatNoteDate,
  type NoteMeta,
  type NoteCategoryFilter,
} from '@/lib/notesTypes';

interface NotesDirectoryClientProps {
  notes: NoteMeta[];
}

export default function NotesDirectoryClient({ notes }: NotesDirectoryClientProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<NoteCategoryFilter>('All');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      for (const tag of note.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((note) => {
      if (activeCategory !== 'All' && note.category !== activeCategory) {
        return false;
      }
      if (activeTag && !note.tags.includes(activeTag)) {
        return false;
      }
      if (!q) return true;
      const haystack = `${note.title} ${note.summary} ${note.category} ${note.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [notes, query, activeCategory, activeTag]);

  const showFeaturedBanner =
    activeCategory === 'All' && !activeTag && query.trim() === '';
  const featuredNote = useMemo(
    () => (showFeaturedBanner ? filteredNotes.find((n) => n.featured) ?? filteredNotes[0] : null),
    [filteredNotes, showFeaturedBanner]
  );

  const gridNotes = useMemo(() => {
    if (!featuredNote) return filteredNotes;
    return filteredNotes.filter((n) => n.slug !== featuredNote.slug);
  }, [filteredNotes, featuredNote]);

  return (
    <div className="space-y-8 min-w-0 max-w-full">
      {/* Search + Category Controls */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4 border border-parchment-300/90">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes by AI engineering, architecture, C#, Kotlin, tags..."
              aria-label="Search engineering notes"
              className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-2xl bg-parchment-50 border border-parchment-300 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-terracotta-500 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-charcoal-400 hover:text-charcoal-800"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-charcoal-500 shrink-0 px-1">
            <BookOpen className="w-3.5 h-3.5 text-sage-700" />
            <span>
              {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'}
            </span>
          </div>
        </div>

        {/* Category Filter Pills (Mobile scrollable without overflow) */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 pb-0.5 max-w-full">
          {NOTE_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 whitespace-nowrap min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold border transition-all ${
                  active
                    ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900 shadow-sm'
                    : 'bg-parchment-50/90 text-charcoal-700 border-parchment-300 hover:border-terracotta-500/60 hover:text-charcoal-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Optional Tag Filter Strip */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-parchment-300/70">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-charcoal-500 mr-1">
              <Tag className="w-3 h-3 text-terracotta-600" />
              Tags:
            </span>
            {allTags.map((tag) => {
              const isSelected = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(isSelected ? null : tag)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono transition-colors border ${
                    isSelected
                      ? 'bg-terracotta-600 text-parchment-50 border-terracotta-600'
                      : 'bg-parchment-200/70 text-charcoal-700 border-parchment-300 hover:border-terracotta-500/50'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
            {activeTag && (
              <button
                type="button"
                onClick={() => setActiveTag(null)}
                className="text-[11px] font-mono text-terracotta-700 hover:underline ml-1"
              >
                Clear tag
              </button>
            )}
          </div>
        )}
      </div>

      {/* Featured Highlight Card */}
      {featuredNote && (
        <Link
          href={`/notes/${featuredNote.slug}/`}
          className="group block rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-parchment-50 via-parchment-100 to-sage-50/80 border border-parchment-300 hover:border-terracotta-500/50 shadow-watercolor hover:shadow-xl transition-all duration-300"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta-50 border border-terracotta-200 text-terracotta-700 text-[11px] font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Featured Note • {featuredNote.category}</span>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-charcoal-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-sage-700" />
                {formatNoteDate(featuredNote.date)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                {featuredNote.readingTimeLabel}
              </span>
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-charcoal-900 group-hover:text-terracotta-700 transition-colors leading-snug mb-3">
            {featuredNote.title}
          </h2>

          <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed mb-5 max-w-3xl">
            {featuredNote.summary}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {featuredNote.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-parchment-200/80 text-charcoal-800 border border-parchment-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-terracotta-700 group-hover:translate-x-1 transition-transform">
              <span>Read Note</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </Link>
      )}

      {/* Article Grid */}
      {gridNotes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gridNotes.map((note) => (
            <Link
              key={note.slug}
              href={`/notes/${note.slug}/`}
              className="group glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between min-w-0 border border-parchment-300/90"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-sage-50 text-sage-800 border border-sage-200">
                    {note.category}
                  </span>
                  <div className="flex items-center gap-2.5 text-[11px] font-mono text-charcoal-500">
                    <span>{formatNoteDate(note.date)}</span>
                    <span>•</span>
                    <span>{note.readingTimeLabel}</span>
                  </div>
                </div>

                <h2 className="text-lg sm:text-xl font-extrabold text-charcoal-900 group-hover:text-terracotta-700 transition-colors leading-snug">
                  {note.title}
                </h2>

                <p className="text-sm text-charcoal-600 leading-relaxed line-clamp-3">
                  {note.summary}
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-parchment-300/70 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {note.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-parchment-200/80 text-charcoal-700 border border-parchment-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-terracotta-700 group-hover:translate-x-1 transition-transform shrink-0">
                  <span>Read</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        !featuredNote && (
          <div className="glass-panel rounded-3xl p-8 text-center space-y-3 border border-parchment-300">
            <p className="text-base font-bold text-charcoal-900">
              No engineering notes match your current filter.
            </p>
            <p className="text-sm text-charcoal-600">
              Try clearing your search query or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
                setActiveTag(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-mono font-semibold bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )
      )}
    </div>
  );
}
