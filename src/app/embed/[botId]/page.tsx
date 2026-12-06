'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface WidgetConfig {
  botName: string;
  welcomeMessage: string;
  primaryColor: string;
  theme: 'dark' | 'light';
}

export default function EmbedChatPage() {
  const { botId } = useParams<{ botId: string }>();
  const [config, setConfig] = useState<WidgetConfig>({
    botName: 'AI Assistant',
    welcomeMessage: 'Hello! How can I help you today?',
    primaryColor: '#7c3aed',
    theme: 'dark',
  });
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hello! How can I help you today?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [visitorId, setVisitorId] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!botId) return;
    fetch(`/api/widget-config/${botId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setConfig(data);
          setMessages([{ role: 'assistant', content: data.welcomeMessage }]);
        }
      })
      .catch(() => {});
  }, [botId]);

  useEffect(() => {
    const key = `yourbot_visitor_${botId}`;
    let id = localStorage.getItem(key);
    if (!id) {
      id = `mob_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(key, id);
    }
    setVisitorId(id);
  }, [botId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading || !botId) return;

    const updated: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setInput('');
    setMessages(updated);
    setLoading(true);

    try {
      const res = await fetch(`/api/relay/${botId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: updated.slice(-10),
          visitorId,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || data.error || 'Sorry, something went wrong.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const isLight = config.theme === 'light';

  return (
    <div
      className={`h-screen w-screen flex flex-col overflow-hidden ${
        isLight ? 'bg-white text-gray-900' : 'bg-[#08070c] text-white'
      }`}
    >
      <div
        style={{ backgroundColor: config.primaryColor }}
        className="px-4 py-3 text-white flex items-center justify-between shrink-0"
      >
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
          <span className="text-sm font-semibold">{config.botName}</span>
        </div>
        <span className="text-[11px] opacity-80">Online</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              style={m.role === 'user' ? { backgroundColor: config.primaryColor } : undefined}
              className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'text-white rounded-br-none'
                  : isLight
                  ? 'bg-gray-100 text-gray-900 rounded-bl-none border border-gray-200'
                  : 'bg-white/10 text-white/90 rounded-bl-none border border-white/5'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className={`text-xs animate-pulse ${isLight ? 'text-gray-400' : 'text-white/40'}`}>
            Typing...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className={`p-3 border-t flex gap-2 shrink-0 ${
          isLight ? 'border-gray-200 bg-gray-50' : 'border-white/10 bg-black/40'
        }`}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className={`flex-1 border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${
            isLight
              ? 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
              : 'bg-white/5 border-white/10 text-white placeholder-white/40'
          }`}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ backgroundColor: config.primaryColor }}
          className="px-4 py-2.5 rounded-xl text-white text-sm font-medium disabled:opacity-50 cursor-pointer"
        >
          Send
        </button>
      </form>

      <div
        className={`text-center py-1.5 border-t text-[10px] shrink-0 ${
          isLight ? 'border-gray-200 bg-gray-50 text-gray-500' : 'border-white/5 bg-black/60 text-white/40'
        }`}
      >
        Powered by{' '}
        <a
          href="https://yourbot.site"
          target="_blank"
          rel="noreferrer"
          style={{ color: config.primaryColor }}
          className="font-semibold"
        >
          YourBot.site
        </a>
      </div>
    </div>
  );
}