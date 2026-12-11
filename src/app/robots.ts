import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/'],
        disallow: [
          '/dashboard',
          '/projects/',
          '/api/',
          '/embed/',
          '/sign-in',
          '/sign-up',
        ],
      },
    ],
    sitemap: 'https://yourbot.site/sitemap.xml',
    host: 'https://yourbot.site',
  };
}