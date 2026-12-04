import type { Metadata } from 'next';
import ToolsHubClient from '@/components/tools/ToolsHubClient';
import JsonLd from '@/components/JsonLd';
import { TOOLS_REGISTRY } from '@/lib/toolsRegistry';

export const metadata: Metadata = {
  title: 'Browser Utility Suite — 44 Offline Client-Side Tools | Vijith V S',
  description:
    'A fast, ad-free, 100% client-side daily toolkit featuring 44 developer, image, SVG, PDF, media, and Indian finance utilities running locally in your browser.',
  alternates: {
    canonical: '/tools/',
  },
  openGraph: {
    title: 'Browser Utility Suite — 44 Offline Client-Side Tools | Vijith V S',
    description:
      'Fast, ad-free developer, image, PDF, media, and Indian finance utilities running 100% locally in your browser.',
    url: 'https://vijithvenganoor.github.io/tools/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Browser Utility Suite — 44 Offline Client-Side Tools | Vijith V S',
    description:
      'Fast, ad-free developer, image, PDF, media, and Indian finance utilities running 100% locally in your browser.',
  },
};

const TOOLS_COLLECTION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Browser Utility Suite — 44 Client-Side Tools',
  description:
    'A 100% client-side daily toolkit featuring developer, image, PDF, text & media, and Indian finance utilities running locally in your browser.',
  url: 'https://vijithvenganoor.github.io/tools/',
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: TOOLS_REGISTRY.length,
    itemListElement: TOOLS_REGISTRY.map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: tool.title,
      description: tool.description,
      url: `https://vijithvenganoor.github.io/tools/${tool.slug}/`,
    })),
  },
};

export default function ToolsHubPage() {
  return (
    <>
      <JsonLd data={TOOLS_COLLECTION_SCHEMA} />
      <ToolsHubClient />
    </>
  );
}
