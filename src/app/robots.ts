import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.startsWith('http')
    ? process.env.NEXT_PUBLIC_SITE_URL
    : `https://${process.env.NEXT_PUBLIC_SITE_URL || 'yourbot.site'}`;

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/ai-chatbot-for-mobile-apps'],
        disallow: ['/dashboard', '/projects/', '/api/', '/embed/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}