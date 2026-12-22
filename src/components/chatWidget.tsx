'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const BOT_KEY = '11111111-1111-1111-1111-111111111111';

export default function ChatWidget() {
  const pathname = usePathname();
  const { t, language } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const [teaserDismissed, setTeaserDismissed] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [visitorId, setVisitorId] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickReplies =
    language === 'geo'
      ? ['უფასო პაკეტი და ფასები?', 'რამდენ ხანში ეშვება?', 'მობილური აპის API?']
      : ['Free Plan & Pricing?', 'How fast is setup?', 'Mobile App API?'];

  useEffect(() => {
    setMessages([{ role: 'assistant', content: t('chatbotWelcome') }]);
  }, [t]);

  useEffect(() => {
    let vid = localStorage.getItem('chat_visitor_id');
    if (!vid) {
      vid = 'v_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
      localStorage.setItem('chat_visitor_id', vid);
    }
    setVisitorId(vid);
  }, []);

  useEffect(() => {
    if (isOpen || teaserDismissed) {
      setShowTeaser(false);
      return;
    }
    const timer = setTimeout(() => setShowTeaser(true), 4500);
    return () => clearTimeout(timer);
  }, [isOpen, teaserDismissed]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, loadingStatus]);

  if (pathname?.startsWith('/embed') || pathname?.startsWith('/projects')) {
    return null;
  }

  const sendMessage = async (e?: React.FormEvent, presetText?: string) => {
    if (e) e.preventDefault();
    const raw = presetText ?? input;
    if (!raw.trim() || loading) return;

    const userMsg = raw.trim();
    if (!presetText) setInput('');
    setLoading(true);
    setLoadingStatus(t('chatLoadingReply'));

    const newMessages = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(newMessages);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botKey: BOT_KEY,
          message: userMsg,
          visitorId: visitorId || 'anonymous_visitor',
          conversationId: conversationId,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error! status: ${res.status}`);
      }

      if (!res.body) {
        throw new Error(t('chatConnectionError'));
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedResponse = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));

              if (event.type === 'text_delta' && event.text) {
                accumulatedResponse += event.text;

                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    role: 'assistant',
                    content: accumulatedResponse,
                  };
                  return updated;
                });
              } else if (event.type === 'done') {
                if (event.conversationId) {
                  setConversationId(event.conversationId);
                }
              } else if (event.type === 'error') {
                throw new Error(event.message);
              }
            } catch (err) {
              console.error('SSE JSON parsing error:', err);
            }
          }
        }
      }

      if (!accumulatedResponse) {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: 'assistant',
            content: t('chatFallbackReply'),
          };
          return updated;
        });
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: error.message || t('chatFallbackReply') },
      ]);
    } finally {
      setLoading(false);
      setLoadingStatus(null);
    }
  };

  const hasUserSpoken = messages.some((m) => m.role === 'user');

  return (
    <div className="fixed bottom-5 right-5 z-[9999]">
      {/* Proactive Teaser Bubble */}
      <AnimatePresence>
        {!isOpen && showTeaser && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.92 }}
            onClick={() => {
              setShowTeaser(false);
              setTeaserDismissed(true);
              setIsOpen(true);
            }}
            className="absolute bottom-[70px] right-0 w-max max-w-[240px] cursor-pointer rounded-2xl rounded-br-sm border border-violet-500/30 bg-[#12101c]/95 px-3.5 py-2.5 pr-8 text-xs font-medium text-white shadow-[0_12px_35px_rgba(124,58,237,0.35)] md:backdrop-blur-xl"
          >
            <span>
              {language === 'geo'
                ? 'კითხვა გაქვს? მკითხე ✨'
                : 'Got a question? Ask AI ✨'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowTeaser(false);
                setTeaserDismissed(true);
              }}
              aria-label="Close"
              className="absolute right-2 top-2 text-white/50 hover:text-white transition"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Floating Launcher Button */}
      {!isOpen && (
        <div className="relative">
          <span className="pointer-events-none absolute inset-0 rounded-full bg-violet-500/40 animate-ping" />
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setTeaserDismissed(true);
              setIsOpen(true);
            }}
            className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-violet-600 via-purple-600 to-fuchsia-600 text-white flex items-center justify-center shadow-[0_0_30px_rgba(139,92,246,0.75)] ring-1 ring-white/30 cursor-pointer"
            title={t('chatbotToggle')}
          >
            <MessageCircle className="w-6 h-6 text-white" />
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[9px] font-bold text-black shadow">
              <Sparkles className="h-2.5 w-2.5" />
            </span>
          </motion.button>
        </div>
      )}

      {/* Premium Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-0 right-0 w-[calc(100vw-2rem)] sm:w-[375px] h-[520px] max-h-[82dvh] rounded-3xl border border-white/15 bg-[#0b0a12]/95 md:backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden"
          >
            {/* Ambient Header Glow */}
            <div className="hidden md:block pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-64 rounded-full bg-violet-600/20 blur-3xl" />

            {/* Header */}
            <div className="relative p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-violet-600/15 via-fuchsia-600/10 to-transparent">
              <div className="flex items-center gap-3">
                <div className="relative h-9 w-9 shrink-0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 64 64"
                    fill="none"
                    className="h-9 w-9 rounded-xl shadow-md shadow-violet-600/30 ring-1 ring-white/20"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="cw-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#141024" />
                        <stop offset="1" stopColor="#08070C" />
                      </linearGradient>
                      <linearGradient id="cw-neon" x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#7C3AED" />
                        <stop offset="0.55" stopColor="#A855F7" />
                        <stop offset="1" stopColor="#F472B6" />
                      </linearGradient>
                      <linearGradient id="cw-visor" x1="16" y1="24" x2="48" y2="34" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#6366F1" />
                        <stop offset="0.55" stopColor="#E879F9" />
                        <stop offset="1" stopColor="#F472B6" />
                      </linearGradient>
                    </defs>
                    <rect width="64" height="64" rx="16" fill="url(#cw-bg)" />
                    <path
                      d="M19 13H45C50.5 13 54 16.5 54 22V37C54 42.5 50.5 46 45 46H43L46.5 54.5C46.9 55.4 45.9 56.2 45.1 55.6L34.5 46H19C13.5 46 10 42.5 10 37V22C10 16.5 13.5 13 19 13Z"
                      stroke="url(#cw-neon)"
                      strokeWidth="4.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M23 13L26 22M41 13L38 22"
                      stroke="url(#cw-neon)"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                    />
                    <rect
                      x="16"
                      y="21.5"
                      width="32"
                      height="13.5"
                      rx="6.5"
                      fill="url(#cw-visor)"
                      stroke="url(#cw-neon)"
                      strokeWidth="2.5"
                    />
                    <rect x="13" y="25.5" width="3.5" height="6" rx="1.75" fill="#7C3AED" />
                    <rect x="47.5" y="25.5" width="3.5" height="6" rx="1.75" fill="#E879F9" />
                    <path
                      d="M26 39.2C28 41.8 36 41.8 38 39.2"
                      stroke="url(#cw-neon)"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M47 37L48.4 41.2L52.5 42.6L48.4 44L47 48.2L45.6 44L41.5 42.6L45.6 41.2L47 37Z"
                      fill="#FDF4FF"
                    />
                  </svg>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0b0a12]" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-white leading-tight">
                    {t('chatbotTitle')}
                  </h3>
                  <p className="text-[11px] text-emerald-300/90 flex items-center gap-1 mt-0.5">
                    <span>24/7 AI Assistant • Online</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/60 hover:text-white cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="relative flex-1 p-4 overflow-y-auto space-y-3 text-xs">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-br-sm shadow-md shadow-violet-600/20'
                        : 'bg-white/[0.06] border border-white/10 text-white/90 rounded-bl-sm font-sans whitespace-pre-wrap'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {/* Quick-Reply Chips */}
              {!hasUserSpoken && !loading && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {quickReplies.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(undefined, q)}
                      className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-[11px] font-medium text-violet-200 hover:bg-violet-500/20 hover:border-violet-400/50 transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.06] border border-white/10 text-white/70 px-3.5 py-2.5 rounded-2xl rounded-bl-sm flex items-center gap-2">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:0ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-bounce [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:300ms]" />
                    </span>
                    <span className="text-[11px]">{loadingStatus || t('chatLoadingReply')}</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Footer with Form, Disclaimer & Branding */}
            <div className="p-3 border-t border-white/10 bg-black/30 flex flex-col gap-2">
              <form onSubmit={(e) => sendMessage(e)} className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('chatbotPlaceholder')}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-base sm:text-xs text-white placeholder-white/40 focus:outline-none focus:border-violet-500 transition"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-medium hover:opacity-90 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shadow-md shadow-violet-600/25"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              {/* AI Disclaimer & Privacy Link */}
              <p className="text-[10px] text-center text-white/40 leading-tight">
                {language === 'geo' ? 'AI-ს შეუძლია დაუშვას შეცდომები.' : 'AI can make mistakes.'}{' '}
                <Link
                  href="/privacy"
                  target="_blank"
                  className="underline hover:text-white/70 transition"
                >
                  {t('footerLegalPrivacy')}
                </Link>
              </p>

              {/* Powered by YourBot.site Branding */}
              <div className="text-center pt-0.5 border-t border-white/5">
                <a
                  href="https://yourbot.site"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-gray-500 hover:text-gray-300 transition-colors inline-flex items-center gap-1"
                >
                  Powered by <span className="font-semibold text-violet-400">YourBot.site</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}