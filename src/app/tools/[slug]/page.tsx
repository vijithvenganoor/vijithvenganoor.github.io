import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOOLS_REGISTRY, getToolBySlug } from '@/lib/toolsRegistry';
import ToolRenderer from '@/components/tools/ToolRenderer';

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS_REGISTRY.map((tool) => ({
    slug: tool.slug,
  }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const tool = getToolBySlug(params.slug);
  if (!tool) {
    return {
      title: 'Tool Not Found | Vijith V S',
    };
  }

  return {
    title: `${tool.seoTitle} | Vijith V S`,
    description: tool.seoDescription,
    keywords: tool.keywords,
    alternates: {
      canonical: `/tools/${tool.slug}/`,
    },
    openGraph: {
      title: `${tool.seoTitle} | Vijith V S`,
      description: tool.seoDescription,
      url: `https://vijithvenganoor.github.io/tools/${tool.slug}/`,
      type: 'website',
    },
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = getToolBySlug(params.slug);
  if (!tool) {
    notFound();
  }
  return <ToolRenderer slug={params.slug} />;
}
