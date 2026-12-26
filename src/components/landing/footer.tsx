'use client';

import { Sparkles, Globe, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-transparent py-12 text-white">
      {/* Background Ambient Glow (Desktop only) */}
      <div className="pointer-events-none hidden md:block absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 bottom-0 h-[150px] w-full max-w-[800px] -translate-x-1/2 rounded-full bg-violet-600/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                fill="none"
                className="h-8 w-8 shrink-0 rounded-xl shadow-md shadow-violet-500/25 ring-1 ring-white/15"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="ft-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#141024" />
                    <stop offset="1" stopColor="#08070C" />
                  </linearGradient>
                  <linearGradient id="ft-neon" x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#7C3AED" />
                    <stop offset="0.55" stopColor="#A855F7" />
                    <stop offset="1" stopColor="#F472B6" />
                  </linearGradient>
                  <linearGradient id="ft-visor" x1="16" y1="24" x2="48" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#6366F1" />
                    <stop offset="0.55" stopColor="#E879F9" />
                    <stop offset="1" stopColor="#F472B6" />
                  </linearGradient>
                </defs>
                <rect width="64" height="64" rx="16" fill="url(#ft-bg)" />
                <path
                  d="M19 13H45C50.5 13 54 16.5 54 22V37C54 42.5 50.5 46 45 46H43L46.5 54.5C46.9 55.4 45.9 56.2 45.1 55.6L34.5 46H19C13.5 46 10 42.5 10 37V22C10 16.5 13.5 13 19 13Z"
                  stroke="url(#ft-neon)"
                  strokeWidth="4.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M23 13L26 22M41 13L38 22"
                  stroke="url(#ft-neon)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <rect
                  x="16"
                  y="21.5"
                  width="32"
                  height="13.5"
                  rx="6.5"
                  fill="url(#ft-visor)"
                  stroke="url(#ft-neon)"
                  strokeWidth="2.5"
                />
                <rect x="13" y="25.5" width="3.5" height="6" rx="1.75" fill="#7C3AED" />
                <rect x="47.5" y="25.5" width="3.5" height="6" rx="1.75" fill="#E879F9" />
                <path
                  d="M26 39.2C28 41.8 36 41.8 38 39.2"
                  stroke="url(#ft-neon)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <path
                  d="M47 37L48.4 41.2L52.5 42.6L48.4 44L47 48.2L45.6 44L41.5 42.6L45.6 41.2L47 37Z"
                  fill="#FDF4FF"
                />
              </svg>
              <span className="text-lg font-bold bg-gradient-to-r from-white via-white/90 to-white/60 bg-clip-text text-transparent">
                YourBot
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/50">
              {t('footerBrandDesc')}
            </p>
            {/* GDPR / Security Trust Badge */}
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>{t('footerSecurityNotice')}</span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/80">
              {t('footerNavTitle')}
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/60">
              <li>
                <a href="#features" className="transition hover:text-white">
                  {t('footerNavFeatures')}
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="transition hover:text-white">
                  {t('footerNavHowItWorks')}
                </a>
              </li>
              <li>
                <a href="#pricing" className="transition hover:text-white">
                  {t('footerNavPricing')}
                </a>
              </li>
              <li>
                <a href="#contact" className="transition hover:text-white">
                  {t('footerNavContact')}
                </a>
              </li>
            </ul>
          </div>

          {/* Solutions (SEO Pages) */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/80">
              Solutions
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/60">
              <li>
                <a href="/ai-chatbot-for-hotels" className="transition hover:text-white">
                  AI Chatbot for Hotels
                </a>
              </li>
              <li>
                <a href="/ai-chatbot-for-clinics" className="transition hover:text-white">
                  AI Chatbot for Clinics
                </a>
              </li>
              <li>
                <a href="/ai-chatbot-for-ecommerce" className="transition hover:text-white">
                  AI Chatbot for E-Commerce
                </a>
              </li>
              <li>
                <a href="/ai-chatbot-for-mobile-apps" className="transition hover:text-white">
                  AI Chatbot for Mobile Apps
                </a>
              </li>
              <li>
                <a href="/#live-demo" className="transition hover:text-white">
                  Live Website Demo
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/80">
              {t('footerLegalTitle')}
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/60">
              <li>
                <a href="/privacy" className="transition hover:text-white">
                  {t('footerLegalPrivacy')}
                </a>
              </li>
              <li>
                <a href="/terms" className="transition hover:text-white">
                  {t('footerLegalTerms')}
                </a>
              </li>
              <li>
                <a href="/cookies" className="transition hover:text-white">
                  {t('footerLegalCookies')}
                </a>
              </li>
            </ul>
          </div>

          {/* Socials / Contact Info */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/80">
              {t('footerSocialTitle')}
            </h4>
            <p className="mt-3 text-xs text-white/50 leading-relaxed">
              {t('footerSocialDesc')}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-white/60">
              {/* Whop Store */}
              <a
                href="https://whop.com/yourbot/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Whop Store"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-violet-500/40 hover:bg-white/[0.06] hover:text-white"
                title="Whop Store"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="mailto:yourbot95@gmail.com"
                className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white/75 transition hover:border-violet-500/40 hover:bg-white/[0.06] hover:text-white"
              >
                Questions? yourbot95@gmail.com — answered 24/7.
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 sm:flex-row text-xs text-white/40">
          <p>© {new Date().getFullYear()} YourBot. {t('footerAllRights')}</p>
          <p className="flex items-center gap-1.5">
            {t('footerMadeWith')} <Sparkles className="h-3 w-3 text-fuchsia-400" />
          </p>
        </div>
      </div>
    </footer>
  );
}