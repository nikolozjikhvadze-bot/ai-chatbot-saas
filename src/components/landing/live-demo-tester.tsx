'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Globe, Send, Sparkles, Loader2, ArrowRight, Bot } from 'lucide-react';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

export default function LiveDemoTester() {
  const [url, setUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const [siteTitle, setSiteTitle] = useState('YourBot Live Demo');
  const [siteContext, setSiteContext] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content: 'Paste your website URL on the left and test how YourBot answers your real customers in seconds.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  async function handleAnalyze(e?: React.FormEvent, customUrl?: string) {
    if (e) e.preventDefault();
    const targetUrl = (customUrl ?? url).trim();
    if (!targetUrl) return;

    setAnalyzing(true);
    setError('');

    try {
      const res = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'analyze', url: targetUrl }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to scan website.');
        return;
      }

      setSiteTitle(data.siteTitle || data.siteUrl);
      setSiteContext(data.siteContext);
      setMessages([
        {
          role: 'assistant',
          content: `I just learned "${data.siteTitle || data.siteUrl}". Ask me anything about your services, pricing, or details!`,
        },
      ]);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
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
          siteTitle,
          siteContext,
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

  return (
    <section id="live-demo" className="relative py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-10 backdrop-blur-xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left: URL Input */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300 mb-4">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
              <span>Instant Live Demo • No Sign-Up</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              Test YourBot on Your Own Website Right Now
            </h2>
            <p className="text-sm sm:text-base text-white/60 mb-6 leading-relaxed">
              Enter any public website URL. In seconds, we'll spin up a temporary AI assistant trained on your page so you can chat with it before creating an account.
            </p>

            <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://yourbusiness.com"
                  className="w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={analyzing || !url.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 hover:opacity-95 disabled:opacity-50 transition"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  'Test Live Bot'
                )}
              </button>
            </form>

            {error && (
              <p className="text-xs text-red-400 mb-4">{error}</p>
            )}

            <div className="flex flex-wrap items-center gap-2 text-xs text-white/50 mb-6">
              <span>Try example:</span>
              <button
                type="button"
                onClick={() => {
                  setUrl('https://yourbot.site');
                  handleAnalyze(undefined, 'https://yourbot.site');
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-white/80 hover:bg-white/10 transition"
              >
                yourbot.site
              </button>
            </div>

            {siteContext && (
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200 transition"
              >
                Save this bot & get your embed script (7-day free trial)
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {/* Right: Live Interactive Chat Window */}
          <div className="rounded-2xl border border-white/15 bg-[#0b0b12] shadow-2xl overflow-hidden flex flex-col h-[420px]">
            <div className="flex items-center gap-3 px-4 py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white">
              <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{siteTitle}</div>
                <div className="text-[11px] text-white/80 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live AI Demo
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-violet-600 text-white rounded-br-sm'
                        : 'bg-white/[0.07] text-white/90 rounded-bl-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.07] text-white/60 rounded-2xl px-3.5 py-2 text-xs">
                    Thinking...
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-white/10 flex gap-2 bg-black/30">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!siteContext || sending}
                placeholder={siteContext ? 'Ask anything about this site...' : 'Enter a URL first...'}
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-white/35 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!siteContext || sending || !input.trim()}
                className="rounded-xl bg-violet-600 px-3.5 py-2 text-white hover:bg-violet-500 disabled:opacity-40 transition"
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