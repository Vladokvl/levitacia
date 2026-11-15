import type { Metadata, Viewport } from 'next';
import { Montserrat, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { LenisProvider } from '@/context/LenisContext';

const montserrat = Montserrat({
  subsets: ['latin', 'cyrillic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://levitacia.zhovtok.work'),
  title: 'levĭtaciΔ — Гірський комплекс у повітрі над Карпатами | Яблуниця',
  description:
    'Трикутний будинок на опорах Levitacia, Філософія Гір та панорамні скляні куполи Premium Bubbles на висоті 1 100 м у Яблуниці. Карпатські чани, сауна, 7–15 хв до Буковеля.',
  openGraph: {
    title: 'levĭtaciΔ — Відпочинок у повітрі над Карпатами',
    description:
      'Яблуниця, 1 100 м. Будинок на опорах Levitacia, Філософія Гір та скляні куполи з чанами на терасі.',
    url: 'https://levitacia.zhovtok.work',
    siteName: 'levĭtaciΔ',
    images: [{ url: '/media/og-image.webp', width: 1920, height: 1080 }],
    locale: 'uk_UA',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="uk"
      className={`${montserrat.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-canvas font-sans text-ink antialiased">
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
