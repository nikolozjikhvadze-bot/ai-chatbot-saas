'use client';

import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Check, Sparkles, ArrowRight, ShieldCheck, Settings } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

interface PricingSectionProps {
  isPaid?: boolean;
  activePlan?: string | null;
}

export default function PricingSection({ isPaid = false, activePlan = null }: PricingSectionProps) {
  const { t, language } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isAnnual, setIsAnnual] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 20,
    restDelta: 0.001,
  });

  const strokeDashoffset = useTransform(smoothProgress, [0, 1], [1200, 0]);

  const plans = [
    {
      id: 'starter',
      name: t('planStarterTitle'),
      priceMonthly: '$29',
      priceAnnual: '$290',
      desc: t('planStarterDesc'),
      features: [
        t('featureStarter1'),
        t('featureStarter2'),
        t('featureStarter3'),
        t('featureStarter4'),
      ],
      popular: false,
      trialDays: 7,
      ctaLink: 'https://whop.com/yourbot/yourbot-starter/',
    },
    {
      id: 'pro',
      name: t('planProTitle'),
      priceMonthly: '$69',
      priceAnnual: '$690',
      desc: t('planProDesc'),
      features: [
        t('featurePro1'),
        t('featurePro2'),
        t('featurePro3'),
        t('featurePro5'),
      ],
      popular: true,
      trialDays: 7,
      ctaLink: 'https://whop.com/yourbot/yourbot-pro-plan/',
    },
    {
      id: 'scale',
      name: t('planScaleTitle'),
      priceMonthly: '$139',
      priceAnnual: '$1,390',
      desc: t('planScaleDesc'),
      features: [
        t('featureScale1'),
        t('featureScale2'),
        t('featureScale3'),
      ],
      popular: false,
      trialDays: 7,
      ctaLink: 'https://whop.com/yourbot/yourbot-scale/',
    },
  ];

  const manageSubscriptionLink = 'https://whop.com/hub/';
  const normalizedActivePlan = activePlan?.toLowerCase().trim() || null;

  return (
    <div id="pricing" ref={containerRef} className="relative h-auto py-20 md:h-[220vh] bg-transparent">
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 sm:px-6 md:sticky md:top-0 md:h-screen md:overflow-hidden">
        
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[300px] sm:h-[500px] w-full max-w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[140px]" />
          <div className="absolute bottom-10 right-10 h-[250px] w-[250px] sm:w-[400px] rounded-full bg-fuchsia-500/10 blur-[120px]" />
        </div>

        <div className="pointer-events-none absolute inset-12 rounded-3xl overflow-hidden border-0 md:border md:border-white/15 hidden md:block">
          <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" fill="none">
            <rect
              x="1"
              y="1"
              width="calc(100% - 2px)"
              height="calc(100% - 2px)"
              rx="24"
              className="stroke-white/10"
              strokeWidth="1"
            />
            <motion.rect
              x="1"
              y="1"
              width="calc(100% - 2px)"
              height="calc(100% - 2px)"
              rx="24"
              stroke="url(#pricing-gradient)"
              strokeWidth="2"
              strokeDasharray="1200"
              style={{ strokeDashoffset }}
            />
            <defs>
              <linearGradient id="pricing-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="50%" stopColor="#d946ef" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="relative mx-auto w-full max-w-6xl py-6">
          <div className="relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300 sm:px-4 sm:py-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
              <span>{t('pricingBadge')}</span>
            </motion.div>

            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl bg-gradient-to-r from-white via-white to-white/65 bg-clip-text text-transparent">
              {t('pricingTitle')}
            </h2>
            <p className="mt-1.5 text-xs text-white/60 sm:text-sm">
              {t('pricingSubtitle')}
            </p>

            {/* Sleek Pill Toggle */}
            <div className="mt-5 inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#0e0c18]/90 px-4 py-1.5 backdrop-blur-md">
              <span className={`text-xs sm:text-sm font-medium transition ${!isAnnual ? 'text-white' : 'text-white/40'}`}>
                {t('pricingMonthly')}
              </span>
              <button
                type="button"
                onClick={() => setIsAnnual(!isAnnual)}
                className="relative h-6 w-12 rounded-full bg-white/10 p-1 transition-colors duration-300 hover:bg-white/20 cursor-pointer"
                aria-label="Toggle annual billing"
              >
                <motion.div
                  className="h-4 w-4 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 shadow-md"
                  animate={{ x: isAnnual ? 24 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
              <div className="flex items-center gap-2">
                <span className={`text-xs sm:text-sm font-medium transition ${isAnnual ? 'text-white' : 'text-white/40'}`}>
                  {t('pricingAnnual')}
                </span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  {t('pricingSave')}
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {plans.map((plan, index) => {
              const isCurrentPlan =
                isPaid && (normalizedActivePlan ? normalizedActivePlan === plan.id : plan.id === 'starter');

              return (
                <div
                  key={index}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 p-5 sm:p-6 backdrop-blur-2xl ${
                    isCurrentPlan
                      ? 'border-emerald-500/60 bg-gradient-to-b from-emerald-500/[0.1] via-[#0e0c18]/90 to-[#0b0a12]/95 shadow-[0_20px_50px_-15px_rgba(16,185,129,0.28)]'
                      : plan.popular
                        ? 'border-violet-500/55 bg-gradient-to-b from-violet-500/[0.12] via-[#0e0c18]/90 to-[#0b0a12]/95 shadow-[0_22px_60px_-15px_rgba(139,92,246,0.38)]'
                        : 'border-white/10 bg-[#0e0c18]/80 hover:border-violet-400/30 hover:bg-[#131020]/90'
                  }`}
                >
                  {/* Top hairline highlight */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-70" />

                  {plan.popular && !isCurrentPlan && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white shadow-lg shadow-violet-600/40 ring-1 ring-white/20">
                      {t('pricingPopular')}
                    </div>
                  )}

                  {isCurrentPlan && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-3.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-black shadow-lg">
                      {language === 'geo' ? 'აქტიური გეგმა' : 'Current Plan'}
                    </div>
                  )}

                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">{plan.name}</h3>
                    <p className="mt-1 text-[11px] text-white/55 min-h-[28px] leading-relaxed">
                      {plan.desc}
                    </p>

                    <div className="mt-3.5 flex items-baseline gap-1.5">
                      <span className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-white">
                        {isAnnual ? plan.priceAnnual : plan.priceMonthly}
                      </span>
                      <span className="text-xs text-white/50">
                        {isAnnual ? t('pricingPerYear') : t('pricingPerMonth')}
                      </span>
                    </div>

                    {isCurrentPlan ? (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{t('pricingActiveSub')}</span>
                      </div>
                    ) : (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-violet-500/10 border border-violet-500/30 px-2.5 py-1 text-[11px] font-medium text-violet-200">
                        <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
                        <span>
                          {isPaid
                            ? language === 'geo'
                              ? 'გეგმის შეცვლა / განახლება'
                              : 'Switch or upgrade plan'
                            : language === 'geo'
                              ? `${plan.trialDays}-დღიანი უფასო ტრიალი`
                              : `${plan.trialDays}-day free trial included`}
                        </span>
                      </div>
                    )}

                    <div className="mt-4 border-t border-white/10 pt-4">
                      <ul className="space-y-2.5">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2.5 text-xs text-white/80">
                            <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                              <Check className="h-2.5 w-2.5" />
                            </div>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex flex-col gap-2">
                    <a
                      href={isCurrentPlan ? manageSubscriptionLink : plan.ctaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group/btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl p-px font-medium text-white transition duration-300 ${
                        isCurrentPlan
                          ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40'
                          : plan.popular
                            ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 shadow-lg shadow-violet-500/30'
                            : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      <span
                        className={`flex w-full items-center justify-center gap-2 rounded-[11px] px-4 py-2.5 text-xs sm:text-sm font-semibold transition duration-300 ${
                          isCurrentPlan
                            ? 'bg-[#0d0c14]/80 group-hover/btn:bg-transparent'
                            : plan.popular
                              ? 'bg-[#0d0c14]/75 group-hover/btn:bg-transparent'
                              : 'bg-transparent'
                        }`}
                      >
                        {isCurrentPlan ? (
                          <>
                            <Settings className="h-3.5 w-3.5 text-emerald-400 transition-transform duration-300 group-hover/btn:rotate-45" />
                            <span className="text-emerald-300">
                              {t('pricingManageSub') !== 'pricingManageSub'
                                ? t('pricingManageSub')
                                : language === 'geo'
                                  ? 'გამოწერის მართვა / გაუქმება'
                                  : 'Manage / Cancel Subscription'}
                            </span>
                          </>
                        ) : (
                          <>
                            {isPaid
                              ? language === 'geo'
                                ? `${plan.name}-ზე გადასვლა`
                                : `Switch to ${plan.name}`
                              : t('pricingCtaFreeTrial')}
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                          </>
                        )}
                      </span>
                    </a>

                    <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/45 pt-1">
                      <ShieldCheck className="h-3 w-3 text-violet-400" />
                      <span>{t('whopSecurePayment')}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}