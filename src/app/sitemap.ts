import type { MetadataRoute } from 'next';
import { TOOLS_REGISTRY } from '@/lib/toolsRegistry';
import { getAllNotesMeta } from '@/lib/notes';

export const dynamic = 'force-static';

const BASE_URL = 'https://vijithvenganoor.github.io';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/tools/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/notes/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/focus/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
  ];

  const toolRoutes: MetadataRoute.Sitemap = TOOLS_REGISTRY.map((tool) => ({
    url: `${BASE_URL}/tools/${tool.slug}/`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const noteRoutes: MetadataRoute.Sitemap = getAllNotesMeta().map((note) => {
    const updated = new Date(`${note.updatedAt}T00:00:00Z`);
    return {
      url: `${BASE_URL}/notes/${note.slug}/`,
      lastModified: Number.isNaN(updated.getTime()) ? now : updated,
      changeFrequency: 'monthly',
      priority: 0.8,
    };
  });

  return [...staticRoutes, ...toolRoutes, ...noteRoutes];
}
