import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeHighlight from 'rehype-highlight';
import rehypeStringify from 'rehype-stringify';
import {
  NOTE_CATEGORIES,
  formatNoteDate,
  type NoteCategoryFilter,
  type NoteHeading,
  type NoteSeries,
  type NoteFaqItem,
  type NoteMeta,
  type NoteArticle,
} from './notesTypes';

export {
  NOTE_CATEGORIES,
  formatNoteDate,
  type NoteCategoryFilter,
  type NoteHeading,
  type NoteSeries,
  type NoteFaqItem,
  type NoteMeta,
  type NoteArticle,
};

interface HastNode {
  type?: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const NOTES_DIRECTORY = path.join(process.cwd(), 'content', 'notes');

function extractPlainText(node: HastNode): string {
  if (node.type === 'text' && typeof node.value === 'string') {
    return node.value;
  }
  if (!Array.isArray(node.children)) {
    return '';
  }
  return node.children.map(extractPlainText).join('');
}

function createHeadingCollectorPlugin(headings: NoteHeading[]) {
  return () => (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (node.type === 'element' && (node.tagName === 'h2' || node.tagName === 'h3')) {
        const id = typeof node.properties?.id === 'string' ? node.properties.id : '';
        const text = extractPlainText(node).trim();
        if (id && text) {
          headings.push({
            id,
            text,
            level: node.tagName === 'h2' ? 2 : 3,
          });
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          walk(child);
        }
      }
    };
    walk(tree);
  };
}

function countWords(markdownBody: string): number {
  const cleaned = markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#*_~>\[\]()!|.-]/g, ' ');
  const tokens = cleaned.trim().split(/\s+/).filter(Boolean);
  return tokens.length;
}

function parseSeriesMeta(rawSeries: unknown): NoteSeries | undefined {
  if (!rawSeries || typeof rawSeries !== 'object' || Array.isArray(rawSeries)) {
    return undefined;
  }
  const candidate = rawSeries as Record<string, unknown>;
  const name = typeof candidate.name === 'string' ? candidate.name.trim() : '';
  const part = candidate.part;
  const total = candidate.total;
  if (
    !name ||
    typeof part !== 'number' ||
    !Number.isFinite(part) ||
    part <= 0 ||
    typeof total !== 'number' ||
    !Number.isFinite(total) ||
    total <= 0
  ) {
    return undefined;
  }
  return { name, part, total };
}

function parseFaqsMeta(rawFaqs: unknown): NoteFaqItem[] | undefined {
  if (!Array.isArray(rawFaqs)) {
    return undefined;
  }
  const validFaqs: NoteFaqItem[] = [];
  for (const item of rawFaqs) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const candidate = item as Record<string, unknown>;
    const question = typeof candidate.question === 'string' ? candidate.question.trim() : '';
    const answer = typeof candidate.answer === 'string' ? candidate.answer.trim() : '';
    if (question && answer) {
      validFaqs.push({ question, answer });
    }
  }
  return validFaqs.length > 0 ? validFaqs : undefined;
}

function parseNoteMeta(slug: string, rawContent: string): { meta: NoteMeta; content: string } {
  const { data, content } = matter(rawContent);
  const date = typeof data.date === 'string' ? data.date : '2026-01-01';
  const updatedAt = typeof data.updatedAt === 'string' ? data.updatedAt : date;
  const factsCheckedAt =
    typeof data.factsCheckedAt === 'string' && data.factsCheckedAt.trim().length > 0
      ? data.factsCheckedAt.trim()
      : undefined;
  const title = typeof data.title === 'string' ? data.title : slug;
  const seoTitle =
    typeof data.seoTitle === 'string' && data.seoTitle.trim().length > 0
      ? data.seoTitle.trim()
      : undefined;
  const summary = typeof data.summary === 'string' ? data.summary : '';
  const category = typeof data.category === 'string' ? data.category : 'Learnings';
  const featured = Boolean(data.featured);
  const coverImage =
    typeof data.coverImage === 'string' && data.coverImage.trim().length > 0
      ? data.coverImage.trim()
      : `/images/notes/${slug}-cover.png`;
  const coverAlt =
    typeof data.coverAlt === 'string' && data.coverAlt.trim().length > 0
      ? data.coverAlt.trim()
      : `${title} — Engineering note by Vijith V S`;
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const relatedTools = Array.isArray(data.relatedTools) ? data.relatedTools.map(String) : [];
  const series = parseSeriesMeta(data.series);
  const faqs = parseFaqsMeta(data.faqs);
  const wordCount = countWords(content);
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return {
    meta: {
      slug,
      title,
      ...(seoTitle ? { seoTitle } : {}),
      date,
      updatedAt,
      ...(factsCheckedAt ? { factsCheckedAt } : {}),
      summary,
      tags,
      category,
      featured,
      coverImage,
      coverAlt,
      relatedTools,
      ...(series ? { series } : {}),
      ...(faqs ? { faqs } : {}),
      wordCount,
      readingTimeMinutes,
      readingTimeLabel: `${readingTimeMinutes} min read`,
    },
    content,
  };
}

export function getAllNoteSlugs(): string[] {
  if (!fs.existsSync(NOTES_DIRECTORY)) return [];
  return fs
    .readdirSync(NOTES_DIRECTORY)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''));
}

export function getAllNotesMeta(): NoteMeta[] {
  const slugs = getAllNoteSlugs();
  const notes = slugs.map((slug) => {
    const fullPath = path.join(NOTES_DIRECTORY, `${slug}.md`);
    const raw = fs.readFileSync(fullPath, 'utf8');
    return parseNoteMeta(slug, raw).meta;
  });

  return notes.sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    if (a.series && b.series && a.series.name === b.series.name) {
      return b.series.part - a.series.part;
    }
    return a.slug.localeCompare(b.slug);
  });
}

export async function getNoteBySlug(slug: string): Promise<NoteArticle | null> {
  const fullPath = path.join(NOTES_DIRECTORY, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;

  const raw = fs.readFileSync(fullPath, 'utf8');
  const { meta, content } = parseNoteMeta(slug, raw);
  const headings: NoteHeading[] = [];

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(createHeadingCollectorPlugin(headings))
    .use(rehypeAutolinkHeadings, {
      behavior: 'wrap',
      properties: {
        className: ['heading-anchor'],
      },
    })
    .use(rehypeHighlight)
    .use(rehypeStringify)
    .process(content);

  const allSorted = getAllNotesMeta();
  const seriesNotes = meta.series
    ? allSorted
        .filter((item) => item.series?.name === meta.series?.name)
        .sort(
          (a, b) =>
            (a.series?.part ?? 0) - (b.series?.part ?? 0) || a.slug.localeCompare(b.slug)
        )
    : undefined;

  let prevNote: NoteMeta | null = null;
  let nextNote: NoteMeta | null = null;

  if (seriesNotes && seriesNotes.length > 0) {
    const seriesIdx = seriesNotes.findIndex((item) => item.slug === slug);
    prevNote = seriesIdx > 0 ? seriesNotes[seriesIdx - 1] : null;
    nextNote =
      seriesIdx >= 0 && seriesIdx < seriesNotes.length - 1 ? seriesNotes[seriesIdx + 1] : null;
  } else {
    const idx = allSorted.findIndex((item) => item.slug === slug);
    // Newest-first list: newer post is prevNote (index - 1), older post is nextNote (index + 1)
    prevNote = idx > 0 ? allSorted[idx - 1] : null;
    nextNote = idx >= 0 && idx < allSorted.length - 1 ? allSorted[idx + 1] : null;
  }

  return {
    ...meta,
    html: String(file),
    headings,
    prevNote,
    nextNote,
    ...(seriesNotes && seriesNotes.length > 0 ? { seriesNotes } : {}),
  };
}
