'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Trash2,
  Sparkles,
  Globe,
  Smartphone,
  BarChart3,
  MessageSquare,
  Send,
  Settings,
  Code2,
  Copy,
  Check,
  RefreshCw,
  Download,
  Bot,
  X,
  RotateCcw,
  Terminal,
  Flame,
  Clock,
  Users,
  TrendingUp,
  FileCode2,
  CheckCircle2,
  Circle,
  ArrowRight,
} from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';
import TelegramLeadSettings from '@/components/TelegramLeadSettings';
import BotSettingsTab from '@/components/BotSettingsTab';
import ConversationTranscriptsTab from '@/components/ConversationTranscriptsTab';
import RetrainKnowledgeCard from '@/components/RetrainKnowledgeCard';
import UnansweredQuestionsCard from '@/components/UnansweredQuestionsCard';

interface GeneratedFile {
  path: string;
  content: string;
}

interface Project {
  id: string;
  title: string;
  ai_review: string;
  generated_code: GeneratedFile[];
  bot_id: string;
  system_prompt?: string;
  widget_color?: string;
  welcome_message?: string;
  widget_icon?: string;
  source_url?: string;
  installed_at?: string | null;
  installed_domain?: string | null;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

interface AnalyticsData {
  totalUsers: number;
  totalConversations?: number;
  totalQuestions: number;
  questionsLast7Days: number;
  avgQuestionsPerUser?: number;
  dailyActivity?: { date: string; label: string; count: number }[];
  topQuestions: { question: string; count: number; lastAskedAt: string }[];
  recentQuestions: { question: string; created_at: string }[];
  mobileApiKey?: string;
}

function formatMessageTime(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();

  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedTerminal, setCopiedTerminal] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [copiedMobileUrl, setCopiedMobileUrl] = useState(false);
  const [copiedMobileExample, setCopiedMobileExample] = useState(false);
  const [copiedMobileApi, setCopiedMobileApi] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'embed' | 'mobile' | 'analytics' | 'transcripts' | 'leads' | 'settings' | 'code'
  >('embed');

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [hasTelegram, setHasTelegram] = useState(false);
  const [checklistDismissed, setChecklistDismissed] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const quickReplies = ['Pricing & Plans?', 'How fast is setup?', 'Book a demo / Contact'];

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const getInitialGreeting = useCallback(
    (proj?: Project | null) =>
      proj?.welcome_message?.trim() ||
      t('projectInitialGreeting') ||
      'Hi! How can I help you today?',
    [t],
  );

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const res = await fetch(`/api/projects/${id}/analytics`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch {
      // ignore silently
    } finally {
      setAnalyticsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/projects/${id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || t('projectLoadError') || 'Failed to load project.');
          return;
        }
        setProject(data.project);
        setMessages([
          {
            role: 'assistant',
            content: getInitialGreeting(data.project),
            timestamp: formatMessageTime(),
          },
        ]);
        loadAnalytics();
      } catch {
        setError(t('projectFetchError') || 'Error fetching project.');
      }
    }

    async function loadTelegramStatus() {
      try {
        const res = await fetch(`/api/projects/${id}/telegram`);
        if (res.ok) {
          const data = await res.json();
          setHasTelegram(Boolean(data.telegramChatId));
        }
      } catch {
        // ignore silently
      }
    }

    load();
    loadTelegramStatus();
  }, [id, t, loadAnalytics, getInitialGreeting]);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatLoading, isChatOpen]);

  const handleCopyCode = (content: string, index: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    showToast('Code copied to clipboard');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyTerminal = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedTerminal(true);
    showToast('Terminal command copied');
    setTimeout(() => setCopiedTerminal(false), 2000);
  };

  const handleCopyEmbed = (embedCode: string) => {
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    showToast('Widget script copied');
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

  const handleExportAnalyticsCsv = () => {
    if (!analytics?.recentQuestions?.length) return;
    const rows = [
      ['Question', 'Timestamp'],
      ...analytics.recentQuestions.map((q) => [
        `"${(q.question || '').replace(/"/g, '""')}"`,
        `"${new Date(q.created_at).toISOString()}"`,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(project?.title || 'yourbot').toLowerCase().replace(/\s+/g, '-')}-questions.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Analytics CSV exported');
  };

  const handleDeleteProject = async () => {
    if (!project) return;
    const confirmDelete = confirm(
      t('projectDeleteConfirm') ||
        'Are you sure you want to delete this project and its associated bot?',
    );
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || t('projectDeleteError') || 'Failed to delete project.');
        setIsDeleting(false);
        return;
      }
      router.push('/dashboard');
    } catch {
      alert(t('serverConnectionError') || 'Server connection error.');
      setIsDeleting(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: getInitialGreeting(project),
        timestamp: formatMessageTime(),
      },
    ]);
  };

  const handleSend = async (e?: React.FormEvent, presetText?: string) => {
    if (e) e.preventDefault();
    const raw = presetText ?? inputMessage;
    if (!raw.trim() || isChatLoading || !project) return;

    const userMsg = raw.trim();
    const updated: Message[] = [
      ...messages,
      { role: 'user', content: userMsg, timestamp: formatMessageTime() },
    ];
    if (!presetText) setInputMessage('');
    setMessages(updated);
    setIsChatLoading(true);

    try {
      const res = await fetch(`/api/relay/${project.bot_id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: updated.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || t('chatFallbackReply') || 'Sorry, failed to get a response.',
          timestamp: formatMessageTime(),
        },
      ]);
      loadAnalytics();
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: t('chatConnectionError') || 'Server connection error.',
          timestamp: formatMessageTime(),
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-svh w-full bg-[#07060a] text-red-400 p-8 flex items-center justify-center">
        <div className="rounded-2xl border border-red-500/25 bg-red-500/10 px-6 py-4 text-sm font-medium">
          {error}
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-svh w-full bg-[#07060a] text-white p-4 md:p-10">
        <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="h-7 w-36 rounded-lg bg-white/[0.06]" />
            <div className="flex gap-3">
              <div className="h-9 w-28 rounded-xl bg-white/[0.06]" />
              <div className="h-9 w-28 rounded-xl bg-white/[0.05]" />
            </div>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-3">
              <div className="h-6 w-28 rounded-full bg-white/[0.06]" />
              <div className="h-10 w-72 rounded-xl bg-white/[0.08]" />
            </div>
            <div className="flex gap-3">
              <div className="h-14 w-24 rounded-2xl bg-white/[0.05]" />
              <div className="h-14 w-24 rounded-2xl bg-white/[0.05]" />
              <div className="h-14 w-28 rounded-2xl bg-white/[0.05]" />
            </div>
          </div>
          <div className="h-36 rounded-3xl border border-white/10 bg-[#0c0b13]" />
          <div className="h-12 rounded-2xl border border-white/10 bg-white/[0.03]" />
          <div className="h-44 rounded-3xl border border-white/10 bg-[#0c0b13]" />
        </div>
      </div>
    );
  }

  const brandColor = project.widget_color || '#7c3aed';
  const widgetIcon = project.widget_icon || '💬';
  const isCustomIcon = widgetIcon.startsWith('data:image/') || widgetIcon.startsWith('http');
  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yourbot.site';
  const embedScript = `<script src="${appUrl}/widget.js" data-bot-id="${project.bot_id}" async></script>`;
  const mobileEmbedUrl = `${appUrl}/embed/${project.bot_id}`;
  const mobileWebViewExample = `import React, { useState } from 'react';
import { Modal, TouchableOpacity, Text, View, SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';

export function YourBotFloatingChat() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={{ position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '${brandColor}', alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 22 }}>💬</Text>
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#08070c' }}>
          <View style={{ padding: 12, alignItems: 'flex-end' }}>
            <TouchableOpacity onPress={() => setOpen(false)}>
              <Text style={{ color: '#fff', fontSize: 16 }}>✕ Close</Text>
            </TouchableOpacity>
          </View>
          <WebView source={{ uri: "${mobileEmbedUrl}" }} style={{ flex: 1 }} />
        </SafeAreaView>
      </Modal>
    </>
  );
}`;
  const mobileApiSnippet = `const res = await fetch("${appUrl}/api/relay/${project.bot_id}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "${analytics?.mobileApiKey || 'YOUR_MOBILE_API_KEY'}"
  },
  body: JSON.stringify({
    message: "Hello!",
    visitorId: "user_123",
    history: []
  })
});
const { reply } = await res.json();`;
  const terminalCommand = 'rm -rf .next && npm run dev';

  const maxDailyCount = Math.max(
    1,
    ...(analytics?.dailyActivity?.map((d) => d.count) || [1]),
  );

  const launchSteps = [
    {
      id: 'trained',
      label: 'Knowledge Trained',
      done: Boolean(project.system_prompt?.trim() || project.source_url),
      ctaLabel: 'Edit / Retrain',
      onAction: () => setActiveTab('settings'),
    },
    {
      id: 'installed',
      label: project.installed_domain
        ? `Live on ${project.installed_domain}`
        : 'Install Widget on Website',
      done: Boolean(project.installed_at || project.installed_domain),
      ctaLabel: 'Get Script',
      onAction: () => setActiveTab('embed'),
    },
    {
      id: 'telegram',
      label: 'Connect Telegram Lead Alerts',
      done: hasTelegram,
      ctaLabel: 'Connect Telegram',
      onAction: () => setActiveTab('leads'),
    },
  ];
  const completedStepsCount = launchSteps.filter((s) => s.done).length;
  const showLaunchChecklist = !checklistDismissed && completedStepsCount < launchSteps.length;

  const tabs = [
    { id: 'embed' as const, label: t('tabEmbedWidget') || 'Website Embed', icon: Globe },
    { id: 'mobile' as const, label: 'Mobile App', icon: Smartphone },
    { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'transcripts' as const, label: 'Transcripts', icon: MessageSquare },
    { id: 'leads' as const, label: 'Leads & Telegram', icon: Send },
    { id: 'settings' as const, label: 'Edit Bot', icon: Settings },
    { id: 'code' as const, label: t('tabDevCode') || 'Developer Code', icon: Code2 },
  ];

  const hasUserSpoken = messages.some((m) => m.role === 'user');

  return (
    <div className="min-h-svh w-full bg-[#07060a] text-white p-4 md:p-10 relative overflow-x-hidden">
      <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[340px] bg-violet-600/12 blur-[150px] rounded-full pointer-events-none" />

      {/* Floating Toast */}
      <div
        className={`fixed top-5 left-1/2 -translate-x-1/2 z-[70] pointer-events-none transition-all duration-200 ${
          toastMsg ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        {toastMsg && (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-[#0e0c18]/95 px-4 py-2 text-xs font-semibold text-emerald-300 shadow-[0_12px_32px_rgba(16,185,129,0.25)] backdrop-blur-xl whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto space-y-8 relative z-10 pb-20">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <Link
            href="/dashboard"
            className="text-xs font-medium text-white/65 hover:text-white flex items-center gap-2 transition px-3 py-1.5 rounded-lg hover:bg-white/5 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('backToDashboard') || 'Back to Dashboard'}</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsChatOpen(true)}
              className="px-4 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-500/30 text-xs font-semibold flex items-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Test Bot Live</span>
            </button>

            <button
              onClick={handleDeleteProject}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 text-xs font-semibold flex items-center gap-2 transition disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {isDeleting
                  ? t('projectDeleting') || 'Deleting...'
                  : t('projectDelete') || 'Delete Project'}
              </span>
            </button>
          </div>
        </div>

        {/* Project Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-medium text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {project.installed_domain ? `Bot Active • Live on ${project.installed_domain}` : 'Bot Active'}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white/95 to-white/65 bg-clip-text text-transparent">
              {project.title}
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="px-4 py-2.5 rounded-2xl bg-[#0c0b13] border border-white/10 text-xs">
              <span className="text-white/50 block text-[10px] font-medium uppercase tracking-wider">
                Visitors
              </span>
              <span className="font-bold text-white text-sm tabular-nums">
                {analytics?.totalUsers ?? 0}
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[#0c0b13] border border-white/10 text-xs">
              <span className="text-white/50 block text-[10px] font-medium uppercase tracking-wider">
                Questions
              </span>
              <span className="font-bold text-violet-300 text-sm tabular-nums">
                {analytics?.totalQuestions ?? 0}
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[#0c0b13] border border-white/10 text-xs flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/20"
                style={{ backgroundColor: brandColor }}
              />
              <div>
                <span className="text-white/50 block text-[10px] font-medium uppercase tracking-wider">
                  Theme
                </span>
                <span className="font-mono text-white/85 text-[11px]">{brandColor}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Auto-Completing 3-Step Launch Checklist */}
        {showLaunchChecklist && (
          <div className="p-5 md:p-6 rounded-3xl border border-emerald-500/25 bg-gradient-to-r from-emerald-950/20 via-[#0c0b13] to-violet-950/20 shadow-[0_18px_50px_-20px_rgba(16,185,129,0.25)] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-300 tabular-nums">
                  {completedStepsCount}/3 Ready
                </span>
                <h2 className="text-sm font-bold text-white">Launch Checklist</h2>
              </div>
              <button
                type="button"
                onClick={() => setChecklistDismissed(true)}
                className="text-xs font-medium text-white/50 hover:text-white/85 transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {launchSteps.map((step) => (
                <div
                  key={step.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition ${
                    step.done
                      ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {step.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-white/35 shrink-0" />
                    )}
                    <span
                      className={`text-xs font-medium truncate ${
                        step.done ? 'text-emerald-200' : 'text-white/85'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {!step.done && (
                    <button
                      type="button"
                      onClick={step.onAction}
                      className="group text-[11px] font-semibold text-violet-300 hover:text-white flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer"
                    >
                      <span>{step.ctaLabel}</span>
                      <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Review Box */}
        <div className="p-6 md:p-7 rounded-3xl border border-violet-500/25 bg-gradient-to-b from-violet-950/25 to-[#0b0a12]/90 md:backdrop-blur-xl shadow-[0_20px_50px_-20px_rgba(139,92,246,0.22)]">
          <div className="flex items-center gap-2.5 text-violet-300 font-semibold text-sm mb-3">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <h2>{t('aiReviewTitle') || 'AI Review & Analysis'}</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap font-sans">
            {project.ai_review}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#0c0b13] border border-white/10">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'analytics') loadAnalytics();
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/25'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Embed Widget */}
        {activeTab === 'embed' && (
          <div className="p-6 md:p-8 rounded-3xl border border-white/10 bg-[#0c0b13] space-y-5 shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">
                {t('embedWidgetTitle') || 'Embed AI Assistant on Your Website'}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {t('embedWidgetDesc') ||
                  "Copy this script and paste it into your website's main page (before the </body> tag) to make the bot appear automatically:"}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#07060b] border border-white/10 font-mono text-xs text-violet-300 flex items-center justify-between gap-4 overflow-x-auto">
              <code className="select-all">{embedScript}</code>
              <button
                onClick={() => handleCopyEmbed(embedScript)}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition shrink-0 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copiedEmbed ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedEmbed ? 'Copied' : t('embedCopyBtn') || 'Copy Script'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Mobile App */}
        {activeTab === 'mobile' && (
          <div className="space-y-6">
            <div className="p-6 md:p-8 rounded-3xl border border-white/10 bg-[#0c0b13] space-y-5 shadow-2xl">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Option 1: WebView URL (React Native, Flutter, iOS, Android)
                </h3>
                <p className="text-xs sm:text-sm text-white/65 leading-relaxed mt-1">
                  Open this URL inside any mobile app WebView component for an instant AI chat UI:
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#07060b] border border-white/10 font-mono text-xs text-violet-300 flex items-center justify-between gap-4 overflow-x-auto">
                <code className="select-all">{mobileEmbedUrl}</code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(mobileEmbedUrl);
                    setCopiedMobileUrl(true);
                    showToast('Mobile WebView URL copied');
                    setTimeout(() => setCopiedMobileUrl(false), 2000);
                  }}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition shrink-0 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedMobileUrl ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedMobileUrl ? 'Copied' : 'Copy URL'}</span>
                </button>
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-medium text-white/75">
                    Example (React Native floating button + popup chat):
                  </p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(mobileWebViewExample);
                      setCopiedMobileExample(true);
                      showToast('React Native example copied');
                      setTimeout(() => setCopiedMobileExample(false), 2000);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {copiedMobileExample ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedMobileExample ? 'Copied Example' : 'Copy Example'}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-[#07060b] border border-white/10 font-mono text-xs text-emerald-400 overflow-x-auto leading-relaxed">
                  {mobileWebViewExample}
                </pre>
              </div>
            </div>

            <div className="p-6 md:p-8 rounded-3xl border border-white/10 bg-[#0c0b13] space-y-4 shadow-2xl">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="text-lg font-bold text-white">Option 2: Native Mobile REST API</h3>
                  <p className="text-xs sm:text-sm text-white/65 mt-1">
                    Build your own custom native UI in Swift, Kotlin, Flutter, or React Native using this endpoint and API key:
                  </p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(mobileApiSnippet);
                    setCopiedMobileApi(true);
                    showToast('REST API snippet copied');
                    setTimeout(() => setCopiedMobileApi(false), 2000);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedMobileApi ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedMobileApi ? 'Copied Code' : 'Copy API Code'}</span>
                </button>
              </div>

              <pre className="p-4 rounded-2xl bg-[#07060b] border border-white/10 font-mono text-xs text-emerald-400 overflow-x-auto leading-relaxed">
                {mobileApiSnippet}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 3: Bot Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-white">Bot Performance & Visitor Insights</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportAnalyticsCsv}
                  disabled={!analytics?.recentQuestions?.length}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white/85 hover:text-white transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={loadAnalytics}
                  disabled={analyticsLoading}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white/85 hover:text-white transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${analyticsLoading ? 'animate-spin' : ''}`} />
                  <span className={analyticsLoading ? 'yb-shimmer-text' : ''}>
                    {analyticsLoading ? 'Refreshing...' : 'Refresh'}
                  </span>
                </button>
              </div>
            </div>

            <UnansweredQuestionsCard projectId={project.id} />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl border border-white/10 bg-[#0c0b13]">
                <div className="flex items-center justify-between text-white/60 text-xs font-medium mb-2">
                  <span>Unique Visitors</span>
                  <Users className="w-4 h-4 text-white/45" />
                </div>
                <p className="text-3xl font-extrabold text-white tabular-nums">{analytics?.totalUsers ?? 0}</p>
              </div>
              <div className="p-5 rounded-2xl border border-white/10 bg-[#0c0b13]">
                <div className="flex items-center justify-between text-white/60 text-xs font-medium mb-2">
                  <span>Total Questions</span>
                  <MessageSquare className="w-4 h-4 text-violet-400" />
                </div>
                <p className="text-3xl font-extrabold text-violet-400 tabular-nums">
                  {analytics?.totalQuestions ?? 0}
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-white/10 bg-[#0c0b13]">
                <div className="flex items-center justify-between text-white/60 text-xs font-medium mb-2">
                  <span>Last 7 Days</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-3xl font-extrabold text-emerald-400 tabular-nums">
                  {analytics?.questionsLast7Days ?? 0}
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-white/10 bg-[#0c0b13]">
                <div className="flex items-center justify-between text-white/60 text-xs font-medium mb-2">
                  <span>Avg. Questions / User</span>
                  <BarChart3 className="w-4 h-4 text-fuchsia-400" />
                </div>
                <p className="text-3xl font-extrabold text-fuchsia-400 tabular-nums">
                  {analytics?.avgQuestionsPerUser ?? 0}
                </p>
              </div>
            </div>

            {/* 7-Day Activity Chart */}
            {analytics?.dailyActivity && (
              <div className="p-6 rounded-2xl border border-white/10 bg-[#0c0b13] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-white">7-Day Question Volume</h4>
                  <span className="text-[11px] font-medium text-white/50">Daily visitor inquiries</span>
                </div>
                <div className="grid grid-cols-7 gap-3 items-end h-36 pt-4">
                  {analytics.dailyActivity.map((day) => {
                    const heightPct = Math.max(8, Math.round((day.count / maxDailyCount) * 100));
                    return (
                      <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-[10px] font-mono tabular-nums text-white/55">{day.count}</span>
                        <div className="w-full max-w-[38px] bg-white/[0.04] rounded-t-lg h-full flex items-end overflow-hidden border border-white/5">
                          <div
                            className="w-full rounded-t-lg bg-gradient-to-t from-violet-600 to-fuchsia-500 transition-all duration-500"
                            style={{ height: `${day.count === 0 ? 4 : heightPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-white/60 font-medium">{day.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Top & Recent Questions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl border border-white/10 bg-[#0c0b13] space-y-4">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Most Frequent Questions</span>
                </h4>
                {!analytics?.topQuestions?.length ? (
                  <p className="text-xs text-white/50">
                    No questions recorded yet. Click "Test Bot Live" to send a test message.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {analytics.topQuestions.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs"
                      >
                        <span className="text-white/85 line-clamp-2">{item.question}</span>
                        <span className="px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 font-semibold tabular-nums shrink-0">
                          {item.count}x
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-6 rounded-2xl border border-white/10 bg-[#0c0b13] space-y-4">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-violet-400" />
                  <span>Recent Visitor Questions</span>
                </h4>
                {!analytics?.recentQuestions?.length ? (
                  <p className="text-xs text-white/50">No recent conversations yet.</p>
                ) : (
                  <ul className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {analytics.recentQuestions.map((item, i) => (
                      <li
                        key={i}
                        className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs space-y-1"
                      >
                        <p className="text-white/85">{item.question}</p>
                        <p className="text-[11px] font-medium text-white/45">
                          {new Date(item.created_at).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Transcripts */}
        {activeTab === 'transcripts' && <ConversationTranscriptsTab projectId={project.id} />}

        {/* Tab 5: Leads & Telegram */}
        {activeTab === 'leads' && <TelegramLeadSettings projectId={project.id} botId={project.bot_id} />}

        {/* Tab 6: Edit Bot & Retrain */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <BotSettingsTab
              projectId={project.id}
              initialTitle={project.title}
              initialSystemPrompt={project.system_prompt}
              initialWidgetColor={project.widget_color}
              initialWelcomeMessage={project.welcome_message}
              initialWidgetIcon={project.widget_icon}
              onSaved={(updated) => {
                setProject((prev) => {
                  const next = prev ? { ...prev, ...updated } : prev;
                  if (updated.welcome_message && messages.length <= 1) {
                    setMessages([
                      {
                        role: 'assistant',
                        content: updated.welcome_message,
                        timestamp: formatMessageTime(),
                      },
                    ]);
                  }
                  return next;
                });
              }}
            />
            <RetrainKnowledgeCard projectId={project.id} initialUrl={project.source_url || ''} />
          </div>
        )}

        {/* Tab 7: Developer Code */}
        {activeTab === 'code' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {project.generated_code?.map((file, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 bg-[#0c0b13] overflow-hidden shadow-2xl"
                >
                  <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-white/[0.03]">
                    <span className="text-xs font-mono text-violet-300 flex items-center gap-2">
                      <FileCode2 className="w-3.5 h-3.5" />
                      <span>{file.path}</span>
                    </span>
                    <button
                      onClick={() => handleCopyCode(file.content, idx)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/75 hover:text-white transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedIndex === idx ? t('copied') || 'Copied' : t('copy') || 'Copy'}
                      </span>
                    </button>
                  </div>

                  <div className="p-4 overflow-x-auto bg-[#07060b]">
                    <pre className="text-xs font-mono text-emerald-400 leading-relaxed whitespace-pre font-normal">
                      {file.content}
                    </pre>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-3xl border border-amber-500/30 bg-amber-500/[0.03] md:backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                  <Terminal className="w-4 h-4" />
                  <h3>{t('terminalBoxTitle') || 'If an error occurs after pasting the code:'}</h3>
                </div>
                <button
                  onClick={() => handleCopyTerminal(terminalCommand)}
                  className="text-xs px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 transition border border-amber-500/20 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedTerminal ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedTerminal
                      ? t('copied') || 'Copied'
                      : t('copyTerminal') || 'Copy Command'}
                  </span>
                </button>
              </div>
              <p className="text-xs text-white/65">
                {t('terminalBoxDesc') ||
                  'Open your project terminal, clean the temporary cache, and restart the server:'}
              </p>
              <div className="p-3.5 rounded-xl bg-[#07060b] border border-white/10 font-mono text-xs text-amber-300/90 flex items-center justify-between overflow-x-auto">
                <code>{terminalCommand}</code>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Branded Floating Playground Chat — Identical to widget.js */}
      <div className="fixed bottom-5 right-5 z-50">
        <div
          className={`fixed bottom-[90px] right-5 w-[calc(100vw-2rem)] sm:w-[390px] h-[600px] max-h-[calc(100vh-110px)] rounded-[22px] border border-white/10 bg-[#0b0a12]/[0.97] md:backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.06)] flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom-right ${
            isChatOpen
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 translate-y-3.5 scale-95 pointer-events-none'
          }`}
        >
          {/* Top Specular Hairline */}
          <div className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent z-20" />

          {/* Header */}
          <div
            className="relative px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between shrink-0"
            style={{
              background: `radial-gradient(circle at 0% 0%, ${brandColor}30, transparent 70%), rgba(11,10,18,0.92)`,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-white font-bold text-lg shadow-lg ring-1 ring-white/20 shrink-0"
                style={{
                  backgroundColor: brandColor,
                  boxShadow: `0 6px 18px ${brandColor}55`,
                }}
              >
                {isCustomIcon ? (
                  <img src={widgetIcon} alt="" className="h-full w-full rounded-xl object-cover" />
                ) : (
                  <span>{widgetIcon}</span>
                )}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0b0a12]" />
              </div>
              <div>
                <span className="font-semibold text-[14px] text-white block leading-tight">
                  {project.title}
                </span>
                <span className="text-[11.5px] font-medium text-emerald-400 block mt-0.5">
                  24/7 AI Concierge • Replies instantly
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleResetChat}
                title="Reset conversation"
                className="w-8 h-8 rounded-[10px] bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white/65 hover:text-white transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsChatOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-[10px] bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white/65 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area + Bottom-Pinned Quick Replies */}
          <div className="relative flex-1 p-4 overflow-y-auto flex flex-col gap-3">
            <div className="space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'text-white rounded-tr-[4px]'
                        : 'bg-white/[0.05] border border-white/[0.08] text-white/90 rounded-tl-[4px]'
                    }`}
                    style={
                      m.role === 'user'
                        ? {
                            background: `linear-gradient(135deg, ${brandColor}, ${brandColor}dd)`,
                            boxShadow: `0 4px 16px ${brandColor}40`,
                          }
                        : undefined
                    }
                  >
                    {m.content}
                  </div>
                  {m.timestamp && (
                    <span className="text-[10px] text-white/40 mt-1 px-0.5">
                      {m.timestamp}
                    </span>
                  )}
                </div>
              ))}

              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.05] border border-white/[0.08] text-white/70 px-3.5 py-2.5 rounded-2xl rounded-tl-[4px] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick-Reply Chips pinned above input */}
            {!hasUserSpoken && !isChatLoading && (
              <div className="mt-auto pt-3 flex flex-wrap gap-2">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(undefined, q)}
                    className="rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.09] hover:border-white/25 px-3.5 py-1.5 text-[11.5px] font-medium text-white/85 transition cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Unified Input Footer */}
          <div className="px-3.5 pt-2.5 pb-3 border-t border-white/[0.07] bg-[#0b0a12]/95 shrink-0">
            <form
              onSubmit={(e) => handleSend(e)}
              className="flex items-center gap-2 rounded-2xl bg-white/[0.04] border px-3.5 py-1.5 transition-all"
              style={{
                borderColor: isInputFocused ? brandColor : 'rgba(255,255,255,0.12)',
                boxShadow: isInputFocused
                  ? `0 0 0 1px ${brandColor}55, 0 0 18px ${brandColor}25`
                  : 'none',
              }}
            >
              <input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                placeholder="Ask anything..."
                className="flex-1 bg-transparent border-0 py-1.5 text-[13px] text-white placeholder-white/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isChatLoading || !inputMessage.trim()}
                className="w-8 h-8 rounded-[10px] text-white flex items-center justify-center shrink-0 hover:opacity-90 transition disabled:opacity-45 cursor-pointer"
                style={{
                  backgroundColor: brandColor,
                  boxShadow: `0 2px 10px ${brandColor}50`,
                }}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="text-center mt-2">
              <span className="text-[10.5px] text-white/45">
                AI can make mistakes • Powered by{' '}
                <span className="font-semibold text-violet-400">YourBot.site</span>
              </span>
            </div>
          </div>
        </div>

        {/* Launcher Button */}
        <div className="relative flex justify-end">
          {!isChatOpen && (
            <span
              className="pointer-events-none absolute inset-0 rounded-full animate-ping opacity-30"
              style={{ backgroundColor: brandColor }}
            />
          )}
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="relative w-14 h-14 rounded-full text-white flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer ring-2 ring-white/25 text-2xl"
            style={{
              backgroundColor: brandColor,
              boxShadow: `0 8px 28px ${brandColor}80`,
            }}
            aria-label="Toggle live bot preview"
          >
            {isChatOpen ? (
              <X className="w-5 h-5" />
            ) : isCustomIcon ? (
              <img src={widgetIcon} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              <span>{widgetIcon}</span>
            )}
            {!isChatOpen && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-black shadow">
                <Sparkles className="h-2.5 w-2.5" />
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}