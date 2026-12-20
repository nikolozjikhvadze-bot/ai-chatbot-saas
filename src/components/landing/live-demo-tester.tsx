'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Globe, Send, Sparkles, Loader2, ArrowRight, Bot, CheckCircle2, Mail } from 'lucide-react';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'What services or products do you offer?',
  'What are your prices?',
  'How can I contact support?',
];

function renderBoldText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function LiveDemoTester() {
  const [url, setUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [shakeError, setShakeError] = useState(false);

  const [siteTitle, setSiteTitle] = useState('YourBot Live Demo');
  const [analyzedHost, setAnalyzedHost] = useState('');
  const [themeColor, setThemeColor] = useState<string | null>(null);
  const [siteContext, setSiteContext] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content:
        'Paste your website URL on the left and test how YourBot answers your real customers in seconds.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Post-demo email lead state
  const [leadEmail, setLeadEmail] = useState('');
  const [leadHoneypot, setLeadHoneypot] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [leadError, setLeadError] = useState('');

  useEffect(() => {
    if (messages.length <= 1 && !sending) return;
    const el = chatContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, sending]);

  function triggerError(msg: string) {
    setError(msg);
    setShakeError(false);
    requestAnimationFrame(() => setShakeError(true));
    setTimeout(() => setShakeError(false), 400);
  }

  async function handleAnalyze(e?: React.FormEvent, customUrl?: string) {
    if (e) e.preventDefault();
    const targetUrl = (customUrl ?? url).trim();
    if (!targetUrl) {
      triggerError('Please enter a website URL.');
      return;
    }

    setAnalyzing(true);
    setError('');
    setLeadSent(false);
    setLeadError('');

    try {
      const res = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'analyze', url: targetUrl }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        triggerError(data.error || 'Failed to scan website.');
        return;
      }

      const resolvedTitle = data.siteTitle || data.siteUrl;
      const resolvedHost = data.siteUrl || '';
      const resolvedColor = data.themeColor || null;

      setSiteTitle(resolvedTitle);
      setAnalyzedHost(resolvedHost);
      setThemeColor(resolvedColor);
      setSiteContext(data.contextToken || '');

      try {
        sessionStorage.setItem(
          'yourbot_demo_claim',
          JSON.stringify({
            url: resolvedHost ? `https://${resolvedHost}` : targetUrl,
            title: resolvedTitle,
            themeColor: resolvedColor,
          })
        );
      } catch {
        // ignore storage errors
      }

      setMessages([
        {
          role: 'assistant',
          content: `I just learned "${resolvedTitle}". Ask me anything about your services, pricing, or details!`,
        },
      ]);
    } catch {
      triggerError('Network error. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  }

  async function sendMessageText(text: string) {
    const q = text.trim();
    if (!q || sending || !siteContext) return;

    const nextHistory = [...messages, { role: 'user' as const, content: q }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'chat',
          contextToken: siteContext,
          message: q,
          history: messages,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply || data.error || 'Could not respond.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error. Please try again.' },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    await sendMessageText(input);
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    const email = leadEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLeadError('Please enter a valid email address.');
      return;
    }
    if (leadHoneypot) {
      setLeadSent(true);
      return;
    }

    setLeadSubmitting(true);
    setLeadError('');

    try {
      const res = await fetch('/api/demo-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          website: analyzedHost ? `https://${analyzedHost}` : url.trim(),
          source: 'live_demo',
          company_hp: leadHoneypot,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setLeadError(data.error || 'Could not send right now. Please try again.');
        return;
      }

      setLeadSent(true);
      setLeadEmail('');
    } catch {
      setLeadError('Network error. Please try again.');
    } finally {
      setLeadSubmitting(false);
    }
  }

  const claimHref = analyzedHost
    ? `/projects/new?url=${encodeURIComponent(`https://${analyzedHost}`)}${
        themeColor ? `&color=${encodeURIComponent(themeColor)}` : ''
      }`
    : '/projects/new';

  return (
    <section id="live-demo" className="relative py-20 md:py-24 px-4 sm:px-6 overflow-hidden">
      <div className="pointer-events-none hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[360px] rounded-full bg-violet-600/12 blur-[140px]" />

      <div className="relative mx-auto max-w-6xl rounded-3xl border border-white/10 bg-[#0b0a12] p-6 sm:p-10 shadow-[0_24px_80px_-20px_rgba(139,92,246,0.22)]">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left: URL Input */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300 mb-5">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
              <span>Instant Live Demo • No Sign-Up</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
              Test YourBot on Your Own Website{' '}
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Right Now
              </span>
            </h2>

            <p className="text-sm sm:text-base text-white/65 mb-6 leading-relaxed">
              Enter any public website URL. In seconds, we spin up a temporary AI assistant trained on your page so you can chat with it before creating an account.
            </p>

            <form
              onSubmit={handleAnalyze}
              className={`flex flex-col sm:flex-row gap-3 mb-4 ${shakeError ? 'yb-shake' : ''}`}
            >
              <div className="relative flex-1">
                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
                <input
                  type="text"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="https://yourbusiness.com"
                  className={`w-full rounded-xl border bg-[#07060b] pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none transition ${
                    error
                      ? 'border-red-500/60 focus:border-red-400'
                      : 'border-white/15 focus:border-violet-500'
                  }`}
                />
              </div>
              <button
                type="submit"
                disabled={analyzing || !url.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shadow-[0_10px_28px_-6px_rgba(139,92,246,0.5)] hover:opacity-95 disabled:opacity-50 transition cursor-pointer shrink-0"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span className="yb-shimmer-text">Scanning...</span>
                  </>
                ) : (
                  <span>Test Live Bot</span>
                )}
              </button>
            </form>

            {error && <p className="text-xs font-medium text-red-400 mb-4">{error}</p>}

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/55 mb-6">
              <span>Try example:</span>
              <button
                type="button"
                onClick={() => {
                  setUrl('https://yourbot.site');
                  handleAnalyze(undefined, 'https://yourbot.site');
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-white/85 hover:bg-white/10 hover:text-white transition cursor-pointer whitespace-nowrap"
              >
                yourbot.site
              </button>
            </div>

            {siteContext ? (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 shadow-[0_12px_32px_-12px_rgba(16,185,129,0.3)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Trained & ready • Free plan (No card)</span>
                  </div>
                  <Link
                    href={claimHref}
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 rounded-xl transition shrink-0 whitespace-nowrap"
                  >
                    <span>Keep This Bot Free ($0)</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>

                {/* Secondary compact post-demo email capture */}
                <div className="p-3.5 rounded-2xl border border-white/10 bg-white/[0.03]">
                  {leadSent ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Got it! We’ll send your demo link and setup steps shortly.</span>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-white/70 mb-2.5">
                        Want this bot on your site later? Enter your email for the link & setup steps:
                      </p>
                      <form onSubmit={handleLeadSubmit} className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          name="company_hp"
                          value={leadHoneypot}
                          onChange={(e) => setLeadHoneypot(e.target.value)}
                          tabIndex={-1}
                          autoComplete="off"
                          aria-hidden="true"
                          className="hidden"
                        />
                        <div className="relative flex-1">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40" />
                          <input
                            type="email"
                            value={leadEmail}
                            onChange={(e) => {
                              setLeadEmail(e.target.value);
                              if (leadError) setLeadError('');
                            }}
                            placeholder="you@company.com"
                            className="w-full rounded-xl border border-white/15 bg-[#07060b] pl-9 pr-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-violet-500 transition [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#07060b] [&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff]"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={leadSubmitting || !leadEmail.trim()}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap disabled:opacity-50 transition cursor-pointer shrink-0"
                        >
                          {leadSubmitting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <span>Send me the link</span>
                          )}
                        </button>
                      </form>
                      {leadError && <p className="text-[11px] text-red-400 mt-1.5">{leadError}</p>}
                      <p className="text-[10px] text-white/40 mt-2">
                        No card. One email, no spam. By submitting you agree to our{' '}
                        <Link href="/privacy" className="underline hover:text-white/65">
                          Privacy Policy
                        </Link>
                        .
                      </p>
                    </>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right: Live Interactive Chat Window */}
          <div className="rounded-2xl border border-white/15 bg-[#07060b] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col h-[420px] sm:h-[440px]">
            <div
              className="flex items-center justify-between px-4 py-3.5 text-white border-b border-white/10"
              style={{
                background: themeColor
                  ? `linear-gradient(90deg, ${themeColor}, ${themeColor}cc)`
                  : 'linear-gradient(90deg, rgba(124,58,237,0.9), rgba(192,38,211,0.9))',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-8 w-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{siteTitle}</div>
                  <div className="text-[11px] font-medium text-white/90 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    <span className={analyzing ? 'yb-shimmer-text' : ''}>
                      {analyzing
                        ? 'Scanning website...'
                        : siteContext
                          ? 'Trained on your URL'
                          : 'Waiting for URL'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'text-white rounded-br-sm shadow-md'
                        : 'bg-white/[0.07] text-white/90 rounded-bl-sm border border-white/5'
                    }`}
                    style={
                      m.role === 'user'
                        ? {
                            background: themeColor
                              ? themeColor
                              : 'linear-gradient(90deg, #7c3aed, #c026d3)',
                          }
                        : undefined
                    }
                  >
                    {m.role === 'assistant' ? renderBoldText(m.content) : m.content}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.07] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/65 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/65 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/65 animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {siteContext && messages.length <= 2 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    disabled={sending}
                    onClick={() => sendMessageText(qp)}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20 transition cursor-pointer"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="p-3 border-t border-white/10 flex gap-2 bg-[#0b0a12]"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!siteContext || sending}
                placeholder={
                  siteContext ? 'Ask anything about this site...' : 'Enter a URL first...'
                }
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-violet-500 disabled:opacity-50 transition"
              />
              <button
                type="submit"
                disabled={!siteContext || sending || !input.trim()}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-2 text-white hover:opacity-90 disabled:opacity-40 transition cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}