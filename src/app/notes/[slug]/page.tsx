import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import ContactFooter from '@/components/sections/ContactFooter';
import JsonLd from '@/components/JsonLd';
import NoteBodyClient from '@/components/notes/NoteBodyClient';
import NoteShareBar from '@/components/notes/NoteShareBar';
import {
  getAllNoteSlugs,
  getNoteBySlug,
  formatNoteDate,
  type NoteMeta,
  type NoteSeries,
} from '@/lib/notes';
import { TOOLS_REGISTRY } from '@/lib/toolsRegistry';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Layers,
  ListTree,
  Wrench,
} from 'lucide-react';

const SITE_URL = 'https://vijithvenganoor.github.io';

interface NotePageProps {
  params: { slug: string };
}

function resolveNoteCover(article: {
  slug: string;
  title: string;
  coverImage?: string;
  coverAlt?: string;
}) {
  const rawPath = article.coverImage?.trim() || `/images/notes/${article.slug}-cover.png`;
  const isAbsolute = /^https?:\/\//i.test(rawPath);
  const localSrc = isAbsolute ? rawPath : rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const absoluteUrl = isAbsolute ? rawPath : `${SITE_URL}${localSrc}`;
  const alt = article.coverAlt?.trim() || `${article.title} — Engineering note by Vijith V S`;
  return { localSrc, absoluteUrl, alt };
}

export async function generateStaticParams() {
  return getAllNoteSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: NotePageProps): Promise<Metadata> {
  const article = await getNoteBySlug(params.slug);
  if (!article) {
    return {
      title: 'Note Not Found | Vijith V S',
    };
  }

  const canonicalUrl = `${SITE_URL}/notes/${article.slug}/`;
  const pageTitle = article.seoTitle || `${article.title} | Vijith V S`;
  const socialTitle = article.seoTitle || article.title;
  const cover = resolveNoteCover(article);

  return {
    title: pageTitle,
    description: article.summary,
    keywords: article.tags,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title: socialTitle,
      description: article.summary,
      url: canonicalUrl,
      type: 'article',
      publishedTime: article.date,
      modifiedTime: article.updatedAt,
      tags: article.tags,
      authors: ['Vijith V S'],
      images: [
        {
          url: cover.absoluteUrl,
          width: 1200,
          height: 630,
          alt: cover.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: article.summary,
      images: [cover.absoluteUrl],
    },
  };
}

function SeriesRoadmapBox({
  series,
  seriesNotes,
  currentSlug,
  className = '',
}: {
  series: NoteSeries;
  seriesNotes: NoteMeta[];
  currentSlug: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={`${series.name} series navigation`}
      className={`rounded-2xl bg-parchment-50/90 border border-parchment-300 p-5 shadow-sm space-y-3 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-parchment-200">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-terracotta-600 shrink-0" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-sage-800">
            Series Roadmap (Part {series.part} of {series.total})
          </span>
        </div>
        <span className="text-xs font-serif italic text-charcoal-600 truncate">
          {series.name}
        </span>
      </div>

      <ol className="space-y-1.5">
        {seriesNotes.map((item) => {
          const isCurrent = item.slug === currentSlug;
          const partNumber = item.series?.part ?? 1;
          return (
            <li
              key={item.slug}
              className={`group flex items-center gap-3 rounded-xl px-3 text-sm border transition-all ${
                isCurrent
                  ? 'bg-parchment-200/80 border-terracotta-600/50 text-charcoal-900 font-bold'
                  : 'bg-parchment-50/60 border-transparent hover:bg-parchment-200/50 hover:border-parchment-300 text-charcoal-700'
              }`}
            >
              <Link
                href={`/notes/${item.slug}/`}
                aria-current={isCurrent ? 'page' : undefined}
                className="flex flex-1 items-center justify-between gap-3 py-2 min-w-0"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                      isCurrent
                        ? 'bg-terracotta-600 text-parchment-50'
                        : 'bg-parchment-200 text-sage-800 border border-parchment-300'
                    }`}
                  >
                    Part {partNumber}
                  </span>
                  <span className="sr-only">: </span>
                  <span className="truncate group-hover:text-terracotta-700 transition-colors">
                    {item.title}
                  </span>
                </span>
                {!isCurrent && (
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-charcoal-400 group-hover:text-terracotta-700 group-hover:translate-x-0.5 transition-all" />
                )}
              </Link>
              {isCurrent && (
                <span className="shrink-0 text-[11px] font-mono font-semibold text-terracotta-700">
                  Current
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default async function NoteArticlePage({ params }: NotePageProps) {
  const article = await getNoteBySlug(params.slug);
  if (!article) {
    notFound();
  }

  const canonicalUrl = `${SITE_URL}/notes/${article.slug}/`;
  const cover = resolveNoteCover(article);
  const relatedToolDefs = article.relatedTools
    .map((slug) => TOOLS_REGISTRY.find((t) => t.slug === slug))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));

  const techArticleSchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: article.title,
    description: article.summary,
    image: {
      '@type': 'ImageObject',
      url: cover.absoluteUrl,
      width: 1200,
      height: 630,
    },
    datePublished: article.date,
    dateModified: article.updatedAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    author: {
      '@type': 'Person',
      name: 'Vijith V S',
      url: `${SITE_URL}/`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Vijith V S',
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icons/icon-512.png`,
        width: 512,
        height: 512,
      },
    },
    keywords: article.tags.join(', '),
    ...(article.series
      ? { isPartOf: { '@type': 'CreativeWorkSeries', name: article.series.name } }
      : {}),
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
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: canonicalUrl,
      },
    ],
  };

  const faqs = article.faqs && article.faqs.length > 0 ? article.faqs : null;
  const faqSchema = faqs
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      }
    : null;

  const seriesData =
    article.series && article.seriesNotes && article.seriesNotes.length > 0
      ? { series: article.series, seriesNotes: article.seriesNotes }
      : null;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col">
      <JsonLd data={techArticleSchema} />
      <JsonLd data={breadcrumbSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 min-w-0">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-charcoal-500 mb-6 min-w-0"
        >
          <Link href="/" className="hover:text-terracotta-700 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/notes/" className="hover:text-terracotta-700 transition-colors">
            Notes
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-charcoal-800 font-semibold truncate max-w-[260px] sm:max-w-md">
            {article.title}
          </span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-start gap-10 min-w-0">
          {/* Article Column */}
          <article className="flex-1 min-w-0 max-w-3xl">
            <header className="space-y-4 pb-8 mb-8 border-b border-parchment-300">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-sage-50 text-sage-800 border border-sage-200">
                  {article.category}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-600">
                  <Calendar className="w-3.5 h-3.5 text-sage-700" />
                  <time dateTime={article.date}>{formatNoteDate(article.date)}</time>
                </span>
                <span className="text-charcoal-400">•</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-charcoal-600">
                  <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                  <span>{article.readingTimeLabel}</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-charcoal-900 leading-tight">
                {article.title}
              </h1>

              <p className="text-base sm:text-lg text-charcoal-600 leading-relaxed font-serif italic">
                {article.summary}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-parchment-200/80 text-charcoal-800 border border-parchment-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </header>

            {/* Featured Editorial Cover Plate (1200x630 for Discover & Rich Previews) */}
            <figure className="mb-8">
              <div className="rounded-2xl p-1.5 sm:p-2 bg-parchment-50/95 dark:bg-[#1E1B18] border border-parchment-300 dark:border-[#3A332C] shadow-watercolor overflow-hidden">
                <img
                  src={cover.localSrc}
                  alt={cover.alt}
                  width={1200}
                  height={630}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  className="block w-full h-auto aspect-[1200/630] object-cover rounded-xl border border-parchment-200/80 dark:border-[#2F2A25] dark:brightness-[0.94] dark:contrast-[1.03]"
                />
              </div>
            </figure>

            {/* Series Roadmap Box (Top) */}
            {seriesData && (
              <SeriesRoadmapBox
                series={seriesData.series}
                seriesNotes={seriesData.seriesNotes}
                currentSlug={article.slug}
                className={article.factsCheckedAt ? 'mb-3' : 'mb-8'}
              />
            )}

            {article.factsCheckedAt && (
              <p className="mb-8 text-xs font-mono text-charcoal-600">
                Tool facts checked:{' '}
                <time dateTime={article.factsCheckedAt}>
                  {formatNoteDate(article.factsCheckedAt)}
                </time>
              </p>
            )}

            {/* Mobile Collapsible Table of Contents */}
            {article.headings.length > 0 && (
              <details className="lg:hidden mb-8 rounded-2xl bg-parchment-200/60 border border-parchment-300 p-4">
                <summary className="cursor-pointer font-mono text-xs font-bold uppercase tracking-wider text-charcoal-900 flex items-center gap-2 select-none">
                  <ListTree className="w-4 h-4 text-terracotta-600" />
                  <span>On this page</span>
                </summary>
                <ul className="mt-3 space-y-2 border-t border-parchment-300 pt-3">
                  {article.headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
                      <a
                        href={`#${h.id}`}
                        className="block text-sm text-charcoal-700 hover:text-terracotta-700 transition-colors"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {/* Compiled Sanitized Markdown Body */}
            <NoteBodyClient html={article.html} />

            {/* Share Bar */}
            <NoteShareBar title={article.title} slug={article.slug} />

            {/* Related Live Tools Cards */}
            {relatedToolDefs.length > 0 && (
              <section className="mt-12 pt-8 border-t border-parchment-300 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-sage-700" />
                    <h2 className="text-lg font-extrabold text-charcoal-900">
                      Try Related Live Tools
                    </h2>
                  </div>
                  <Link
                    href="/tools/"
                    className="text-xs font-mono font-semibold text-terracotta-700 hover:underline"
                  >
                    All 44 Tools →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {relatedToolDefs.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}/`}
                      className="group rounded-2xl p-4 bg-parchment-50/90 border border-parchment-300 hover:border-terracotta-500/60 hover:shadow-md transition-all flex flex-col justify-between gap-2 min-w-0"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-mono font-bold text-sage-700 uppercase tracking-wider">
                          {tool.category}
                        </div>
                        <div className="text-sm font-bold text-charcoal-900 group-hover:text-terracotta-700 transition-colors truncate">
                          {tool.shortTitle}
                        </div>
                        <p className="text-xs text-charcoal-600 line-clamp-2 leading-relaxed">
                          {tool.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-terracotta-700">
                        <span>Launch Tool</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Series Roadmap Box (Bottom) */}
            {seriesData && (
              <SeriesRoadmapBox
                series={seriesData.series}
                seriesNotes={seriesData.seriesNotes}
                currentSlug={article.slug}
                className="mt-10"
              />
            )}

            {/* Frequently Asked Questions Accordion */}
            {faqs && (
              <section
                aria-labelledby="faq-heading"
                className="mt-12 pt-8 border-t border-parchment-300 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-sage-700" />
                  <h2 id="faq-heading" className="text-lg font-extrabold text-charcoal-900">
                    Frequently Asked Questions
                  </h2>
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, index) => (
                    <details
                      key={`${index}-${faq.question}`}
                      className="group rounded-2xl bg-parchment-50/90 border border-parchment-300 open:border-terracotta-500/50 open:bg-parchment-200/40 transition-colors"
                    >
                      <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-charcoal-900 select-none [&::-webkit-details-marker]:hidden">
                        <span>{faq.question}</span>
                        <ChevronDown className="w-4 h-4 shrink-0 text-terracotta-600 transition-transform duration-200 group-open:rotate-180" />
                      </summary>
                      <div className="px-5 pb-4 pt-2 text-sm text-charcoal-700 leading-relaxed border-t border-parchment-200">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Prev / Next Navigation Footer */}
            <nav
              aria-label="Article navigation"
              className="mt-10 pt-8 border-t border-parchment-300 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {article.prevNote ? (
                <Link
                  href={`/notes/${article.prevNote.slug}/`}
                  className="group rounded-2xl p-4 bg-parchment-50/80 border border-parchment-300 hover:border-terracotta-500/50 transition-all min-w-0"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-charcoal-500 mb-1">
                    <ArrowLeft className="w-3 h-3" />
                    <span>
                      {article.series && article.prevNote.series
                        ? 'Previous in Series'
                        : 'Newer Note'}
                    </span>
                  </span>
                  <div className="text-sm font-bold text-charcoal-900 group-hover:text-terracotta-700 transition-colors line-clamp-2">
                    {article.series && article.prevNote.series
                      ? `Part ${article.prevNote.series.part}: ${article.prevNote.title}`
                      : article.prevNote.title}
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {article.nextNote && (
                <Link
                  href={`/notes/${article.nextNote.slug}/`}
                  className="group rounded-2xl p-4 bg-parchment-50/80 border border-parchment-300 hover:border-terracotta-500/50 transition-all text-left sm:text-right min-w-0"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-charcoal-500 mb-1">
                    <span>
                      {article.series && article.nextNote.series
                        ? 'Next in Series'
                        : 'Older Note'}
                    </span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                  <div className="text-sm font-bold text-charcoal-900 group-hover:text-terracotta-700 transition-colors line-clamp-2">
                    {article.series && article.nextNote.series
                      ? `Part ${article.nextNote.series.part}: ${article.nextNote.title}`
                      : article.nextNote.title}
                  </div>
                </Link>
              )}
            </nav>

            <div className="mt-8">
              <Link
                href="/notes/"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-semibold bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Engineering Notes</span>
              </Link>
            </div>
          </article>

          {/* Desktop Sticky Table of Contents Sidebar */}
          {article.headings.length > 0 && (
            <aside className="hidden lg:block w-64 shrink-0 sticky top-24">
              <div className="rounded-2xl bg-parchment-50/85 backdrop-blur-md border border-parchment-300 p-5 space-y-3 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-900 pb-2 border-b border-parchment-300">
                  <ListTree className="w-3.5 h-3.5 text-terracotta-600" />
                  <span>On this page</span>
                </div>
                <ul className="space-y-2 text-xs leading-snug">
                  {article.headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? 'pl-3 border-l border-parchment-300' : ''}>
                      <a
                        href={`#${h.id}`}
                        className="block text-charcoal-600 hover:text-terracotta-700 transition-colors py-0.5"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </main>

      <ContactFooter />
    </div>
  );
}
