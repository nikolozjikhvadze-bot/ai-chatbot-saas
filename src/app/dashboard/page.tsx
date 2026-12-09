'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/context/LanguageContext';
import {
  Sparkles,
  Plus,
  Folder,
  Loader2,
  CreditCard,
  Lock,
  Bot,
  Search,
  CheckCircle2,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import TrialSuccessModal from '@/components/TrialSuccessModal';

interface Project {
  id: string;
  title: string;
  created_at: string;
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isPaid, setIsPaid] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const res = await fetch('/api/projects');
        const data = await res.json();

        if (data.success) {
          if (data.projects) setProjects(data.projects);
          setIsPaid(Boolean(data.isPaid));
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

  return (
    <div className="relative min-h-screen bg-[#07060a] text-white flex flex-col overflow-x-hidden">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[820px] rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[420px] rounded-full bg-fuchsia-600/10 blur-[130px]" />
      </div>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 px-4 sm:px-8 py-4 bg-[#08070c]/80 backdrop-blur-xl">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 font-bold text-white shadow-md shadow-violet-500/25 ring-1 ring-white/20">
              Y
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-white via-white/90 to-white/60 bg-clip-text text-transparent">
              YourBot
            </span>
          </Link>
          <span className="hidden sm:inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
            {t('dashboardLink')}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden sm:inline-flex rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-white/70 hover:text-white hover:bg-white/[0.07] transition"
          >
            Home
          </Link>

          {isPaid ? (
            <Link
              href="/projects/new"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/20 shadow-lg shadow-violet-500/25 hover:opacity-90 transition"
            >
              <Plus className="h-4 w-4" />
              <span>{t('dashAddProject')}</span>
            </Link>
          ) : (
            <Link
              href="/#pricing"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 hover:opacity-90 transition"
            >
              <CreditCard className="h-4 w-4" />
              <span>{t('dashPayOrTrialBtn')}</span>
            </Link>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-10">
        {/* Title & Search Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-white to-white/65 bg-clip-text text-transparent">
              {t('dashMyProjects')}
            </h1>
            <p className="text-xs sm:text-sm text-white/55 mt-1.5">
              {t('dashSubtitle')}
            </p>
          </div>

          {projects.length > 0 && (
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bots..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/40 focus:border-violet-500 focus:outline-none backdrop-blur-md transition"
              />
            </div>
          )}
        </div>

        {/* KPI Summary Strip */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/80 p-5 backdrop-blur-xl">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>Active AI Bots</span>
                <Bot className="h-4 w-4 text-violet-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white font-mono">
                {projects.length}
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/80 p-5 backdrop-blur-xl">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>Plan Status</span>
                {isPaid ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Lock className="h-4 w-4 text-amber-400" />
                )}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    isPaid
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPaid ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  {isPaid ? 'Active Subscription' : 'Inactive / Free'}
                </span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/80 p-5 backdrop-blur-xl flex flex-col justify-between">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>Quick Action</span>
                <Zap className="h-4 w-4 text-fuchsia-400" />
              </div>
              <Link
                href={isPaid ? '/projects/new' : '/#pricing'}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-white transition"
              >
                <span>{isPaid ? 'Deploy a new AI bot' : 'Start 7-day free trial'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Subscription Warning Banner */}
        {!loading && !isPaid && (
          <div className="mb-8 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-transparent p-6 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Lock className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-200 text-base">
                  {t('dashSubNotActiveTitle')}
                </h3>
                <p className="text-xs text-amber-200/75 mt-1">
                  {t('dashSubNotActiveDesc')}
                </p>
              </div>
            </div>
            <Link
              href="/#pricing"
              className="whitespace-nowrap rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-black hover:bg-amber-400 transition shadow-lg shadow-amber-500/20"
            >
              {t('dashActivateBtn')}
            </Link>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-white/50">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500 mb-3" />
            <p className="text-xs">{t('dashLoadingProjects')}</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#0e0c18]/60 p-12 text-center backdrop-blur-xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600/20 to-fuchsia-600/20 border border-violet-500/30 text-violet-300 mb-4">
              <Folder className="h-8 w-8" />
            </div>
            <h3 className="text-base font-semibold mb-1">{t('dashNoProjects')}</h3>
            <p className="text-xs text-white/45 max-w-sm mb-6">
              {t('dashNoProjectsDesc')}
            </p>

            {isPaid ? (
              <Link
                href="/projects/new"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-xs font-semibold text-white shadow-lg shadow-violet-500/25 hover:opacity-90 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t('dashAddProject')}</span>
              </Link>
            ) : (
              <Link
                href="/#pricing"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-3 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 hover:opacity-90 transition"
              >
                <CreditCard className="h-4 w-4" />
                <span>{t('dashActivateTrialBtn')}</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/80 p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-[#141122]/90 hover:shadow-[0_16px_40px_-12px_rgba(139,92,246,0.3)]"
              >
                {/* Top inner hairline */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60 group-hover:opacity-100 transition" />
                {/* Corner glow */}
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br from-violet-500/20 to-transparent opacity-0 blur-2xl transition duration-300 group-hover:opacity-100" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600/20 to-fuchsia-600/20 text-violet-300 border border-violet-500/30 group-hover:scale-105 transition">
                      <Bot className="h-5 w-5" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Live • 24/7
                    </span>
                  </div>

                  <h3 className="font-semibold text-base text-white group-hover:text-violet-200 transition truncate">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-white/40">
                    Created {new Date(project.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="relative z-10 mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-white/50">
                  <span>Web & Mobile Bot</span>
                  <span className="inline-flex items-center gap-1 text-violet-300 font-medium group-hover:translate-x-0.5 transition">
                    <span>{t('dashManage')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}

            {/* Quick Create Ghost Card */}
            {isPaid && (
              <Link
                href="/projects/new"
                className="group flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.015] p-6 text-center transition hover:border-violet-400/40 hover:bg-violet-500/[0.05] min-h-[175px]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/60 group-hover:text-violet-300 group-hover:border-violet-500/30 transition mb-3">
                  <Plus className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-white/80 group-hover:text-white transition">
                  {t('dashAddProject')}
                </span>
                <span className="mt-1 text-[11px] text-white/40">
                  Launch in 2 minutes
                </span>
              </Link>
            )}
          </div>
        )}
      </main>

      {/* Trial / Payment Success Modal */}
      <Suspense fallback={null}>
        <TrialSuccessModal />
      </Suspense>
    </div>
  );
}