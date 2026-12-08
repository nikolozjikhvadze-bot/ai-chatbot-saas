import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "24/7 AI Chatbot for Hotels & Resorts | YourBot",
  description:
    "Automate guest questions about check-in, airport transfers, spa, and direct bookings in any language. Launch on your hotel website in 2 minutes.",
  alternates: {
    canonical: "https://yourbot.site/ai-chatbot-for-hotels",
  },
};

const faqs = [
  {
    q: "How fast can a hotel launch YourBot?",
    a: "Under 2 minutes. Paste your hotel website URL or upload your policy PDF, customize the widget color and position, and add one script tag.",
  },
  {
    q: "What languages does the hotel AI concierge support?",
    a: "YourBot automatically detects the guest's language and replies in English, Georgian, German, Spanish, French, and dozens more.",
  },
  {
    q: "Does it invent room prices or policies?",
    a: "No. YourBot answers strictly from your uploaded website pages, pricing sheets, and hotel guidelines.",
  },
];

export default function HotelChatbotPage() {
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
        Hospitality AI Concierge
      </p>
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
        24/7 AI Chatbot for Hotels & Boutique Resorts
      </h1>
      <p className="text-lg text-zinc-400 mb-10 leading-relaxed">
        Capture direct bookings even at 2:00 AM. Train YourBot on your hotel website and PDFs so guests get instant answers on airport transfers, late check-in, breakfast hours, and room availability in their native language.
      </p>

      <div className="flex flex-wrap gap-4 mb-16">
        <Link
          href="/projects/new"
          className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold transition"
        >
          Start 7-Day Free Trial
        </Link>
        <Link
          href="/#tutorial"
          className="px-6 py-3 rounded-xl border border-white/15 hover:bg-white/5 font-semibold transition"
        >
          Watch 1-Min Tutorial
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