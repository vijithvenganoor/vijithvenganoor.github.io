import { getAllNotesMeta } from '@/lib/notes';

export const dynamic = 'force-static';

const BASE_URL = 'https://vijithvenganoor.github.io';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const notes = getAllNotesMeta();
  const buildDate =
    notes.length > 0
      ? new Date(`${notes[0].updatedAt}T00:00:00Z`).toUTCString()
      : new Date().toUTCString();

  const itemsXml = notes
    .map((note) => {
      const url = `${BASE_URL}/notes/${note.slug}/`;
      const pubDate = new Date(`${note.date}T00:00:00Z`).toUTCString();
      const categoriesXml = [note.category, ...note.tags]
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join('\n');

      return `    <item>
      <title>${escapeXml(note.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(note.summary)}</description>
${categoriesXml}
    </item>`;
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Vijith V S — Engineering Notes</title>
    <link>${BASE_URL}/notes/</link>
    <description>Practical lessons on distributed systems, .NET backend architecture, Android native overlays, AI workflows, and zero-backend web engineering.</description>
    <language>en-us</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(rssXml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
