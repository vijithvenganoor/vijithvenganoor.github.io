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
  type NoteMeta,
  type NoteArticle,
} from './notesTypes';

export {
  NOTE_CATEGORIES,
  formatNoteDate,
  type NoteCategoryFilter,
  type NoteHeading,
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

function parseNoteMeta(slug: string, rawContent: string): { meta: NoteMeta; content: string } {
  const { data, content } = matter(rawContent);
  const date = typeof data.date === 'string' ? data.date : '2026-01-01';
  const updatedAt = typeof data.updatedAt === 'string' ? data.updatedAt : date;
  const title = typeof data.title === 'string' ? data.title : slug;
  const summary = typeof data.summary === 'string' ? data.summary : '';
  const category = typeof data.category === 'string' ? data.category : 'Learnings';
  const featured = Boolean(data.featured);
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const relatedTools = Array.isArray(data.relatedTools) ? data.relatedTools.map(String) : [];
  const wordCount = countWords(content);
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return {
    meta: {
      slug,
      title,
      date,
      updatedAt,
      summary,
      tags,
      category,
      featured,
      relatedTools,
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

  return notes.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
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
  const idx = allSorted.findIndex((item) => item.slug === slug);
  // Newest-first list: newer post is prevNote (index - 1), older post is nextNote (index + 1)
  const prevNote = idx > 0 ? allSorted[idx - 1] : null;
  const nextNote = idx >= 0 && idx < allSorted.length - 1 ? allSorted[idx + 1] : null;

  return {
    ...meta,
    html: String(file),
    headings,
    prevNote,
    nextNote,
  };
}
