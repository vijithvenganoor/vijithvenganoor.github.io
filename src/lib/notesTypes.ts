export const NOTE_CATEGORIES = [
  'All',
  'AI Engineering',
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

export interface NoteSeries {
  name: string;
  part: number;
  total: number;
}

export interface NoteFaqItem {
  question: string;
  answer: string;
}

export interface NoteMeta {
  slug: string;
  title: string;
  seoTitle?: string;
  date: string;
  updatedAt: string;
  factsCheckedAt?: string;
  summary: string;
  tags: string[];
  category: string;
  featured: boolean;
  coverImage?: string;
  coverAlt?: string;
  relatedTools: string[];
  series?: NoteSeries;
  faqs?: NoteFaqItem[];
  wordCount: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

export interface NoteArticle extends NoteMeta {
  html: string;
  headings: NoteHeading[];
  prevNote: NoteMeta | null;
  nextNote: NoteMeta | null;
  seriesNotes?: NoteMeta[];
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
