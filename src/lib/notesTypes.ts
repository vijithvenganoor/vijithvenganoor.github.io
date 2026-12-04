export const NOTE_CATEGORIES = [
  'All',
  '.NET & Architecture',
  'Mobile & Android',
  'Indie SaaS & Web',
  'Learnings',
] as const;

export type NoteCategoryFilter = (typeof NOTE_CATEGORIES)[number];

export interface NoteHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface NoteMeta {
  slug: string;
  title: string;
  date: string;
  updatedAt: string;
  summary: string;
  tags: string[];
  category: string;
  featured: boolean;
  relatedTools: string[];
  wordCount: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

export interface NoteArticle extends NoteMeta {
  html: string;
  headings: NoteHeading[];
  prevNote: NoteMeta | null;
  nextNote: NoteMeta | null;
}

export function formatNoteDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
