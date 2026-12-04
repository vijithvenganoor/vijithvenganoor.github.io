import type { Metadata, Viewport } from 'next';
import './globals.css';
import SmoothScrollProvider from '@/components/providers/SmoothScrollProvider';
import { ArcadeProvider } from '@/context/ArcadeContext';
import { CommandPaletteProvider } from '@/context/CommandPaletteContext';
import { ToolTransferProvider } from '@/context/ToolTransferContext';
import ArcadeWindow from '@/components/games/ArcadeWindow';
import CommandPalette from '@/components/tools/CommandPalette';
import Analytics from '@/components/Analytics';
import PwaRegistrar from '@/components/providers/PwaRegistrar';

export const metadata: Metadata = {
  title: 'Vijith V S | Senior Software Engineer & Indie Product Builder',
  description:
    'Senior Software Engineer at RedBlack Software (Infopark Kochi). Enterprise financial platforms in .NET Core, high-throughput SQL Server backend systems, and shipping AI & mobile apps.',
  keywords: [
    'Vijith V S',
    'Vijith Venganoor',
    'Senior Software Engineer',
    'RedBlack Software',
    'Infopark Kochi',
    'Kerala Software Engineer',
    'C#',
    '.NET Core',
    'Backend Systems',
    'React Native',
    'Next.js',
    'Three.js',
    'Indie Hacker',
    'ByteBuddy',
    'SwingHarvest',
  ],
  authors: [{ name: 'Vijith V S', url: 'https://vijithvenganoor.github.io/' }],
  creator: 'Vijith V S',
  metadataBase: new URL('https://vijithvenganoor.github.io'),
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': [
        { url: '/feed.xml', title: 'Vijith V S — Engineering Notes' },
      ],
    },
  },
  openGraph: {
    title: 'Vijith V S — Senior Software Engineer & Indie Product Builder',
    description:
      'Enterprise financial platforms in .NET by day. Shipping AI apps, SaaS tools, and serverless products by night from Kochi, Kerala.',
    url: 'https://vijithvenganoor.github.io/',
    siteName: 'Vijith V S Portfolio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vijith V S — Senior Software Engineer & Indie Product Builder',
    description:
      'Enterprise financial platforms in .NET by day. Shipping AI apps, SaaS tools, and serverless products by night from Kochi, Kerala.',
    creator: '@vijithvs',
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'Y4_PDW7jBsl2BMC9Pw1n2Pbc8hPkVDREW0kf40_ErT0',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/icons/icon-192.png',
    shortcut: '/favicon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#18181B',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased selection:bg-terracotta-100 selection:text-terracotta-700 min-h-screen relative text-charcoal-900">
        <SmoothScrollProvider>
          <CommandPaletteProvider>
            <ToolTransferProvider>
              <ArcadeProvider>
                <div className="fixed inset-0 pointer-events-none studio-vignette z-10" />
                <div className="relative z-20">{children}</div>
                <ArcadeWindow />
                <CommandPalette />
                <Analytics />
                <PwaRegistrar />
              </ArcadeProvider>
            </ToolTransferProvider>
          </CommandPaletteProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
