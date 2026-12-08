import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "24/7 AI Chatbot for E-Commerce & Online Stores | YourBot",
  description:
    "Convert more shoppers with instant answers on shipping, returns, sizing, and product specs. Add a custom AI shopping assistant to your store in 2 minutes.",
  alternates: {
    canonical: "https://yourbot.site/ai-chatbot-for-ecommerce",
  },
};

const faqs = [
  {
    q: "Which e-commerce platforms does YourBot work with?",
    a: "YourBot works on any website — Shopify, WooCommerce, Next.js, Webflow, or custom stores — using one lightweight script tag, plus WebView/API support for mobile shopping apps.",
  },
  {
    q: "What shopper questions does it automate?",
    a: "Delivery times, return policies, product comparisons, sizing guides, warranty terms, and payment options — trained directly from your store pages and docs.",
  },
  {
    q: "Can I customize the widget to match my store brand?",
    a: "Yes. Choose your brand color, dark or light theme, button icon, pill or circle shape, and corner position with live preview.",
  },
];

export default function EcommerceChatbotPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-white px-6 py-24 max-w-4xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <p className="text-sm font-semibold uppercase tracking-widest text-violet-400 mb-3">
        E-Commerce AI Support
      </p>
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
        24/7 AI Shopping Assistant for Online Stores
      </h1>
      <p className="text-lg text-zinc-400 mb-10 leading-relaxed">
        Turn hesitant visitors into buyers. Give shoppers instant, accurate answers on shipping, returns, and product details around the clock — without hiring extra support agents.
      </p>

      <div className="flex flex-wrap gap-4 mb-16">
        <Link
          href="/projects/new"
          className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold transition"
        >
          Start 7-Day Free Trial
        </Link>
        <Link
          href="/#live-demo"
          className="px-6 py-3 rounded-xl border border-white/15 hover:bg-white/5 font-semibold transition"
        >
          Try Live Website Demo
        </Link>
      </div>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
        {faqs.map((item) => (
          <div key={item.q} className="p-6 rounded-2xl border border-white/10 bg-white/[0.02]">
            <h3 className="font-semibold text-lg mb-2">{item.q}</h3>
            <p className="text-zinc-400">{item.a}</p>
          </div>
        ))}
      </section>
    </main>
  );
}