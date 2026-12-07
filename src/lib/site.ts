/**
 * Site-wide constants shared by metadata, sitemap, robots, OG image and JSON-LD.
 *
 * Set `NEXT_PUBLIC_SITE_URL` (e.g. https://nhatnguyen.dev) in production.
 * On Vercel the production domain is picked up automatically as a fallback.
 */
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return 'http://localhost:3000';
}

export const SITE = {
  url: resolveSiteUrl().replace(/\/$/, ''),
  name: 'Nhat Nguyen',
  title: 'Nhat Nguyen | Software Engineer',
  role: 'Software Engineer',
  description:
    'Software Engineer specializing in React, Next.js, Node.js, NestJS, Spring Boot, and AI-powered applications. Passionate about building scalable web applications with modern technologies.',
  themeColor: '#0c0a1a',
  accentColor: '#9d5cff',
} as const;
