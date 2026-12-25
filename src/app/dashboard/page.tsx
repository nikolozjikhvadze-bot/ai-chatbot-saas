'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { useTranslation } from '@/context/LanguageContext';
import {
  Sparkles,
  Plus,
  Folder,
  CreditCard,
  Lock,
  Bot,
  Search,
  CheckCircle2,
  ArrowUpRight,
  Zap,
  Menu,
  X,
  AlertTriangle,
  Settings,
} from 'lucide-react';
import TrialSuccessModal from '@/components/TrialSuccessModal';

interface Project {
  id: string;
  title: string;
  bot_id?: string;
  created_at: string;
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isPaid, setIsPaid] = useState<boolean>(false);
  const [monthlyReplies, setMonthlyReplies] = useState<number>(0);
  const [monthlyReplyLimit, setMonthlyReplyLimit] = useState<number | null>(50);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const res = await fetch('/api/projects');
        const data = await res.json();

        if (data.success) {
          if (data.projects) setProjects(data.projects);
          setIsPaid(Boolean(data.isPaid));
          setMonthlyReplies(typeof data.monthlyReplies === 'number' ? data.monthlyReplies : 0);
          setMonthlyReplyLimit(
            typeof data.monthlyReplyLimit === 'number' ? data.monthlyReplyLimit : null
          );
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const cleanAddProjectLabel = t('dashAddProject').replace(/^\+\s*/, '');
  const canCreateBot = isPaid || projects.length === 0;

  const limit = monthlyReplyLimit || 50;
  const usagePercent = Math.min(100, Math.round((monthlyReplies / limit) * 100));
  const isNearLimit = !isPaid && usagePercent >= 80 && usagePercent < 100;
  const isAtLimit = !isPaid && monthlyReplies >= limit;

  return (
    <div className="yb-dashboard-root relative min-h-svh bg-[#07060a] text-white flex flex-col overflow-x-hidden">
      {/* Ambient Background Glow */}
      <div className="hidden md:block pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[820px] rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[420px] rounded-full bg-fuchsia-600/10 blur-[130px]" />
      </div>

      {/* Floating Glassmorphic Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 px-4 sm:px-6 pt-3 sm:pt-4 transition-all duration-300">
        <div
          className={`relative mx-auto max-w-6xl rounded-2xl border transition-all duration-300 ${
            scrolled
              ? 'yb-glass-nav border-white/15 bg-[#0c0a14]/92 md:backdrop-blur-2xl shadow-[0_14px_40px_rgba(0,0,0,0.6)]'
              : 'yb-glass-nav border-white/10 bg-[#0c0a14]/78 md:backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.4)]'
          }`}
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/40 to-transparent" />

          <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 sm:py-3">
            <div className="flex items-center gap-3 sm:gap-4">
              <Link href="/" className="flex items-center gap-2.5 group">
                <svg
                  className="h-8 w-8 shrink-0 group-hover:scale-105 transition"
                  viewBox="0 0 40 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="yb-dash-grad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                      <stop offset="0" stopColor="#8B5CF6" />
                      <stop offset="1" stopColor="#D946EF" />
                    </linearGradient>
                  </defs>
                  <rect x="3" y="3" width="34" height="27" rx="10" fill="url(#yb-dash-grad)" />
                  <path d="M9 30 L9 36.5 C9 37.3 9.9 37.8 10.6 37.3 L17.5 30 Z" fill="url(#yb-dash-grad)" />
                  <path
                    d="M13.5 10 L20 17.5 L26.5 10 M20 17.5 L20 24.5"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="20" cy="17.5" r="2.4" fill="#FFFFFF" />
                  <circle cx="13.5" cy="10" r="1.5" fill="#FFFFFF" fillOpacity="0.85" />
                  <circle cx="26.5" cy="10" r="1.5" fill="#FFFFFF" fillOpacity="0.85" />
                </svg>
                <span className="text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap">
                  <span className="yb-text-primary text-white">Your</span>
                  <span className="text-violet-400">Bot</span>
                </span>
              </Link>

              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border yb-badge-violet border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-200 whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {t('dashboardLink')}
              </span>
            </div>

            <nav className="yb-nav-pill hidden md:flex items-center gap-1 rounded-xl border border-white/5 bg-white/[0.03] p-1">
              <Link
                href="/"
                className="yb-nav-link rounded-lg px-3.5 py-1.5 text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition whitespace-nowrap"
              >
                Home
              </Link>
              <Link
                href="/#live-demo"
                className="yb-nav-link rounded-lg px-3.5 py-1.5 text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition whitespace-nowrap"
              >
                Live Demo
              </Link>
              <Link
                href="/ai-chatbot-for-mobile-apps"
                className="yb-nav-link rounded-lg px-3.5 py-1.5 text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition whitespace-nowrap"
              >
                Mobile Apps
              </Link>
              <Link
                href="/#pricing"
                className="yb-nav-link rounded-lg px-3.5 py-1.5 text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition whitespace-nowrap"
              >
                Pricing
              </Link>
              <Link
                href="/settings"
                className="yb-nav-link inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-white/75 hover:text-white hover:bg-white/[0.06] transition whitespace-nowrap"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Settings</span>
              </Link>
            </nav>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {canCreateBot ? (
                <Link
                  href="/projects/new"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white whitespace-nowrap ring-1 ring-white/20 shadow-[0_8px_24px_-6px_rgba(139,92,246,0.5)] hover:opacity-90 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{cleanAddProjectLabel}</span>
                </Link>
              ) : (
                <Link
                  href="/#pricing"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shadow-[0_8px_24px_-6px_rgba(244,63,94,0.4)] hover:opacity-90 transition"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>{t('dashPayOrTrialBtn')}</span>
                </Link>
              )}

              <div className="flex items-center">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: 'h-8 w-8 ring-1 ring-white/20',
                    },
                  }}
                />
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                className="yb-subtle-card yb-text-primary md:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/10 transition"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="yb-surface-card yb-divider md:hidden border-t border-white/10 px-4 py-3 flex flex-col gap-1.5 bg-[#0c0a14]/95 rounded-b-2xl">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/5 hover:text-white transition"
              >
                Home
              </Link>
              <Link
                href="/#live-demo"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/5 hover:text-white transition"
              >
                Live Demo
              </Link>
              <Link
                href="/ai-chatbot-for-mobile-apps"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/5 hover:text-white transition"
              >
                Mobile Apps
              </Link>
              <Link
                href="/#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/5 hover:text-white transition"
              >
                Pricing
              </Link>
              <Link
                href="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/5 hover:text-white transition"
              >
                <Settings className="h-3.5 w-3.5 text-violet-400" />
                <span>Settings</span>
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 md:px-10 pt-24 sm:pt-28 pb-12">
        {/* Title & Search Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="yb-dash-heading text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-white to-white/65 bg-clip-text text-transparent">
              {t('dashMyProjects')}
            </h1>
            <p className="yb-text-muted text-xs sm:text-sm text-white/60 mt-1.5">
              {t('dashSubtitle')}
            </p>
          </div>

          {projects.length > 0 && (
            <div className="relative w-full md:w-72">
              <Search className="yb-text-subtle pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bots..."
                className="yb-input w-full rounded-xl border border-white/10 bg-[#0e0c18] pl-10 pr-4 py-2.5 text-base sm:text-xs text-white placeholder-white/45 focus:border-violet-500 focus:outline-none md:backdrop-blur-md transition"
              />
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 rounded-2xl border border-white/10 bg-[#0e0c18]" />
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-44 rounded-2xl border border-white/10 bg-[#0e0c18]" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* KPI Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="yb-surface-card relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/90 md:bg-[#0e0c18]/80 p-5 md:backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                <div className="yb-text-muted flex items-center justify-between text-xs font-medium text-white/55">
                  <span>Active AI Bots</span>
                  <Bot className="h-4 w-4 text-violet-400" />
                </div>
                <p className="yb-text-primary mt-2 text-2xl font-bold text-white font-mono tabular-nums">
                  {projects.length}
                </p>
              </div>

              <div className="yb-surface-card relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/90 md:bg-[#0e0c18]/80 p-5 md:backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                <div className="yb-text-muted flex items-center justify-between text-xs font-medium text-white/55">
                  <span>Plan Status</span>
                  <CheckCircle2 className={`h-4 w-4 ${isPaid ? 'text-emerald-400' : 'text-violet-400'}`} />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                      isPaid
                        ? 'yb-badge-emerald bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'yb-badge-violet bg-violet-500/15 text-violet-300 border border-violet-500/30'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isPaid ? 'bg-emerald-400 animate-pulse' : 'bg-violet-400'
                      }`}
                    />
                    {isPaid ? 'Active Subscription' : 'Free Plan (1 Bot • 50/mo)'}
                  </span>
                </div>
              </div>

              <div className="yb-surface-card relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/90 md:bg-[#0e0c18]/80 p-5 md:backdrop-blur-xl flex flex-col justify-between">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                <div className="yb-text-muted flex items-center justify-between text-xs font-medium text-white/55">
                  <span>Quick Action</span>
                  <Zap className="h-4 w-4 text-fuchsia-400" />
                </div>
                <Link
                  href={canCreateBot ? '/projects/new' : '/#pricing'}
                  className="yb-accent-link group mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-white transition whitespace-nowrap"
                >
                  <span>{canCreateBot ? 'Deploy a new AI bot' : 'Upgrade for more bots'}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>

            {/* Free Plan Monthly AI Replies Progress Meter */}
            {!isPaid && (
              <div className="yb-surface-card mb-6 rounded-2xl border border-white/10 bg-[#0e0c18]/90 p-5 md:backdrop-blur-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="yb-text-primary flex items-center gap-2 text-xs font-medium text-white/85">
                    {isAtLimit || isNearLimit ? (
                      <AlertTriangle
                        className={`h-4 w-4 ${isAtLimit ? 'text-rose-400' : 'text-amber-400'}`}
                      />
                    ) : (
                      <Sparkles className="h-4 w-4 text-violet-400" />
                    )}
                    <span>Monthly Free AI Replies</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="yb-text-primary font-mono font-semibold tabular-nums text-white">
                      {monthlyReplies} / {limit}
                    </span>
                    <span className="yb-text-muted text-white/55 tabular-nums">({usagePercent}%)</span>
                  </div>
                </div>

                <div className="yb-track h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isAtLimit
                        ? 'bg-gradient-to-r from-rose-500 to-orange-500'
                        : isNearLimit
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                          : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>

                <div className="yb-text-muted mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-medium text-white/60">
                  <span>
                    {isAtLimit
                      ? 'You reached your 50 free replies for this month. Upgrade to keep your bot replying 24/7.'
                      : isNearLimit
                        ? 'You are close to your 50-reply monthly limit. Start a 7-day free trial anytime.'
                        : 'Resets automatically on the 1st of every month.'}
                  </span>
                  {(isNearLimit || isAtLimit) && (
                    <Link
                      href="/#pricing"
                      className="inline-flex items-center gap-1 font-semibold text-violet-300 hover:text-white transition whitespace-nowrap"
                    >
                      <span>Start 7-day free trial</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Automatic Upgrade Banner */}
            {!isPaid && (isAtLimit || projects.length >= 1) && (
              <div
                className={`mb-8 rounded-2xl border p-6 md:backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  isAtLimit
                    ? 'border-rose-500/40 bg-gradient-to-r from-rose-500/15 via-orange-500/10 to-transparent shadow-[0_14px_40px_-15px_rgba(244,63,94,0.25)]'
                    : 'border-violet-500/30 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/5 to-transparent shadow-[0_14px_40px_-15px_rgba(139,92,246,0.2)]'
                }`}
              >
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                      isAtLimit
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        : 'bg-violet-500/20 text-violet-300 border-violet-500/30'
                    }`}
                  >
                    <Lock className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="yb-text-primary font-semibold text-white text-base">
                      {isAtLimit
                        ? `Monthly Free Limit Reached (${monthlyReplies}/${limit} AI replies)`
                        : 'Free Plan Limit Reached (1/1 Bot • 50 AI replies/mo)'}
                    </h3>
                    <p className="yb-text-muted text-xs text-white/65 mt-1">
                      Start a 7-day free trial on Starter ($29/mo), Pro ($69/mo), or Scale ($139/mo) to unlock more bots and higher monthly reply limits.
                    </p>
                  </div>
                </div>
                <Link
                  href="/#pricing"
                  className="whitespace-nowrap rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition shadow-[0_10px_28px_-6px_rgba(139,92,246,0.45)]"
                >
                  {t('dashActivateBtn')}
                </Link>
              </div>
            )}

            {projects.length === 0 ? (
              <div className="yb-dashed-card flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#0e0c18]/80 p-12 text-center md:backdrop-blur-xl">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600/20 to-fuchsia-600/20 border border-violet-500/30 text-violet-300 mb-4">
                  <Folder className="h-8 w-8" />
                </div>
                <h3 className="yb-text-primary text-base font-semibold mb-1">{t('dashNoProjects')}</h3>
                <p className="yb-text-muted text-xs text-white/55 max-w-sm mb-6">
                  {t('dashNoProjectsDesc')}
                </p>

                <Link
                  href="/projects/new"
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-xs font-semibold text-white shadow-[0_10px_28px_-6px_rgba(139,92,246,0.45)] hover:opacity-90 transition whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{cleanAddProjectLabel}</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="yb-surface-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/90 md:bg-[#0e0c18]/80 p-5 md:backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-[#141122]/90 hover:shadow-[0_18px_45px_-12px_rgba(139,92,246,0.32)]"
                  >
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-60 group-hover:opacity-100 transition" />
                    <div className="hidden md:block pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br from-violet-500/20 to-transparent opacity-0 blur-2xl transition duration-300 group-hover:opacity-100" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div className="yb-icon-box flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600/20 to-fuchsia-600/20 text-violet-300 border border-violet-500/30 group-hover:scale-105 transition">
                          <Bot className="h-5 w-5" />
                        </div>
                        <span className="yb-badge-emerald inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 whitespace-nowrap">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Live • 24/7
                        </span>
                      </div>

                      <h3 className="yb-text-primary font-semibold text-base text-white group-hover:text-violet-200 transition truncate">
                        {project.title}
                      </h3>
                      <p className="yb-text-subtle mt-1 text-[11px] font-medium text-white/50">
                        Created {new Date(project.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="yb-divider yb-text-muted relative z-10 mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-white/60">
                      <span>Web & Mobile Bot</span>
                      <span className="yb-accent-link inline-flex items-center gap-1 text-violet-300 font-medium group-hover:translate-x-0.5 transition whitespace-nowrap">
                        <span>{t('dashManage')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}

                {canCreateBot && (
                  <Link
                    href="/projects/new"
                    className="yb-dashed-card group flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.015] p-6 text-center transition hover:border-violet-400/40 hover:bg-violet-500/[0.05] min-h-[175px]"
                  >
                    <div className="yb-subtle-card yb-text-muted flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/60 group-hover:text-violet-300 group-hover:border-violet-500/30 transition mb-3">
                      <Plus className="h-5 w-5" />
                    </div>
                    <span className="yb-text-primary text-sm font-semibold text-white/85 group-hover:text-white transition">
                      {cleanAddProjectLabel}
                    </span>
                    <span className="yb-text-subtle mt-1 text-[11px] font-medium text-white/50">
                      Launch in 2 minutes
                    </span>
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Trial / Payment Success Modal */}
      <Suspense fallback={null}>
        <TrialSuccessModal />
      </Suspense>
    </div>
  );
}