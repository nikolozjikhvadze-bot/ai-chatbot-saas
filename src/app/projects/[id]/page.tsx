'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from '@/context/LanguageContext';
import TelegramLeadSettings from '@/components/TelegramLeadSettings';
import BotSettingsTab from '@/components/BotSettingsTab';
import ConversationTranscriptsTab from '@/components/ConversationTranscriptsTab';
import RetrainKnowledgeCard from '@/components/RetrainKnowledgeCard';

interface GeneratedFile { path: string; content: string; }
interface Project {
  id: string;
  title: string;
  ai_review: string;
  generated_code: GeneratedFile[];
  bot_id: string;
  system_prompt?: string;
  widget_color?: string;
  welcome_message?: string;
  source_url?: string;
}
interface Message { role: 'user' | 'assistant'; content: string; }
interface AnalyticsData {
  totalUsers: number;
  totalQuestions: number;
  questionsLast7Days: number;
  topQuestions: { question: string; count: number; lastAskedAt: string }[];
  recentQuestions: { question: string; created_at: string }[];
  mobileApiKey?: string;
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
  const [activeTab, setActiveTab] = useState<'embed' | 'mobile' | 'analytics' | 'transcripts' | 'leads' | 'settings' | 'code'>('embed');

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: t('projectInitialGreeting') || 'Hello! How can I help you with this project?' },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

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
        loadAnalytics();
      } catch {
        setError(t('projectFetchError') || 'Error fetching project.');
      }
    }
    load();
  }, [id, t, loadAnalytics]);

  const handleCopyCode = (content: string, index: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyTerminal = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedTerminal(true);
    setTimeout(() => setCopiedTerminal(false), 2000);
  };

  const handleCopyEmbed = (embedCode: string) => {
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

  const handleDeleteProject = async () => {
    if (!project) return;
    const confirmDelete = confirm(t('projectDeleteConfirm') || 'Are you sure you want to delete this project and its associated bot?');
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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isChatLoading || !project) return;

    const userMsg = inputMessage;
    const updated: Message[] = [...messages, { role: 'user', content: userMsg }];
    setInputMessage('');
    setMessages(updated);
    setIsChatLoading(true);

    try {
      const res = await fetch(`/api/relay/${project.bot_id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: updated }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply || t('chatFallbackReply') || 'Sorry, failed to get a response.' },
      ]);
      loadAnalytics();
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: t('chatConnectionError') || 'Server connection error.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen w-full bg-[#07060a] text-red-400 p-8 flex items-center justify-center">
        {error}
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen w-full bg-[#07060a] text-white/50 p-8 flex items-center justify-center">
        <div className="animate-pulse flex items-center gap-2">
          <span>⚡</span> {t('projectLoading') || 'Loading project...'}
        </div>
      </div>
    );
  }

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
        style={{ position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#7c3aed', alignItems: 'center', justifyContent: 'center' }}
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
  const terminalCommand = "rm -rf .next && npm run dev";

  return (
    <div className="min-h-screen w-full bg-[#07060a] text-white p-4 md:p-10 relative overflow-x-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-violet-600/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <Link
            href="/dashboard"
            className="text-xs text-white/60 hover:text-white flex items-center gap-2 transition"
          >
            ← {t('backToDashboard') || 'Back to Dashboard'}
          </Link>

          <button
            onClick={handleDeleteProject}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? ('🗑️ ' + (t('projectDeleting') || 'Deleting...')) : ('🗑️ ' + (t('projectDelete') || 'Delete Project'))}
          </button>
        </div>

        {/* Project Title */}
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-white via-white/90 to-white/60 bg-clip-text text-transparent">
            {project.title}
          </h1>
        </div>

        {/* AI Review Box */}
        <div className="p-6 md:p-8 rounded-3xl border border-violet-500/30 bg-gradient-to-b from-violet-950/20 to-violet-900/10 backdrop-blur-xl shadow-xl">
          <div className="flex items-center gap-2 text-violet-400 font-semibold text-base mb-4">
            <span>✨</span>
            <h2>{t('aiReviewTitle') || 'AI Review & Analysis'}</h2>
          </div>
          <p className="text-sm md:text-base text-white/80 leading-relaxed whitespace-pre-wrap font-sans">
            {project.ai_review}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap border-b border-white/10 gap-6">
          <button
            onClick={() => setActiveTab('embed')}
            className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 -mb-[2px] flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'embed'
                ? 'border-violet-500 text-white'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            {t('tabEmbedWidget') || '🌐 Website Embed Widget'}
          </button>
          <button
            onClick={() => setActiveTab('mobile')}
            className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 -mb-[2px] flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'mobile'
                ? 'border-violet-500 text-white'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            📱 Mobile App
          </button>
          <button
            onClick={() => { setActiveTab('analytics'); loadAnalytics(); }}
            className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 -mb-[2px] flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'analytics'
                ? 'border-violet-500 text-white'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            📊 Bot Analytics
          </button>
          <button
            onClick={() => setActiveTab('transcripts')}
            className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 -mb-[2px] flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'transcripts'
                ? 'border-violet-500 text-white'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            💬 Transcripts
          </button>
          <button
            onClick={() => setActiveTab('leads')}
            className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 -mb-[2px] flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'leads'
                ? 'border-violet-500 text-white'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            📩 Leads & Telegram
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 -mb-[2px] flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'settings'
                ? 'border-violet-500 text-white'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            ⚙️ Edit Bot
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`pb-3 text-xs sm:text-sm font-semibold transition border-b-2 -mb-[2px] flex items-center gap-2 shrink-0 cursor-pointer ${
              activeTab === 'code'
                ? 'border-violet-500 text-white'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            {t('tabDevCode') || '💻 Developer Code'}
          </button>
        </div>

        {/* Tab 1: Embed Widget */}
        {activeTab === 'embed' && (
          <div className="p-6 md:p-8 rounded-3xl border border-violet-500/30 bg-[#0d0c14] space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">
              {t('embedWidgetTitle') || 'Embed AI Assistant on Your Website'}
            </h3>
            <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
              {t('embedWidgetDesc') || "Copy this script and paste it into your website's main page (before the <body> tag) to make the bot appear automatically:"}
            </p>

            <div className="p-4 rounded-2xl bg-black/70 border border-white/10 font-mono text-xs text-violet-300 flex items-center justify-between gap-4 overflow-x-auto">
              <code className="select-all">{embedScript}</code>
              <button
                onClick={() => handleCopyEmbed(embedScript)}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition shrink-0 cursor-pointer"
              >
                {copiedEmbed ? '✓ Copied' : (t('embedCopyBtn') || 'Copy Script')}
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Mobile App */}
        {activeTab === 'mobile' && (
          <div className="space-y-6">
            <div className="p-6 md:p-8 rounded-3xl border border-violet-500/30 bg-[#0d0c14] space-y-5 shadow-2xl">
              <div>
                <h3 className="text-lg font-bold text-white">Option 1: WebView URL (React Native, Flutter, iOS, Android)</h3>
                <p className="text-xs sm:text-sm text-white/60 leading-relaxed mt-1">
                  Open this URL inside any mobile app WebView component for an instant AI chat UI:
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-black/70 border border-white/10 font-mono text-xs text-violet-300 flex items-center justify-between gap-4 overflow-x-auto">
                <code className="select-all">{mobileEmbedUrl}</code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(mobileEmbedUrl);
                    setCopiedMobileUrl(true);
                    setTimeout(() => setCopiedMobileUrl(false), 2000);
                  }}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition shrink-0 cursor-pointer"
                >
                  {copiedMobileUrl ? '✓ Copied' : 'Copy URL'}
                </button>
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-medium text-white/70">
                    Example (React Native floating button + popup chat):
                  </p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(mobileWebViewExample);
                      setCopiedMobileExample(true);
                      setTimeout(() => setCopiedMobileExample(false), 2000);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition cursor-pointer"
                  >
                    {copiedMobileExample ? '✓ Copied Example' : '📋 Copy Example'}
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-black/70 border border-white/10 font-mono text-xs text-emerald-400 overflow-x-auto leading-relaxed">
                  {mobileWebViewExample}
                </pre>
              </div>
            </div>

            <div className="p-6 md:p-8 rounded-3xl border border-white/10 bg-[#0d0c14] space-y-4 shadow-2xl">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="text-lg font-bold text-white">Option 2: Native Mobile REST API</h3>
                  <p className="text-xs sm:text-sm text-white/60 mt-1">
                    Build your own custom native UI in Swift, Kotlin, Flutter, or React Native using this endpoint and API key:
                  </p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(mobileApiSnippet);
                    setCopiedMobileApi(true);
                    setTimeout(() => setCopiedMobileApi(false), 2000);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition cursor-pointer"
                >
                  {copiedMobileApi ? '✓ Copied Code' : '📋 Copy API Code'}
                </button>
              </div>

              <pre className="p-4 rounded-2xl bg-black/70 border border-white/10 font-mono text-xs text-emerald-400 overflow-x-auto leading-relaxed">
                {mobileApiSnippet}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 3: Bot Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Bot Performance & Visitor Questions</h3>
              <button
                onClick={loadAnalytics}
                disabled={analyticsLoading}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/70 hover:text-white transition cursor-pointer disabled:opacity-50"
              >
                {analyticsLoading ? 'Refreshing...' : '↻ Refresh'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-white/10 bg-[#0d0c14]">
                <p className="text-xs text-white/50 mb-1">Unique Visitors (Users)</p>
                <p className="text-3xl font-extrabold text-white">{analytics?.totalUsers ?? 0}</p>
              </div>
              <div className="p-5 rounded-2xl border border-white/10 bg-[#0d0c14]">
                <p className="text-xs text-white/50 mb-1">Total Questions Asked</p>
                <p className="text-3xl font-extrabold text-violet-400">{analytics?.totalQuestions ?? 0}</p>
              </div>
              <div className="p-5 rounded-2xl border border-white/10 bg-[#0d0c14]">
                <p className="text-xs text-white/50 mb-1">Questions (Last 7 Days)</p>
                <p className="text-3xl font-extrabold text-emerald-400">{analytics?.questionsLast7Days ?? 0}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl border border-white/10 bg-[#0d0c14] space-y-4">
                <h4 className="text-sm font-semibold text-white">🔥 Most Frequent Questions</h4>
                {!analytics?.topQuestions?.length ? (
                  <p className="text-xs text-white/40">No questions recorded yet. Test the chat widget in the bottom-right corner!</p>
                ) : (
                  <ul className="space-y-2.5">
                    {analytics.topQuestions.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs"
                      >
                        <span className="text-white/85 line-clamp-2">{item.question}</span>
                        <span className="px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 font-semibold shrink-0">
                          {item.count}x
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-6 rounded-2xl border border-white/10 bg-[#0d0c14] space-y-4">
                <h4 className="text-sm font-semibold text-white">🕒 Recent Visitor Questions</h4>
                {!analytics?.recentQuestions?.length ? (
                  <p className="text-xs text-white/40">No recent conversations yet.</p>
                ) : (
                  <ul className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {analytics.recentQuestions.map((item, i) => (
                      <li
                        key={i}
                        className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs space-y-1"
                      >
                        <p className="text-white/85">{item.question}</p>
                        <p className="text-[10px] text-white/40">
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
        {activeTab === 'transcripts' && (
          <ConversationTranscriptsTab projectId={project.id} />
        )}

        {/* Tab 5: Leads & Telegram */}
        {activeTab === 'leads' && (
          <TelegramLeadSettings projectId={project.id} />
        )}

        {/* Tab 6: Edit Bot & Retrain */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <BotSettingsTab
              projectId={project.id}
              initialTitle={project.title}
              initialSystemPrompt={project.system_prompt}
              initialWidgetColor={project.widget_color}
              initialWelcomeMessage={project.welcome_message}
              onSaved={(updated) =>
                setProject((prev) => (prev ? { ...prev, ...updated } : prev))
              }
            />
            <RetrainKnowledgeCard
              projectId={project.id}
              initialUrl={project.source_url || ''}
            />
          </div>
        )}

        {/* Tab 7: Developer Code */}
        {activeTab === 'code' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 gap-6">
              {project.generated_code?.map((file, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 bg-[#0d0c14] overflow-hidden shadow-2xl"
                >
                  <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-white/[0.03]">
                    <span className="text-xs font-mono text-violet-300 flex items-center gap-2">
                      📄 {file.path}
                    </span>
                    <button
                      onClick={() => handleCopyCode(file.content, idx)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedIndex === idx ? ('✓ ' + (t('copied') || 'Copied')) : ('📋 ' + (t('copy') || 'Copy'))}
                    </button>
                  </div>

                  <div className="p-4 overflow-x-auto bg-black/50">
                    <pre className="text-xs font-mono text-emerald-400 leading-relaxed whitespace-pre font-normal">
                      {file.content}
                    </pre>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-3xl border border-amber-500/30 bg-amber-500/[0.03] backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                  <span>🛠️</span>
                  <h3>{t('terminalBoxTitle') || 'If an error occurs after pasting the code:'}</h3>
                </div>
                <button
                  onClick={() => handleCopyTerminal(terminalCommand)}
                  className="text-xs px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 transition border border-amber-500/20 cursor-pointer"
                >
                  {copiedTerminal ? ('✓ ' + (t('copied') || 'Copied')) : ('📋 ' + (t('copyTerminal') || 'Copy Command'))}
                </button>
              </div>
              <p className="text-xs text-white/60">
                {t('terminalBoxDesc') || 'Open your project terminal, clean the temporary cache, and restart the server:'}
              </p>
              <div className="p-3.5 rounded-xl bg-black/70 border border-white/10 font-mono text-xs text-amber-300/90 flex items-center justify-between overflow-x-auto">
                <code>{terminalCommand}</code>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Chatbot Component */}
      <div className="fixed bottom-6 right-6 z-50">
        {isChatOpen && (
          <div className="mb-4 w-[90vw] sm:w-[380px] h-[520px] rounded-3xl border border-white/15 bg-[#0d0c14]/95 backdrop-blur-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20">
              <span className="font-semibold text-sm text-white flex items-center gap-2">
                <span>🤖</span> AI Assistant
              </span>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-white/70 hover:text-white text-xs p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-br-none'
                        : 'bg-white/10 text-white/90 rounded-bl-none border border-white/5'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="text-xs text-white/40 animate-pulse flex items-center gap-2">
                  <span>⚡</span> {t('chatLoadingReply') || 'Typing response...'}
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="p-3.5 border-t border-white/10 bg-black/40 flex gap-2">
              <input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={t('chatInputPlaceholder') || 'Type a message...'}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-violet-500 transition"
              />
              <button
                type="submit"
                disabled={isChatLoading}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-xs font-medium hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
              >
                {t('chatSendBtn') || 'Send'}
              </button>
            </form>
          </div>
        )}

        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-[0_0_30px_rgba(139,92,246,0.6)] flex items-center justify-center text-xl text-white hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          {isChatOpen ? '✕' : '💬'}
        </button>
      </div>
    </div>
  );
}