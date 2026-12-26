'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useUser, useClerk } from '@clerk/nextjs';
import { Check, Sparkles, ArrowRight, ShieldCheck, Settings } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

interface PricingSectionProps {
  isPaid?: boolean;
  activePlan?: string | null;
}

const PENDING_CHECKOUT_KEY = 'yourbot_pending_whop_checkout';

export default function PricingSection({ isPaid = false, activePlan = null }: PricingSectionProps) {
  const { t, language } = useTranslation();
  const { isLoaded, isSignedIn, user } = useUser();
  const { openSignUp } = useClerk();
  const [isAnnual, setIsAnnual] = useState(false);

  const userEmail = user?.primaryEmailAddress?.emailAddress || '';

  const appendEmailToWhopUrl = (baseUrl: string, email: string) => {
    if (!email) return baseUrl;
    try {
      const url = new URL(baseUrl);
      url.searchParams.set('email', email);
      url.searchParams.set('email.disabled', '1');
      return url.toString();
    } catch {
      return baseUrl;
    }
  };

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    try {
      const pendingUrl = sessionStorage.getItem(PENDING_CHECKOUT_KEY);
      if (pendingUrl) {
        sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
        window.location.href = appendEmailToWhopUrl(pendingUrl, userEmail);
      }
    } catch {
      // ignore storage errors
    }
  }, [isLoaded, isSignedIn, userEmail]);

  const handleUnauthenticatedPaidClick = (whopUrl: string) => {
    try {
      sessionStorage.setItem(PENDING_CHECKOUT_KEY, whopUrl);
    } catch {
      // ignore storage errors
    }
    openSignUp({ forceRedirectUrl: '/#pricing' });
  };

  const handleUnauthenticatedFreeClick = () => {
    openSignUp({ forceRedirectUrl: '/dashboard' });
  };

  const plans = [
    {
      id: 'free',
      name: language === 'geo' ? 'უფასო' : 'Free',
      priceMonthly: '$0',
      priceAnnual: '$0',
      desc:
        language === 'geo'
          ? 'დაიწყეთ უფასოდ, ბარათის გარეშე'
          : 'Start free, no credit card required',
      features:
        language === 'geo'
          ? [
              '1 AI ჩატბოტი',
              '50 AI პასუხი თვეში',
              'მყისიერი Telegram ლიდები',
              '1-ხაზიანი კოდით ჩასმა',
              'Powered by YourBot ბეიჯი',
            ]
          : [
              '1 AI Chatbot',
              '50 AI replies / month',
              'Instant Telegram lead alerts',
              '1-line website embed',
              'Powered by YourBot badge',
            ],
      popular: false,
      isFree: true,
      trialDays: 0,
      ctaLink: '/dashboard',
    },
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
        language === 'geo' ? 'მყისიერი Telegram ლიდები' : 'Instant Telegram lead alerts',
        language === 'geo' ? 'Powered by YourBot ბეიჯის მოხსნა' : 'Removes "Powered by YourBot" badge',
      ],
      popular: false,
      isFree: false,
      trialDays: 7,
      ctaLink: 'https://whop.com/checkout/plan_WHaU3Xzw0nVry',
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
        language === 'geo' ? 'მყისიერი Telegram ლიდები' : 'Instant Telegram lead alerts',
        language === 'geo' ? 'ბრენდინგის გარეშე (White-label)' : 'No "Powered by YourBot" badge',
      ],
      popular: true,
      isFree: false,
      trialDays: 7,
      ctaLink: 'https://whop.com/checkout/plan_rSbXS6vO4OcIY',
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
        language === 'geo' ? 'მყისიერი Telegram ლიდები' : 'Instant Telegram lead alerts',
        language === 'geo' ? 'ბრენდინგის გარეშე (White-label)' : 'No "Powered by YourBot" badge',
      ],
      popular: false,
      isFree: false,
      trialDays: 7,
      ctaLink: 'https://whop.com/checkout/plan_FtrRHrDJyeN5n',
    },
  ];

  const manageSubscriptionLink = 'https://whop.com/hub/';
  const normalizedActivePlan = activePlan?.toLowerCase().trim() || null;

  return (
    <section id="pricing" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 bg-transparent">
      <div className="pointer-events-none hidden md:block absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-full max-w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute bottom-10 right-10 h-[250px] w-[400px] rounded-full bg-fuchsia-500/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300 sm:px-4 sm:py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
            <span>{t('pricingBadge')}</span>
          </div>

          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl bg-gradient-to-r from-white via-white to-white/65 bg-clip-text text-transparent">
            {t('pricingTitle')}
          </h2>
          <p className="mt-2 text-xs text-white/65 sm:text-sm font-medium">
            {t('pricingSubtitle')}
          </p>

          {/* Sleek Pill Toggle */}
          <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#0e0c18] px-4 py-1.5">
            <span className={`text-xs sm:text-sm font-medium transition ${!isAnnual ? 'text-white' : 'text-white/45'}`}>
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
              <span className={`text-xs sm:text-sm font-medium transition ${isAnnual ? 'text-white' : 'text-white/45'}`}>
                {t('pricingAnnual')}
              </span>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 whitespace-nowrap">
                {t('pricingSave')}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 items-stretch">
          {plans.map((plan, index) => {
            const isCurrentPlan =
              isPaid && !plan.isFree && (normalizedActivePlan ? normalizedActivePlan === plan.id : plan.id === 'starter');
            const checkoutHref = isCurrentPlan
              ? manageSubscriptionLink
              : appendEmailToWhopUrl(plan.ctaLink, userEmail);

            return (
              <div
                key={index}
                className={`group relative flex flex-col justify-between rounded-2xl border transition-all duration-300 hover:-translate-y-1 p-6 md:backdrop-blur-xl ${
                  isCurrentPlan
                    ? 'border-emerald-500/60 bg-gradient-to-b from-[#0e1b18] via-[#0e0c18] to-[#0b0a12] shadow-[0_20px_50px_-15px_rgba(16,185,129,0.3)]'
                    : plan.popular
                      ? 'border-violet-500/55 bg-gradient-to-b from-[#1a122e] via-[#0e0c18] to-[#0b0a12] shadow-[0_22px_60px_-15px_rgba(139,92,246,0.42)]'
                      : 'border-white/10 bg-[#0e0c18] hover:border-violet-400/40 hover:bg-[#131020] hover:shadow-[0_18px_45px_-18px_rgba(139,92,246,0.22)]'
                }`}
              >
                {/* Inner edge glare */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {plan.popular && !isCurrentPlan && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white shadow-lg shadow-violet-600/40 ring-1 ring-white/25 whitespace-nowrap">
                    {t('pricingPopular')}
                  </div>
                )}

                {isCurrentPlan && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 rounded-full bg-emerald-500 px-3.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-black shadow-lg whitespace-nowrap">
                    {language === 'geo' ? 'აქტიური გეგმა' : 'Current Plan'}
                  </div>
                )}

                <div className="relative z-10 pt-1">
                  <h3 className="text-lg font-bold text-white tracking-tight">{plan.name}</h3>
                  <p className="mt-1 text-xs font-medium text-white/60 min-h-[32px] leading-relaxed">
                    {plan.desc}
                  </p>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-white">
                      {isAnnual ? plan.priceAnnual : plan.priceMonthly}
                    </span>
                    <span className="text-xs font-medium text-white/55">
                      {plan.isFree
                        ? language === 'geo'
                          ? '/ თვე'
                          : '/ month'
                        : isAnnual
                          ? t('pricingPerYear')
                          : t('pricingPerMonth')}
                    </span>
                  </div>

                  {isCurrentPlan ? (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{t('pricingActiveSub')}</span>
                    </div>
                  ) : plan.isFree ? (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white/85">
                      <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                      <span>
                        {language === 'geo' ? 'უფასოდ • ბარათის გარეშე' : 'Free forever • No card'}
                      </span>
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

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <ul className="space-y-2.5">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2.5 text-xs font-medium text-white/85">
                          <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                            <Check className="h-2.5 w-2.5" />
                          </div>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex flex-col gap-2">
                  {plan.isFree ? (
                    isSignedIn ? (
                      <Link
                        href={plan.ctaLink}
                        className="group/btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl p-px font-medium text-white transition duration-300 bg-white/15 hover:bg-white/25 whitespace-nowrap"
                      >
                        <span className="flex w-full items-center justify-center gap-2 rounded-[11px] px-4 py-2.5 text-xs sm:text-sm font-semibold">
                          {language === 'geo' ? 'უფასოდ დაწყება' : 'Start Free'}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                        </span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={handleUnauthenticatedFreeClick}
                        className="group/btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl p-px font-medium text-white transition duration-300 bg-white/15 hover:bg-white/25 whitespace-nowrap cursor-pointer"
                      >
                        <span className="flex w-full items-center justify-center gap-2 rounded-[11px] px-4 py-2.5 text-xs sm:text-sm font-semibold">
                          {language === 'geo' ? 'უფასოდ დაწყება' : 'Start Free'}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                        </span>
                      </button>
                    )
                  ) : !isSignedIn ? (
                    <button
                      type="button"
                      onClick={() => handleUnauthenticatedPaidClick(plan.ctaLink)}
                      className={`group/btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl p-px font-medium text-white transition duration-300 whitespace-nowrap cursor-pointer ${
                        plan.popular
                          ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 shadow-lg shadow-violet-500/30'
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      <span
                        className={`flex w-full items-center justify-center gap-2 rounded-[11px] px-4 py-2.5 text-xs sm:text-sm font-semibold transition duration-300 ${
                          plan.popular ? 'bg-[#0d0c14]/75 group-hover/btn:bg-transparent' : 'bg-transparent'
                        }`}
                      >
                        {t('pricingCtaFreeTrial')}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      </span>
                    </button>
                  ) : (
                    <a
                      href={checkoutHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group/btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl p-px font-medium text-white transition duration-300 whitespace-nowrap ${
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
                  )}

                  <div className="flex items-start justify-center gap-1.5 text-center text-[11px] font-medium text-white/55 pt-1 leading-relaxed">
                    <ShieldCheck className="h-3 w-3 mt-0.5 shrink-0 text-violet-400" />
                    <span>
                      {plan.isFree
                        ? language === 'geo'
                          ? 'ბარათი არ არის საჭირო'
                          : 'No credit card required'
                        : language === 'geo'
                          ? `პირველი 7 დღე უფასო, შემდეგ ${isAnnual ? `${plan.priceAnnual}/წელი` : `${plan.priceMonthly}/თვე`}. გადახდას მართავს Whop; გაუქმება ნებისმიერ დროს.`
                          : `First 7 days free, then ${isAnnual ? `${plan.priceAnnual}/year` : `${plan.priceMonthly}/month`}. Billing is handled by Whop; cancel any time.`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}