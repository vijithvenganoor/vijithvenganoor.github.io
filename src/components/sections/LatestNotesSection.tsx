import Link from 'next/link';
import { BookOpen, ArrowRight, Clock, Calendar } from 'lucide-react';
import { formatNoteDate, type NoteMeta } from '@/lib/notesTypes';

interface LatestNotesSectionProps {
  notes: NoteMeta[];
}

export default function LatestNotesSection({ notes }: LatestNotesSectionProps) {
  if (notes.length === 0) return null;

  return (
    <section
      id="notes"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full min-w-0 overflow-hidden"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="space-y-3 min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-50 border border-sage-200 text-sage-800 text-xs font-mono font-semibold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5 text-sage-700" />
            <span>Build Logs &amp; Field Notes</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-charcoal-900">
            Latest Engineering{' '}
            <span className="font-serif italic font-normal text-terracotta-600">Notes</span>
          </h2>
          <p className="text-sm sm:text-base text-charcoal-600 max-w-2xl">
            Deep dives into distributed systems, .NET backend architecture, Android Kotlin overlays,
            and zero-backend web engineering.
          </p>
        </div>

        <Link
          href="/notes/"
          className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-full bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600 text-xs font-mono font-semibold transition-colors shadow-sm whitespace-nowrap shrink-0"
        >
          <span>Read all notes →</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {notes.map((note) => (
          <Link
            key={note.slug}
            href={`/notes/${note.slug}/`}
            className="group glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between min-w-0 border border-parchment-300/90"
          >
            <div className="space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-terracotta-50 text-terracotta-700 border border-terracotta-200/80">
                  {note.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-charcoal-500">
                  <Clock className="w-3 h-3 text-terracotta-600" />
                  {note.readingTimeLabel}
                </span>
              </div>

              <h3 className="text-lg font-extrabold text-charcoal-900 group-hover:text-terracotta-700 transition-colors leading-snug">
                {note.title}
              </h3>

              <p className="text-sm text-charcoal-600 leading-relaxed line-clamp-3">
                {note.summary}
              </p>
            </div>

            <div className="pt-4 mt-5 border-t border-parchment-300/70 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {note.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-parchment-200/80 text-charcoal-700 border border-parchment-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1 text-charcoal-500">
                  <Calendar className="w-3 h-3 text-sage-700" />
                  {formatNoteDate(note.date)}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-terracotta-700 group-hover:translate-x-1 transition-transform">
                  <span>Read</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
