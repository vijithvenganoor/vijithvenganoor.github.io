import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import ContactFooter from '@/components/sections/ContactFooter';
import JsonLd from '@/components/JsonLd';
import NotesDirectoryClient from '@/components/notes/NotesDirectoryClient';
import { getAllNotesMeta } from '@/lib/notes';
import { BookOpen, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Engineering Notes & Build Logs | Vijith V S',
  description:
    'Practical field notes on AI engineering, spec-driven development, distributed systems, .NET architecture, Android overlays, and zero-backend web tools.',
  alternates: {
    canonical: 'https://vijithvenganoor.github.io/notes/',
  },
  openGraph: {
    title: 'Engineering Notes & Build Logs | Vijith V S',
    description:
      'Practical field notes on AI engineering, spec-driven development, distributed systems, .NET architecture, Android overlays, and zero-backend web tools.',
    url: 'https://vijithvenganoor.github.io/notes/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Engineering Notes & Build Logs | Vijith V S',
    description:
      'Practical field notes on AI engineering, spec-driven development, distributed systems, .NET architecture, Android overlays, and zero-backend web tools.',
  },
};

export default function NotesIndexPage() {
  const notes = getAllNotesMeta();

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Engineering Notes & Build Logs',
    description:
      'Practical lessons on distributed systems, .NET backend architecture, Android native overlays, AI workflows, and zero-backend web engineering.',
    url: 'https://vijithvenganoor.github.io/notes/',
    author: {
      '@type': 'Person',
      name: 'Vijith VS',
      url: 'https://vijithvenganoor.github.io/',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://vijithvenganoor.github.io/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Notes',
        item: 'https://vijithvenganoor.github.io/notes/',
      },
    ],
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col">
      <JsonLd data={collectionSchema} />
      <JsonLd data={breadcrumbSchema} />
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 min-w-0">
        {/* Editorial Header */}
        <header className="mb-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-50 border border-sage-200 text-sage-800 text-xs font-mono font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5 text-sage-700" />
              <span>Markdown Build Logs</span>
            </span>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-charcoal-600 hover:text-terracotta-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </Link>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-charcoal-900 leading-tight">
            Engineering Notes{' '}
            <span className="font-serif italic font-normal text-terracotta-600">
              &amp; Build Logs
            </span>
          </h1>

          <p className="text-base sm:text-lg text-charcoal-600 max-w-3xl leading-relaxed">
            Practical lessons on distributed systems, .NET backend architecture, Android native
            overlays, AI workflows, and zero-backend web engineering.
          </p>
        </header>

        <NotesDirectoryClient notes={notes} />
      </main>

      <ContactFooter />
    </div>
  );
}
