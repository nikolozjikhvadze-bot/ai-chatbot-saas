'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useClerk } from '@clerk/nextjs';
import { Check, Sparkles, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';

type PaidPlanKey = 'starter' | 'pro' | 'scale';

interface PricingSectionProps {
  isPaid?: boolean;
  activePlan?: string | null;
}

const PLAN_LINKS: Record<PaidPlanKey, string> = {
  starter: 'https://whop.com/checkout/plan_WHaU3Xzw0nVry',
  pro: 'https://whop.com/checkout/plan_rSbXS6vO4OcIY',
  scale: 'https://whop.com/checkout/plan_FtrRHrDJyeN5n',
};

const WHOP_MANAGE_URL = 'https://whop.com/hub/';
const PENDING_CHECKOUT_KEY = 'yourbot_pending_whop_checkout';

function buildWhopCheckoutUrl(baseUrl: string, email: string): string {
  const url = new URL(baseUrl);
  if (email) {
    url.searchParams.set('email', email);
    url.searchParams.set('email.disabled', '1');
  }
  return url.toString();
}

interface PlanTier {
  id: 'free' | PaidPlanKey;
  name: string;
  price: string;
  period: string;
  badge?: string;
  description: string;
  cta: string;
  highlighted?: boolean;
  features: string[];
}

const PLANS: PlanTier[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Try YourBot live on your website with zero risk.',
    cta: 'Start Free',
    features: [
      '1 active AI chatbot',
      '50 AI replies / month',
      'Website widget & WebView embed',
      'Instant Telegram lead alerts',
      'No credit card required',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '$29',
    period: '/month',
    badge: '7-day free trial',
    description: 'Essential 24/7 AI support and lead capture for growing sites.',
    cta: 'Start 7-day free trial',
    features: [
      '1 active AI chatbot',
      '1,000 AI replies / month',
      'Removes "Powered by YourBot.site" badge',
      'Telegram alerts + live human takeover',
      'Full REST API for mobile apps',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$69',
    period: '/month',
    badge: 'Most Popular • 7-day trial',
    description: 'Built for busy businesses and multi-brand teams.',
    cta: 'Start 7-day free trial',
    highlighted: true,
    features: [
      '3 active AI chatbots',
      '5,000 AI replies / month',
      'Removes "Powered by YourBot.site" badge',
      'Telegram alerts + live human takeover',
      'Priority support & custom welcome flows',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    price: '$139',
    period: '/month',
    badge: '7-day free trial',
    description: 'High-volume automation for agencies and large platforms.',
    cta: 'Start 7-day free trial',
    features: [
      'Unlimited active AI chatbots',
      '20,000 AI replies / month',
      'Removes "Powered by YourBot.site" badge',
      'Telegram alerts + live human takeover',
      'Dedicated onboarding & agency scale',
    ],
  },
];

export default function PricingSection({
  isPaid = false,
  activePlan = null,
}: PricingSectionProps) {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();
  const { openSignUp } = useClerk();
  const [redirectingPlan, setRedirectingPlan] = useState<PaidPlanKey | null>(null);

  const userEmail =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    '';

  const normalizedActivePlan = (activePlan || '').toLowerCase();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const pendingPlan = sessionStorage.getItem(PENDING_CHECKOUT_KEY) as PaidPlanKey | null;
    if (pendingPlan && PLAN_LINKS[pendingPlan]) {
      sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
      setRedirectingPlan(pendingPlan);
      window.location.href = buildWhopCheckoutUrl(PLAN_LINKS[pendingPlan], userEmail);
    }
  }, [isLoaded, isSignedIn, userEmail]);

  const handlePlanClick = (planId: PlanTier['id'], isCurrentPaidPlan: boolean) => {
    if (!isLoaded) return;

    if (isCurrentPaidPlan) {
      window.open(WHOP_MANAGE_URL, '_blank', 'noopener,noreferrer');
      return;
    }

    if (planId === 'free') {
      if (isSignedIn) {
        router.push('/dashboard');
      } else {
        openSignUp({ forceRedirectUrl: '/dashboard' });
      }
      return;
    }

    if (!isSignedIn) {
      sessionStorage.setItem(PENDING_CHECKOUT_KEY, planId);
      openSignUp({ forceRedirectUrl: '/#pricing' });
      return;
    }

    setRedirectingPlan(planId);
    window.location.href = buildWhopCheckoutUrl(PLAN_LINKS[planId], userEmail);
  };

  return (
    <section
      id="pricing"
      className="relative w-full bg-transparent py-24 px-4 sm:px-6 md:px-12 lg:px-20"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 backdrop-blur-md px-4 py-1.5 text-xs font-medium text-violet-200 mb-4 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            Simple, Transparent Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
            Start Free. Scale When Ready.
          </h2>
          <p className="text-sm sm:text-base text-white/60 leading-relaxed">
            Launch your AI assistant in 60 seconds for free, or unlock higher reply limits and
            white-label branding with a 7-day free trial.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          {PLANS.map((plan) => {
            const isRedirecting = redirectingPlan === plan.id;
            const isCurrentPaidPlan =
              isPaid &&
              plan.id !== 'free' &&
              normalizedActivePlan.includes(plan.id);

            const buttonLabel = isCurrentPaidPlan
              ? 'Manage Plan'
              : plan.id === 'free' && isSignedIn
                ? 'Go to Dashboard'
                : plan.cta;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 backdrop-blur-xl transition-all duration-200 ${
                  plan.highlighted
                    ? 'bg-violet-950/25 border border-violet-500/45 shadow-[0_0_45px_-12px_rgba(139,92,246,0.4)]'
                    : 'bg-white/[0.03] border border-white/10 hover:border-white/20 hover:bg-white/[0.05]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4 min-h-[26px]">
                    <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                    {isCurrentPaidPlan ? (
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Active Plan
                      </span>
                    ) : (
                      plan.badge && (
                        <span
                          className={`text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${
                            plan.highlighted
                              ? 'bg-violet-500/20 text-violet-200 border border-violet-400/30'
                              : 'bg-white/5 text-white/70 border border-white/10'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="text-4xl font-bold tracking-tight text-white tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-sm text-white/50">{plan.period}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-white/60 leading-relaxed mb-6 min-h-[40px]">
                    {plan.description}
                  </p>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-white/80"
                      >
                        <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handlePlanClick(plan.id, isCurrentPaidPlan)}
                  disabled={isRedirecting}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                    plan.highlighted
                      ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/25'
                      : 'bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-md'
                  }`}
                >
                  {isRedirecting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Opening Checkout...</span>
                    </>
                  ) : (
                    <>
                      <span>{buttonLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-white/45">
          <ShieldCheck className="w-4 h-4 text-violet-400/80" />
          <span>Secure billing via Whop • Cancel anytime during your 7-day trial</span>
        </div>
      </div>
    </section>
  );
}