'use client';

import { useRouter } from 'next/navigation';
import { useUser, useClerk } from '@clerk/nextjs';
import { useTranslation } from '@/context/LanguageContext';
import { ArrowRight, Play, Check } from 'lucide-react';
import Image from 'next/image';
import heroGraphic from '../../public/yourbot-hero-graphic.png';

export default function HeroTunnel() {
  const router = useRouter();
  const { isSignedIn } = useUser();
  const { openSignUp } = useClerk();
  const { t, language } = useTranslation();

  const handleCreateBot = () => {
    if (isSignedIn) {
      router.push('/dashboard');
    } else {
      openSignUp();
    }
  };

  return (
    <section className="relative min-h-svh w-full flex items-center justify-center overflow-hidden bg-transparent px-4 sm:px-6 md:px-12 lg:px-20 pt-28 pb-16">
      {/* Eased multi-stop vignette for contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08070c]/90 via-[#08070c]/55 to-transparent z-0" />

      {/* Main 2-column container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">
        {/* Left: Copy & CTAs */}
        <div className="flex flex-col justify-center w-full lg:w-1/2 max-w-xl">
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-violet-500/25 bg-[#120f1d] md:bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-200 md:backdrop-blur-md shadow-[0_4px_24px_rgba(139,92,246,0.18)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {t('heroBadge')}
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.14] tracking-tight text-white mb-6">
            {language === 'geo' ? 'აღარ დაკარგო ლიდები' : 'Stop Losing Leads'}
            <br />
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-white bg-clip-text text-transparent">
              {language === 'geo' ? 'სამუშაო საათების შემდეგ.' : 'After Hours.'}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-white/70 mb-8 leading-relaxed">
            {language === 'geo'
              ? 'AI ჩატბოტი 24/7 პასუხობს კლიენტებს, აგროვებს კონტაქტებს და მომენტალურად გიგზავნის Telegram-ზე.'
              : 'Your AI chatbot answers customer questions 24/7, captures leads, and sends them straight to your Telegram.'}
          </p>

          {/* Primary (No Sign-Up Live Demo) + Secondary (Create Free Bot) */}
          <div className="flex flex-wrap items-center gap-3.5 w-full">
            <a
              href="#live-demo"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-purple-600 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap ring-1 ring-white/25 shadow-[0_12px_40px_-8px_rgba(168,85,247,0.8)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_16px_50px_-6px_rgba(168,85,247,0.95)] active:scale-95"
            >
              <Play className="h-3.5 w-3.5 text-white fill-white" />
              <span>{language === 'geo' ? 'სცადე Live Demo (რეგისტრაციის გარეშე)' : 'Try Live Demo — No Sign-Up'}</span>
            </a>

            <button
              onClick={handleCreateBot}
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#110f1a] md:bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white/90 whitespace-nowrap md:backdrop-blur-md transition duration-200 hover:border-violet-400/45 hover:bg-white/[0.08] cursor-pointer"
            >
              <span>{language === 'geo' ? 'შექმენი უფასო ბოტი' : 'Create Free Bot'}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Trust Row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/65">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              {language === 'geo' ? '2 წუთში ინტეგრაცია' : '2-min setup'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              {language === 'geo' ? 'ვები და მობილური აპები' : 'Web & Mobile Apps'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              {language === 'geo' ? 'უფასო პაკეტი • ბარათის გარეშე' : 'Free plan • No card required'}
            </span>
          </div>
        </div>

        {/* Right: Hero Graphic Card */}
        <div className="relative w-full lg:w-1/2 flex justify-center lg:justify-end">
          <div className="pointer-events-none hidden md:block absolute -inset-6 rounded-full bg-violet-600/20 blur-3xl opacity-70" />
          <div className="relative w-full max-w-2xl rounded-2xl p-[1px] bg-gradient-to-br from-violet-400/45 via-fuchsia-500/25 to-white/5 shadow-[0_24px_65px_-12px_rgba(139,92,246,0.45)] transition-all duration-500 hover:-translate-y-0.5 hover:shadow-[0_28px_80px_-8px_rgba(168,85,247,0.6)]">
            <div className="rounded-2xl bg-[#0b0a12] p-1.5">
              <Image
                src={heroGraphic}
                alt="YourBot AI Dashboard & Results Preview"
                sizes="(max-width: 1024px) 100vw, 672px"
                className="w-full h-auto rounded-xl object-contain shadow-2xl border border-white/10"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}