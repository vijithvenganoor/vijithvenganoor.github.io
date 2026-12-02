import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOOLS_REGISTRY, getToolBySlug, type ToolCategoryId } from '@/lib/toolsRegistry';
import { getToolFaqs } from '@/lib/toolFaqs';
import ToolRenderer from '@/components/tools/ToolRenderer';
import JsonLd from '@/components/JsonLd';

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
    twitter: {
      card: 'summary_large_image',
      title: `${tool.seoTitle} | Vijith V S`,
      description: tool.seoDescription,
    },
  };
}

const APP_CATEGORY_MAP: Record<ToolCategoryId, string> = {
  developer: 'DeveloperApplication',
  finance: 'FinanceApplication',
  image: 'UtilitiesApplication',
  pdf: 'UtilitiesApplication',
  media: 'UtilitiesApplication',
};

export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = getToolBySlug(params.slug);
  if (!tool) {
    notFound();
  }

  const toolUrl = `https://vijithvenganoor.github.io/tools/${tool.slug}/`;
  const faqs = getToolFaqs(tool);

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.title,
    description: tool.seoDescription,
    url: toolUrl,
    applicationCategory: APP_CATEGORY_MAP[tool.category] ?? 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    browserRequirements: 'Requires JavaScript. 100% client-side execution.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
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
        name: 'Tools',
        item: 'https://vijithvenganoor.github.io/tools/',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: tool.title,
        item: toolUrl,
      },
    ],
  };

  const faqSchema = {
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
  };

  return (
    <>
      <JsonLd data={webAppSchema} />
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      <ToolRenderer slug={params.slug} />
    </>
  );
}
