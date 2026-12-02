import type { Metadata } from 'next';
import ToolsHubClient from '@/components/tools/ToolsHubClient';

export const metadata: Metadata = {
  title: 'Browser Utility Suite — 24 Offline Client-Side Tools | Vijith V S',
  description:
    'A fast, ad-free, 100% client-side daily toolkit featuring 24 developer, image, SVG, PDF, and Indian finance utilities running locally in your browser.',
  alternates: {
    canonical: '/tools/',
  },
};

export default function ToolsHubPage() {
  return <ToolsHubClient />;
}
