import type { Metadata, Viewport } from 'next';
import { LangProvider } from '@/components/lang-provider';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'PaisaWapas — We find it. We finish it.',
    template: '%s · PaisaWapas'
  },
  description:
    'About one in five EPF claims gets rejected. We work out the right form, catch what would sink your claim, chase your old employer, and refile free if EPFO bounces it. Fee only on confirmed recovery.',
  applicationName: 'PaisaWapas',
  manifest: '/manifest.webmanifest',
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    siteName: 'PaisaWapas',
    locale: 'en_IN',
    title: 'PaisaWapas — We find it. We finish it.',
    description:
      'Finding your old PF is the easy half. About 22% of EPF claims get rejected. That half is what we do.'
  },
  // The claim wizard carries personal data. Indexing rules also live in
  // public/robots.txt; both say the same thing on purpose.
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#233757'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
