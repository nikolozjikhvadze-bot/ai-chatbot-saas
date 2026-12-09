import type { Metadata } from 'next';
import Link from 'next/link';
import { Smartphone, Code2, Zap, ShieldCheck, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'AI Chatbot for Mobile Apps (iOS, Android, React Native) | YourBot',
  description:
    'Add a 24/7 AI support assistant to your iOS, Android, or React Native app in minutes via a single WebView URL or REST API. Start your 7-day free trial.',
  alternates: {
    canonical: 'https://yourbot.site/ai-chatbot-for-mobile-apps',
  },
};

export default function MobileAppsChatbotPage() {
  return (
    <main className="min-h-screen bg-[#07070c] text-white px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300">
          <Smartphone className="h-3.5 w-3.5" />
          <span>iOS • Android • React Native • Flutter</span>
        </div>

        <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">
          24/7 In-App AI Support for Mobile Apps
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-white/70">
          Stop spending half your week answering repetitive onboarding, billing, and sync emails.
          Plug YourBot into your mobile app in minutes using a single WebView link or lightweight REST API.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/#pricing"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:opacity-90 transition"
          >
            <span>Start 7-Day Free Trial</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white/90 hover:bg-white/10 transition"
          >
            Explore YourBot
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <Code2 className="h-6 w-6 text-violet-400" />
            <h2 className="mt-4 text-lg font-semibold">WebView URL or REST API</h2>
            <p className="mt-2 text-sm text-white/60">
              Embed the hosted chat screen inside any WebView or call our REST endpoint with your Mobile API key—no heavy native SDKs required.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <Zap className="h-6 w-6 text-fuchsia-400" />
            <h2 className="mt-4 text-lg font-semibold">Instant Answers 24/7</h2>
            <p className="mt-2 text-sm text-white/60">
              Train YourBot on your help docs, FAQs, and release notes so users get accurate answers inside the app in under a second.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <h2 className="mt-4 text-lg font-semibold">Telegram Lead & Bug Alerts</h2>
            <p className="mt-2 text-sm text-white/60">
              Capture user emails, feature requests, and high-priority issues directly to your Telegram in real time.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}