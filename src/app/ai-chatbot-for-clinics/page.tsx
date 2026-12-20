import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "24/7 AI Chatbot for Dental, Med Spa & Medical Clinics | YourBot",
  description:
    "Answer patient questions about treatments, pricing, hours, and booking 24/7 in any language. Built for dental, aesthetic, dermatology, med spa, and medical clinics.",
  alternates: {
    canonical: "https://yourbot.site/ai-chatbot-for-clinics",
  },
};

const faqs = [
  {
    q: "How does a clinic or med spa train YourBot on its services and pricing?",
    a: "Simply paste your clinic website URL or upload your PDF price list and FAQ document. YourBot learns your exact treatments, consultation fees, hours, and booking instructions in under 2 minutes.",
  },
  {
    q: "Can it help international dental tourism and aesthetic clinic patients?",
    a: "Yes. YourBot automatically detects each visitor's language and replies in English, Georgian, German, Turkish, Arabic, and dozens more.",
  },
  {
    q: "Is it safe and accurate for clinic and med spa information?",
    a: "YourBot answers strictly from your uploaded clinic materials — covering pricing, hours, availability, and scheduling — and never invents fees or medical claims.",
  },
];

export default function ClinicChatbotPage() {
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
        Healthcare, Dental & Med Spa AI
      </p>
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
        24/7 AI Assistant for Dental, Aesthetic & Medical Clinics
      </h1>
      <p className="text-lg text-zinc-400 mb-10 leading-relaxed">
        Stop losing after-hours patient inquiries. Train YourBot on your clinic or med spa website and price list PDF so visitors get instant answers on treatments, consultations, schedules, availability, and location in their own language.
      </p>

      <div className="flex flex-wrap gap-4 mb-16">
        <Link
          href="/projects/new"
          className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold transition"
        >
          Start Free ($0) or 7-Day Trial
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