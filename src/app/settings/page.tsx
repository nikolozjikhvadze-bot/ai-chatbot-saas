'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser, useClerk, UserButton } from '@clerk/nextjs';
import {
  ArrowLeft,
  Bell,
  Bot,
  Check,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Laptop,
  LogOut,
  Palette,
  Send,
  Settings as SettingsIcon,
  Shield,
  Sparkles,
  Sun,
  Moon,
  Trash2,
  User as UserIcon,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { useTheme, type ThemeMode } from '@/context/ThemeContext';

type SettingsSection = 'appearance' | 'account' | 'billing' | 'notifications';

interface ProjectSummary {
  id: string;
  title: string;
  bot_id?: string;
  created_at: string;
}

const WHOP_PORTAL_URL = 'https://whop.com/yourbot/';
const TELEGRAM_BOT_URL = 'https://t.me/website_Yourbot_bot';

function ThemeMiniPreview({ mode }: { mode: ThemeMode }) {
  if (mode === 'system') {
    return (
      <div className="relative h-24 w-full overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
        {/* Left half: Dark */}
        <div className="absolute inset-y-0 left-0 w-1/2 bg-[#09080f] p-2.5 flex flex-col gap-1.5">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            <span className="h-1.5 w-8 rounded-full bg-white/25" />
          </div>
          <div className="h-2.5 w-full rounded bg-white/10" />
          <div className="h-2.5 w-3/4 rounded bg-violet-500/40" />
          <div className="mt-auto flex gap-1">
            <span className="h-4 flex-1 rounded bg-white/[0.06]" />
          </div>
        </div>
        {/* Right half: Light */}
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[#f5f6fb] p-2.5 flex flex-col gap-1.5 border-l border-violet-400/30">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-600" />
            <span className="h-1.5 w-8 rounded-full bg-slate-900/20" />
          </div>
          <div className="h-2.5 w-full rounded bg-slate-900/10" />
          <div className="h-2.5 w-3/4 rounded bg-violet-500/30" />
          <div className="mt-auto flex gap-1">
            <span className="h-4 flex-1 rounded bg-white border border-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  const isLight = mode === 'light';
  return (
    <div
      className={`relative h-24 w-full overflow-hidden rounded-xl border p-2.5 flex gap-2 ${
        isLight
          ? 'bg-[#f6f7fb] border-slate-200/90'
          : 'bg-[#09080f] border-white/10'
      }`}
    >
      {/* Mini sidebar */}
      <div
        className={`w-10 rounded-lg p-1.5 flex flex-col gap-1.5 ${
          isLight ? 'bg-white border border-slate-200/80' : 'bg-white/[0.04] border border-white/5'
        }`}
      >
        <span className="h-2 w-2 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500" />
        <span className={`h-1.5 w-full rounded-full ${isLight ? 'bg-slate-200' : 'bg-white/15'}`} />
        <span className={`h-1.5 w-4/5 rounded-full ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />
        <span className={`h-1.5 w-3/5 rounded-full ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />
      </div>
      {/* Mini content area */}
      <div className="flex-1 flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className={`h-2 w-16 rounded-full ${isLight ? 'bg-slate-800/75' : 'bg-white/70'}`} />
          <span className="h-2 w-5 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
        </div>
        <div
          className={`flex-1 rounded-lg p-2 flex flex-col justify-between ${
            isLight ? 'bg-white border border-slate-200/80' : 'bg-white/[0.04] border border-white/5'
          }`}
        >
          <span className={`h-1.5 w-4/5 rounded-full ${isLight ? 'bg-slate-300' : 'bg-white/20'}`} />
          <div className="flex items-center justify-end gap-1">
            <span className={`h-3 w-12 rounded-md ${isLight ? 'bg-violet-600/90' : 'bg-violet-500/80'}`} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { user, isLoaded } = useUser();
  const { openUserProfile, signOut } = useClerk();
  const { theme, resolvedTheme, setTheme, mounted } = useTheme();

  const [activeTab, setActiveTab] = useState<SettingsSection>('appearance');
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [isPaid, setIsPaid] = useState(false);
  const [monthlyReplies, setMonthlyReplies] = useState(0);
  const [monthlyReplyLimit, setMonthlyReplyLimit] = useState<number | null>(50);
  const [loadingData, setLoadingData] = useState(true);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteText, setDeleteText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/projects');
        const data = await res.json();
        if (data.success) {
          setProjects(Array.isArray(data.projects) ? data.projects : []);
          setIsPaid(Boolean(data.isPaid));
          setMonthlyReplies(typeof data.monthlyReplies === 'number' ? data.monthlyReplies : 0);
          setMonthlyReplyLimit(
            typeof data.monthlyReplyLimit === 'number' ? data.monthlyReplyLimit : null
          );
        }
      } catch {
        // Silently keep defaults if unauthenticated or offline
      } finally {
        setLoadingData(false);
      }
    }
    load();
  }, []);

  function notify(msg: string) {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 2200);
  }

  function handleSelectTheme(next: ThemeMode) {
    setTheme(next);
    const label = next === 'dark' ? 'Dark' : next === 'light' ? 'Light' : 'System';
    notify(`Theme updated to ${label}`);
  }

  async function handleDeleteAccount() {
    if (!user || deleteText.trim().toUpperCase() !== 'DELETE') return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await user.delete();
      await signOut({ redirectUrl: '/' });
    } catch {
      setDeleteError('Could not delete account right now. Please try via Security settings.');
      setDeleting(false);
    }
  }

  const limit = monthlyReplyLimit || 50;
  const usagePct = isPaid ? Math.min(100, Math.round((monthlyReplies / Math.max(limit, 1)) * 100)) : Math.min(100, Math.round((monthlyReplies / 50) * 100));

  const primaryEmail = user?.primaryEmailAddress?.emailAddress || 'Signed in account';
  const emailVerified = user?.primaryEmailAddress?.verification?.status === 'verified';

  const navItems: { id: SettingsSection; label: string; desc: string; icon: typeof Palette }[] = [
    { id: 'appearance', label: 'Appearance', desc: 'Theme & interface', icon: Palette },
    { id: 'account', label: 'Account', desc: 'Profile & security', icon: UserIcon },
    { id: 'billing', label: 'Billing & Plan', desc: 'Usage & subscription', icon: CreditCard },
    { id: 'notifications', label: 'Telegram Alerts', desc: 'Lead notifications', icon: Bell },
  ];

  const themeOptions: { id: ThemeMode; title: string; subtitle: string; icon: typeof Moon }[] = [
    { id: 'dark', title: 'Dark', subtitle: 'Signature obsidian glass look', icon: Moon },
    { id: 'light', title: 'Light', subtitle: 'Clean, bright daylight surface', icon: Sun },
    { id: 'system', title: 'System', subtitle: 'Syncs with your device setting', icon: Laptop },
  ];

  return (
    <div className="yb-app-shell relative min-h-svh bg-[#07060a] text-white flex flex-col overflow-x-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-44 left-1/2 -translate-x-1/2 h-[420px] w-[860px] rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute bottom-0 right-0 h-[320px] w-[460px] rounded-full bg-fuchsia-600/10 blur-[140px]" />
      </div>

      {/* Floating Saved Toast */}
      {savedToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-[#0d1412]/95 px-4 py-2 text-xs font-medium text-emerald-300 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Floating Glassmorphic Header */}
      <header className="fixed top-0 left-0 right-0 z-30 px-4 sm:px-6 pt-3 sm:pt-4">
        <div className="yb-glass-nav relative mx-auto max-w-6xl rounded-2xl border border-white/10 bg-[#0c0a14]/82 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.45)]">
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/45 to-transparent" />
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
                    <linearGradient id="yb-settings-grad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                      <stop offset="0" stopColor="#8B5CF6" />
                      <stop offset="1" stopColor="#D946EF" />
                    </linearGradient>
                  </defs>
                  <rect x="3" y="3" width="34" height="27" rx="10" fill="url(#yb-settings-grad)" />
                  <path d="M9 30 L9 36.5 C9 37.3 9.9 37.8 10.6 37.3 L17.5 30 Z" fill="url(#yb-settings-grad)" />
                  <path
                    d="M13.5 10 L20 17.5 L26.5 10 M20 17.5 L20 24.5"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="20" cy="17.5" r="2.4" fill="#FFFFFF" />
                </svg>
                <span className="text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap">
                  <span className="yb-text-primary text-white">Your</span>
                  <span className="text-violet-500">Bot</span>
                </span>
              </Link>

              <Link
                href="/dashboard"
                className="yb-nav-link inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border yb-pill-badge border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300">
                <SettingsIcon className="h-3 w-3" />
                Settings
              </span>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'h-8 w-8 ring-1 ring-white/20',
                  },
                }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 md:px-10 pt-24 sm:pt-28 pb-16">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border yb-pill-badge border-violet-500/25 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-400 mb-3">
            <Sparkles className="h-3 w-3" />
            <span>Workspace Preferences</span>
          </div>
          <h1 className="yb-text-primary text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Settings
          </h1>
          <p className="yb-text-muted mt-1.5 text-sm text-white/55">
            Personalize your appearance, manage your account security, plan usage, and Telegram alerts.
          </p>
        </div>

        {/* Mobile Tabs */}
        <div className="lg:hidden flex gap-2 overflow-x-auto pb-4 -mx-1 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? 'border-violet-500/50 bg-violet-500/15 text-violet-300 shadow-[0_0_24px_-8px_rgba(139,92,246,0.6)]'
                    : 'yb-surface-card border-white/10 bg-white/[0.03] text-white/65 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* 2-Column Desktop Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
          {/* Sticky Sidebar Rail */}
          <aside className="yb-surface-card hidden lg:flex flex-col gap-1 rounded-2xl border border-white/10 bg-[#0d0b16]/80 p-2.5 backdrop-blur-xl sticky top-24">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`group flex items-start gap-3 rounded-xl px-3.5 py-3 text-left transition ${
                    active
                      ? 'yb-nav-link-active bg-gradient-to-r from-violet-500/18 to-fuchsia-500/10 text-white ring-1 ring-violet-500/35'
                      : 'yb-nav-link text-white/65 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                      active
                        ? 'yb-sidebar-icon-active border-violet-400/40 bg-violet-500/20 text-violet-300'
                        : 'yb-sidebar-icon-inactive border-white/10 bg-white/[0.03] text-white/50 group-hover:text-white/80'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold leading-tight">{item.label}</div>
                    <div className="yb-text-subtle mt-0.5 text-[11px] text-white/45 truncate">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Content Panel */}
          <section className="space-y-6 min-w-0">
            {/* APPEARANCE */}
            {activeTab === 'appearance' && (
              <div className="yb-surface-card relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d0b16]/82 p-6 sm:p-8 backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 yb-divider">
                  <div>
                    <h2 className="yb-text-primary text-lg font-semibold text-white">Appearance</h2>
                    <p className="yb-text-muted mt-1 text-xs text-white/55">
                      Choose how YourBot looks in your workspace. Changes save instantly on this browser.
                    </p>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border yb-pill-badge border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-400">
                    {mounted && resolvedTheme === 'light' ? (
                      <Sun className="h-3 w-3" />
                    ) : (
                      <Moon className="h-3 w-3" />
                    )}
                    Active: {mounted ? (resolvedTheme === 'light' ? 'Light' : 'Dark') : 'Dark'}
                  </span>
                </div>

                {/* Live Interactive Preview Cards */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {themeOptions.map((opt) => {
                    const Icon = opt.icon;
                    const selected = mounted ? theme === opt.id : opt.id === 'dark';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectTheme(opt.id)}
                        className={`group relative flex flex-col gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                          selected
                            ? 'border-violet-500 bg-violet-500/[0.08] shadow-[0_0_32px_-10px_rgba(139,92,246,0.65)] ring-1 ring-violet-400/50'
                            : 'yb-subtle-card border-white/10 bg-white/[0.02] hover:border-violet-400/40 hover:-translate-y-0.5'
                        }`}
                      >
                        <ThemeMiniPreview mode={opt.id} />

                        <div className="flex items-start justify-between gap-2 px-0.5">
                          <div>
                            <div className="yb-text-primary flex items-center gap-1.5 text-sm font-semibold text-white">
                              <Icon className={`h-3.5 w-3.5 ${selected ? 'text-violet-400' : 'opacity-65'}`} />
                              <span>{opt.title}</span>
                            </div>
                            <p className="yb-text-subtle mt-0.5 text-[11px] text-white/45 leading-snug">
                              {opt.subtitle}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                              selected
                                ? 'border-violet-400 bg-violet-500 text-white'
                                : 'border-white/20 bg-transparent'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Quick note */}
                <div className="yb-subtle-card mt-6 rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3.5 flex items-start gap-3">
                  <Shield className="h-4 w-4 text-violet-400 mt-0.5 shrink-0" />
                  <p className="yb-text-muted text-xs text-white/60 leading-relaxed">
                    YourBot defaults to <strong className="yb-text-primary text-white/90">Dark</strong> so the public landing page stays visually consistent for first-time visitors. Switching to <strong className="yb-text-primary text-white/90">Light</strong> or <strong className="yb-text-primary text-white/90">System</strong> applies immediately across your workspace.
                  </p>
                </div>
              </div>
            )}

            {/* ACCOUNT */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                <div className="yb-surface-card relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d0b16]/82 p-6 sm:p-8 backdrop-blur-xl">
                  <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />
                  <h2 className="yb-text-primary text-lg font-semibold text-white">Account & Security</h2>
                  <p className="yb-text-muted mt-1 text-xs text-white/55">
                    Manage your login email, password, connected sessions, and security settings.
                  </p>

                  <div className="yb-subtle-card mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      {isLoaded && user?.imageUrl ? (
                        <img
                          src={user.imageUrl}
                          alt="Profile avatar"
                          className="h-12 w-12 rounded-2xl object-cover ring-1 ring-white/15 shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 border border-white/15 flex items-center justify-center shrink-0">
                          <UserIcon className="h-5 w-5 text-violet-300" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="yb-text-primary text-sm font-semibold text-white truncate">
                            {user?.fullName || 'YourBot User'}
                          </span>
                          {emailVerified && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              Verified
                            </span>
                          )}
                        </div>
                        <p className="yb-text-muted mt-0.5 text-xs text-white/55 truncate">
                          {primaryEmail}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openUserProfile()}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,0.65)] hover:opacity-90 transition"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      <span>Manage Security</span>
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => signOut({ redirectUrl: '/' })}
                      className="yb-subtle-card inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-white/80 hover:border-white/20 hover:text-white transition"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="rounded-3xl border border-rose-500/25 bg-rose-500/[0.04] p-6 sm:p-7">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-rose-400 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Danger Zone
                      </h3>
                      <p className="yb-text-muted mt-1 text-xs text-white/55">
                        Permanently delete your YourBot account. This action cannot be undone.
                      </p>
                    </div>
                    {!showDeleteConfirm && (
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete account</span>
                      </button>
                    )}
                  </div>

                  {showDeleteConfirm && (
                    <div className="mt-5 pt-5 border-t border-rose-500/20 space-y-3">
                      <p className="yb-text-muted text-xs text-white/70">
                        Type <code className="rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-rose-400">DELETE</code> to permanently remove your account.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={deleteText}
                          onChange={(e) => setDeleteText(e.target.value)}
                          placeholder="Type DELETE"
                          className="yb-subtle-card flex-1 rounded-xl border border-rose-500/30 bg-black/30 px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-rose-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={deleteText.trim().toUpperCase() !== 'DELETE' || deleting}
                          onClick={handleDeleteAccount}
                          className="rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 px-4 py-2 text-xs font-semibold text-white transition"
                        >
                          {deleting ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowDeleteConfirm(false);
                            setDeleteText('');
                            setDeleteError(null);
                          }}
                          className="yb-subtle-card rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/70 hover:text-white transition"
                        >
                          Cancel
                        </button>
                      </div>
                      {deleteError && <p className="text-xs text-rose-400">{deleteError}</p>}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BILLING & PLAN */}
            {activeTab === 'billing' && (
              <div className="yb-surface-card relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d0b16]/82 p-6 sm:p-8 backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 yb-divider">
                  <div>
                    <h2 className="yb-text-primary text-lg font-semibold text-white">Billing & Plan</h2>
                    <p className="yb-text-muted mt-1 text-xs text-white/55">
                      Monitor your monthly AI reply usage and manage or cancel your subscription anytime.
                    </p>
                  </div>
                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                      isPaid
                        ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-400'
                        : 'border-violet-500/30 bg-violet-500/12 text-violet-400'
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    {loadingData ? 'Loading...' : isPaid ? 'Paid Plan Active' : 'Free Plan ($0/mo)'}
                  </span>
                </div>

                {/* Usage Metrics */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="yb-subtle-card rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className="yb-text-muted text-white/55 font-medium">Monthly AI Replies</span>
                      <span className="yb-text-primary font-mono font-semibold text-white">
                        {loadingData ? '—' : isPaid ? `${monthlyReplies} used` : `${monthlyReplies} / 50`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          usagePct >= 90 && !isPaid
                            ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                            : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'
                        }`}
                        style={{ width: `${loadingData ? 0 : isPaid ? 18 : usagePct}%` }}
                      />
                    </div>
                    <p className="yb-text-subtle mt-2 text-[11px] text-white/45">
                      {isPaid
                        ? 'Higher volume limits active on your subscription.'
                        : `${Math.max(0, 50 - monthlyReplies)} free replies remaining this month.`}
                    </p>
                  </div>

                  <div className="yb-subtle-card rounded-2xl border border-white/10 bg-white/[0.025] p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="yb-text-muted text-xs font-medium text-white/55">Active Chatbots</span>
                      <Bot className="h-4 w-4 text-violet-400" />
                    </div>
                    <div className="yb-text-primary mt-2 text-2xl font-bold tracking-tight font-mono text-white">
                      {loadingData ? '—' : projects.length}
                      <span className="yb-text-subtle ml-1.5 text-xs font-sans font-normal text-white/45">
                        {isPaid ? 'bots created' : '/ 1 free bot'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/#pricing"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,0.65)] hover:opacity-90 transition"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{isPaid ? 'View or Change Plan' : 'Upgrade (7-Day Free Trial)'}</span>
                  </Link>

                  <a
                    href={WHOP_PORTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="yb-subtle-card inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-white/80 hover:border-violet-400/40 hover:text-white transition"
                  >
                    <span>Manage or Cancel on Whop</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* TELEGRAM ALERTS */}
            {activeTab === 'notifications' && (
              <div className="yb-surface-card relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d0b16]/82 p-6 sm:p-8 backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 yb-divider">
                  <div>
                    <h2 className="yb-text-primary text-lg font-semibold text-white">Telegram Lead Alerts</h2>
                    <p className="yb-text-muted mt-1 text-xs text-white/55">
                      Get instant pings on Telegram whenever a visitor asks a question or leaves their contact details.
                    </p>
                  </div>
                  <a
                    href={TELEGRAM_BOT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-white transition"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Open @website_Yourbot_bot</span>
                  </a>
                </div>

                <div className="mt-6 space-y-3">
                  {loadingData ? (
                    <div className="yb-subtle-card h-16 rounded-2xl border border-white/10 bg-white/[0.02] animate-pulse" />
                  ) : projects.length === 0 ? (
                    <div className="yb-subtle-card rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center">
                      <Bot className="h-7 w-7 text-violet-400 mx-auto mb-2" />
                      <p className="yb-text-primary text-sm font-medium text-white">No bots yet</p>
                      <p className="yb-text-muted mt-1 text-xs text-white/55">
                        Create your first chatbot to connect 1-click Telegram alerts.
                      </p>
                      <Link
                        href="/projects/new"
                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-semibold text-white"
                      >
                        Create Bot
                      </Link>
                    </div>
                  ) : (
                    projects.map((p) => (
                      <div
                        key={p.id}
                        className="yb-subtle-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400">
                            <Bot className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="yb-text-primary text-sm font-semibold text-white truncate">
                              {p.title}
                            </div>
                            <div className="yb-text-subtle text-[11px] text-white/45">
                              Configure Chat ID & test alert inside project settings
                            </div>
                          </div>
                        </div>
                        <Link
                          href={`/projects/${p.id}`}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2 text-xs font-medium text-violet-400 hover:bg-violet-500/20 transition"
                        >
                          <span>Configure</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
