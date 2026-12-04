import Navbar from '@/components/layout/Navbar';
import HeroSection from '@/components/hero/HeroSection';
import EngineeringSection from '@/components/sections/EngineeringSection';
import ProductsSection from '@/components/sections/ProductsSection';
import LatestNotesSection from '@/components/sections/LatestNotesSection';
import StoryGallerySection from '@/components/sections/StoryGallerySection';
import ContactFooter from '@/components/sections/ContactFooter';
import JsonLd from '@/components/JsonLd';
import { getAllNotesMeta } from '@/lib/notes';

const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Vijith VS',
  email: 'vijithagent@gmail.com',
  url: 'https://vijithvenganoor.github.io/',
  jobTitle: 'Senior Software Engineer & Indie Product Builder',
  worksFor: {
    '@type': 'Organization',
    name: 'RedBlack Software',
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Kochi',
    addressRegion: 'Kerala',
    addressCountry: 'IN',
  },
  knowsAbout: [
    'C#',
    '.NET Web APIs',
    'Next.js',
    'React Native',
    'Kotlin',
    'Cloudflare Workers',
    'Enterprise Backend Systems',
    'Android App Development',
  ],
  sameAs: [
    'https://github.com/vijithvenganoor',
    'https://www.linkedin.com/in/vijithvs/',
  ],
};

const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Vijith V S Portfolio & Browser Utility Suite',
  url: 'https://vijithvenganoor.github.io/',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://vijithvenganoor.github.io/tools/?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
};

export default function Home() {
  const latestNotes = getAllNotesMeta().slice(0, 3);

  return (
    <main className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col justify-between">
      <JsonLd data={PERSON_SCHEMA} />
      <JsonLd data={WEBSITE_SCHEMA} />
      <Navbar />
      <HeroSection />
      <EngineeringSection />
      <ProductsSection />
      <LatestNotesSection notes={latestNotes} />
      <StoryGallerySection />
      <ContactFooter />
    </main>
  );
}
