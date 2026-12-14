import type { Metadata } from 'next';
import LandingPageClient from '@/components/LandingPageClient';

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://yourbot.site',
  },
};

export default function LandingPage() {
  return <LandingPageClient />;
}