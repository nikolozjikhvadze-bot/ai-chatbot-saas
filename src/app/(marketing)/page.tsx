'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import HeroTunnel from '@/components/landing/hero-tunnel';
import FeaturesSection from '@/components/landing/features-section';
import HowItWorksSection from '@/components/landing/how-it-works-section';
import PricingSection from '@/components/landing/pricing-section';
import FAQSection from '@/components/landing/faq-section';
import ContactSection from '@/components/landing/contact-section';
import Logo from '@/components/Logo';
import Footer from '@/components/landing/footer';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useTranslation } from '@/context/LanguageContext';
import LiveDemoTester from '@/components/landing/live-demo-tester';
import ROICalculator from '@/components/landing/roi-calculator';
import IndustryPreviewSection from '@/components/landing/industry-preview-section';
import ComparisonSection from '@/components/landing/comparison-section';

const ChatbotWidget = dynamic(() => import('@/components/chatWidget'), {
  ssr: false,
});

export default function LandingPage() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeHref, setActiveHref] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isSignedIn, isLoaded, user } = useUser();
  const { t } = useTranslation();

  const [isPaid, setIsPaid] = useState(false);
  const [activePlan, setActivePlan] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isLoaded && isSignedIn && user?.createdAt && user?.id) {
      const createdAtTime = new Date(user.createdAt).getTime();
      const now = new Date().getTime();
      const isBrandNewUser = now - createdAtTime < 120000;

      const trackingKey = `fb_reg_tracked_${user.id}`;
      const hasTracked = localStorage.getItem(trackingKey);

      if (isBrandNewUser && !hasTracked && typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'CompleteRegistration');
        localStorage.setItem(trackingKey, 'true');
        console.log('LOG - Real CompleteRegistration tracked for new user ID:', user.id);
      }
    }
  }, [isLoaded, isSignedIn, user?.createdAt, user?.id]);

  useEffect(() => {
    async function checkPaidStatus() {
      try {
        const res = await fetch('/api/user/status');
        const data = await res.json();
        setIsPaid(Boolean(data.isPaid));
        setActivePlan(data.plan || null);
      } catch (err) {
        console.error('Failed to fetch user status:', err);
      }
    }

    if (isLoaded) {
      checkPaidStatus();
    }
  }, [isLoaded, isSignedIn]);

  const navItems = [
    { name: t('navFeatures' as any), href: '#features' },
    { name: t('navHowItWorks' as any), href: '#how-it-works' },
    { name: 'Tutorial', href: '#tutorial' },
    { name: 'Live Demo', href: '#live-demo' },
    { name: t('navPricing' as any), href: '#pricing' },
    { name: 'FAQ', href: '#faq' },
    { name: t('navContact' as any), href: '#contact' },
  ];

  useEffect(() => {
    const sectionIds = ['features', 'how-it-works', 'tutorial', 'live-demo', 'pricing', 'faq', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px' },
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <main className="bg-transparent text-white antialiased selection:bg-violet-500/45 relative">
      {/* FLOATING PREMIUM NAVBAR */}
      <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-6 pt-3 pointer-events-none">
        <nav
          className={`pointer-events-auto mx-auto max-w-7xl flex items-center justify-between rounded-2xl transition-all duration-300 px-4 sm:px-6 py-3 ${
            scrolled
              ? 'bg-[#09080f]/85 backdrop-blur-2xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
              : 'bg-[#08070c]/55 backdrop-blur-xl border border-white/[0.06]'
          }`}
        >
          <a
            href="/"
            className="flex items-center cursor-pointer transition hover:opacity-85 shrink-0 z-50"
          >
            <Logo variant="full" className="h-6 sm:h-7 w-auto" />
          </a>

          {/* DESKTOP NAV */}
          <div
            className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.03] p-1 lg:flex"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {navItems.map((item, index) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredIndex(index)}
                  className={`relative px-3 py-1.5 text-xs font-medium transition-colors rounded-full whitespace-nowrap ${
                    isActive ? 'text-white' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {(hoveredIndex === index || (hoveredIndex === null && isActive)) && (
                    <motion.div
                      layoutId="nav-hover-indicator"
                      className="absolute inset-0 rounded-full bg-white/[0.09] border border-white/10"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    >
                      <span className="absolute bottom-0 left-1/2 h-[2px] w-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400" />
                    </motion.div>
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.href === '#live-demo' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                    {item.name}
                  </span>
                </a>
              );
            })}
          </div>

          {/* RIGHT CONTROLS & MOBILE TOGGLE */}
          <div className="flex items-center gap-2 sm:gap-3 z-50">
            <div className="scale-90 sm:scale-100 origin-right">
              <LanguageSwitcher />
            </div>

            {/* DESKTOP AUTH */}
            <div className="hidden md:flex items-center gap-2.5">
              {!isSignedIn ? (
                <>
                  <SignInButton mode="modal">
                    <button className="text-xs font-medium text-white/70 transition hover:text-white cursor-pointer px-3 py-2 rounded-xl hover:bg-white/5">
                      {t('authSignIn' as any)}
                    </button>
                  </SignInButton>

                  <SignUpButton mode="modal">
                    <button className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.35)] transition hover:opacity-90 cursor-pointer flex items-center gap-1.5">
                      <span>{t('authGetStarted' as any)}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </SignUpButton>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <a
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/15 px-3.5 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 hover:text-white"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>{t('dashboardLink' as any)}</span>
                  </a>
                  <UserButton />
                </div>
              )}
            </div>

            {/* MOBILE HAMBURGER BUTTON */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex items-center justify-center p-2 rounded-xl border border-white/10 bg-white/5 text-white/80 hover:text-white lg:hidden cursor-pointer focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* MOBILE DRAWER */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="pointer-events-auto mt-2 mx-auto max-w-7xl rounded-2xl bg-[#09080f]/95 backdrop-blur-2xl border border-white/10 p-5 lg:hidden shadow-2xl flex flex-col gap-1"
            >
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-3 rounded-xl text-sm font-medium text-white/85 hover:text-white hover:bg-white/5 transition flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    {item.href === '#live-demo' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                    {item.name}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/30" />
                </a>
              ))}

              <div className="pt-4 mt-2 border-t border-white/10">
                {!isSignedIn ? (
                  <div className="flex flex-col gap-2.5">
                    <SignUpButton mode="modal">
                      <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full flex items-center justify-between rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] transition active:scale-[0.98] cursor-pointer"
                      >
                        <span>{t('authGetStarted' as any)}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </SignUpButton>

                    <span className="text-center text-[11px] text-white/40">
                      7-day free trial • Cancel anytime
                    </span>

                    <SignInButton mode="modal">
                      <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center py-2 text-xs font-medium text-white/65 hover:text-white transition cursor-pointer"
                      >
                        {t('authSignIn' as any)}
                      </button>
                    </SignInButton>
                  </div>
                ) : (
                  <a
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-between rounded-xl bg-violet-600/25 border border-violet-500/40 px-5 py-3 text-sm font-semibold text-violet-200"
                  >
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" />
                      {t('dashboardLink' as any)}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* SECTIONS */}
      <HeroTunnel />
      <FeaturesSection />
      <HowItWorksSection />
      <LiveDemoTester />
      <IndustryPreviewSection />
      <ROICalculator />
      <ComparisonSection />
      <PricingSection isPaid={isPaid} activePlan={activePlan} />
      <FAQSection />
      <ContactSection />
      <Footer />

      <ChatbotWidget />
    </main>
  );
}