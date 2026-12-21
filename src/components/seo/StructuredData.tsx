export default function StructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.startsWith('http')
    ? process.env.NEXT_PUBLIC_SITE_URL
    : `https://${process.env.NEXT_PUBLIC_SITE_URL || 'yourbot.site'}`;

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'YourBot',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
  };

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'YourBot',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, iOS, Android',
    url: baseUrl,
    image: `${baseUrl}/og-image.png`,
    description:
      'Custom AI chatbot platform for websites and mobile apps. Deploy 24/7 customer support and lead capture with one script tag, WebView URL, or REST API.',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: '0',
      highPrice: '139',
      offerCount: '4',
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How do I add YourBot to my website?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Paste a single script tag before the closing body tag on your website. YourBot automatically trains on your site content and goes live in under 2 minutes.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does YourBot work in mobile apps?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. You can embed YourBot inside React Native, Flutter, iOS, or Android apps via a dedicated WebView URL or connect directly using the REST API.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there a free plan or free trial?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. YourBot offers a Free plan ($0/mo, 1 bot and 50 AI replies/month, no credit card required), and all paid plans (Starter at $29/mo, Pro at $69/mo, and Scale at $139/mo) include a 7-day free trial.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I re-train the chatbot when my website changes?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can re-train your bot knowledge base anytime with one click from your project settings.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does lead capture work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'YourBot collects visitor inquiries 24/7, stores conversation transcripts in your dashboard, and can forward new leads directly to Telegram.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
