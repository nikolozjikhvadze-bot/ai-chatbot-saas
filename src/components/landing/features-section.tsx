'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslation } from '@/context/LanguageContext';
import { Hotel, ShoppingBag, ShieldCheck, Cpu, Zap, Lock, Smartphone, ArrowUpRight } from 'lucide-react';

export default function FeaturesSection() {
  const { t } = useTranslation();

  return (
    <section id="features" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 md:px-12 bg-transparent">
      {/* Ambient Background Aura */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[720px] rounded-full bg-violet-600/10 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* სათაური */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mb-10 md:mb-12 text-center"
        >
          <span className="mb-3 inline-block rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-wider text-violet-300">
            Capabilities
          </span>
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl bg-gradient-to-r from-white via-white to-white/65 bg-clip-text text-transparent">
            {t('featuresMainTitle')}
          </h2>
        </motion.div>

        {/* BENTO GRID CARDS */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* 1. სასტუმროების სექტორი */}
          <BentoCard
            className="md:col-span-2"
            icon={<Hotel className="h-5 w-5 text-violet-400" />}
            title={t('featureHotelTitle')}
            description={t('featureHotelDesc')}
            glow="from-violet-500/25"
            badge={t('useCaseBadge1')}
            href="/ai-chatbot-for-hotels"
          />

          {/* 2. E-Commerce სექტორი */}
          <BentoCard
            icon={<ShoppingBag className="h-5 w-5 text-fuchsia-400" />}
            title={t('featureEcomTitle')}
            description={t('featureEcomDesc')}
            glow="from-fuchsia-500/25"
            badge={t('useCaseBadge2')}
            href="/ai-chatbot-for-ecommerce"
          />

          {/* 3. AI მოდელები */}
          <BentoCard
            icon={<Cpu className="h-5 w-5 text-cyan-400" />}
            title={t('feature1Title')}
            description={t('feature1Desc')}
            glow="from-cyan-400/25"
          />

          {/* 4. ინტეგრაცია */}
          <BentoCard
            icon={<Zap className="h-5 w-5 text-amber-400" />}
            title={t('feature2Title')}
            description={t('feature2Desc')}
            glow="from-amber-400/25"
          />

          {/* 5. უსაფრთხოება & GDPR */}
          <BentoCard
            icon={<ShieldCheck className="h-5 w-5 text-emerald-400" />}
            title={t('feature3Title')}
            description={t('feature3Desc')}
            glow="from-emerald-400/25"
            badge="GDPR Compliant"
          />

          {/* 6. Mobile Apps (WebView & REST API) */}
          <BentoCard
            className="md:col-span-2"
            icon={<Smartphone className="h-5 w-5 text-pink-400" />}
            title="In-App AI for Mobile Apps"
            description="Plug 24/7 AI support directly into iOS, Android, or React Native apps via a single WebView URL or REST API — zero heavy SDKs."
            glow="from-pink-500/25"
            badge="WebView + REST API"
            href="/ai-chatbot-for-mobile-apps"
          />

          {/* 7. 24/7 მხარდაჭერა */}
          <BentoCard
            icon={<Lock className="h-5 w-5 text-blue-400" />}
            title={t('feature4Title')}
            description={t('feature4Desc')}
            glow="from-blue-500/25"
          />
        </div>
      </div>
    </section>
  );
}

function BentoCard({
  title,
  description,
  glow,
  icon,
  badge,
  href,
  className = '',
}: {
  title: string;
  description: string;
  glow: string;
  icon?: React.ReactNode;
  badge?: string;
  href?: string;
  className?: string;
}) {
  const cardBody = (
    <div className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/85 p-5 sm:p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-[#141122]/90 hover:shadow-[0_16px_40px_-12px_rgba(139,92,246,0.3)] flex flex-col justify-between">
      {/* Top inner hairline highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60 group-hover:opacity-100 transition" />

      {/* Corner ambient glow */}
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gradient-to-br ${glow} to-transparent opacity-0 blur-2xl transition duration-300 group-hover:opacity-100`}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3.5">
          {icon && (
            <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 ring-1 ring-white/5 w-fit group-hover:border-white/20 transition">
              {icon}
            </div>
          )}
          <div className="flex items-center gap-1.5">
            {badge && (
              <span className="rounded-full bg-violet-500/10 border border-violet-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-violet-300">
                {badge}
              </span>
            )}
            {href && (
              <ArrowUpRight className="h-4 w-4 text-white/40 transition duration-200 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            )}
          </div>
        </div>
        <h3 className="text-sm font-semibold sm:text-base text-white tracking-tight">{title}</h3>
        <p className="mt-1.5 text-xs text-white/60 leading-relaxed">{description}</p>
      </div>

      {href && (
        <div className="relative z-10 mt-4 pt-2.5 border-t border-white/5 flex items-center gap-1 text-[11px] font-medium text-violet-300/80 group-hover:text-violet-200 transition">
          <span>Explore solution</span>
          <ArrowUpRight className="h-3 w-3" />
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className={`block h-full ${className}`}>
        {cardBody}
      </Link>
    );
  }

  return <div className={`h-full ${className}`}>{cardBody}</div>;
}