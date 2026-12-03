import type { Metadata } from 'next';
import FocusStudioClient from '@/components/focus/FocusStudioClient';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'Focus & Ambience Studio — 6 Generative Audio & Visual Scenes | Vijith V S',
  description:
    'Distraction-free client-side Focus & Ambience Studio featuring 6 hand-crafted HTML5 Canvas scenes, offline Web Audio API soundscapes, sound mixer, Pomodoro timer, and guided breathing.',
  keywords: [
    'Focus Studio',
    'Ambient Sound Generator',
    'Web Audio API',
    'Pomodoro Timer',
    'Guided Breathing',
    'Rain Sound',
    'Fireplace Ambience',
    'Vijith V S',
  ],
  alternates: {
    canonical: '/focus/',
  },
  openGraph: {
    title: 'Focus & Ambience Studio — 6 Generative Audio & Visual Scenes | Vijith V S',
    description:
      'Immersive 100% client-side ambient studio with 6 watercolor/ink canvas scenes, Web Audio API soundscapes, mixer, Pomodoro timer, and Zen fullscreen mode.',
    url: 'https://vijithvenganoor.github.io/focus/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Focus & Ambience Studio | Vijith V S',
    description:
      '6 offline HTML5 Canvas & Web Audio API ambient scenes with Sound Mixer, Pomodoro timer, and Guided Breathing.',
  },
};

const FOCUS_WEB_APP_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Focus & Ambience Studio',
  description:
    'Client-side Focus & Ambience Studio with 6 HTML5 Canvas scenes, Web Audio API ambient synthesis, sound blender, Pomodoro timer, and guided breathing ring.',
  url: 'https://vijithvenganoor.github.io/focus/',
  applicationCategory: 'LifestyleApplication',
  operatingSystem: 'Any (Web Browser)',
  browserRequirements: 'Requires JavaScript and Web Audio API. 100% client-side execution.',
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

const FOCUS_BREADCRUMB_SCHEMA = {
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
      name: 'Focus Studio',
      item: 'https://vijithvenganoor.github.io/focus/',
    },
  ],
};

export default function FocusPage() {
  return (
    <>
      <JsonLd data={FOCUS_WEB_APP_SCHEMA} />
      <JsonLd data={FOCUS_BREADCRUMB_SCHEMA} />
      <FocusStudioClient />
    </>
  );
}
