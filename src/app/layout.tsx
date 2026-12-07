import { MotionProvider } from '@/components/providers/motion-provider';
import { inter, jetbrainsMono, josefinSans } from '@/lib/fonts';
import { SITE } from '@/lib/site';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/modules/home/data/portfolio';
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    'Nhat Nguyen',
    'Software Engineer',
    'Frontend Developer',
    'React Developer',
    'Next.js',
    'TypeScript',
    'Node.js',
    'NestJS',
    'Spring Boot',
    'Java',
    'MongoDB',
    'PostgreSQL',
    'Redis',
    'Docker',
    'AI Engineer',
    'Portfolio',
    'Hanoi',
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  alternates: { canonical: '/' },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    shortcut: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  // og:image / twitter:image come from `app/opengraph-image.tsx`.
  openGraph: {
    title: SITE.title,
    description:
      'Software Engineer specializing in React, Next.js, NestJS, Spring Boot, and modern AI applications.',
    url: '/',
    siteName: `${SITE.name} Portfolio`,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.title,
    description:
      'Building scalable web applications with React, Next.js, NestJS, Spring Boot and AI.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-video-preview': -1,
      'max-snippet': -1,
    },
  },
  category: 'Technology',
};

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  colorScheme: 'dark',
};

/** schema.org Person — helps search engines show a rich result for the name. */
const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.name,
  jobTitle: SITE.role,
  url: SITE.url,
  email: `mailto:${CONTACT_EMAIL}`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Hanoi',
    addressCountry: 'VN',
  },
  sameAs: SOCIAL_LINKS.map((link) => link.href),
  knowsAbout: [
    'React',
    'Next.js',
    'TypeScript',
    'Node.js',
    'NestJS',
    'Spring Boot',
    'MongoDB',
    'PostgreSQL',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${josefinSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-background text-foreground antialiased">
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static, trusted JSON-LD
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
