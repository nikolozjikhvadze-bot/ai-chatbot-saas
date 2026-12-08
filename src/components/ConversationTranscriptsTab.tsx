'use client';

import { useEffect, useState, useCallback } from 'react';
import { MessageSquare, RefreshCw, User, Bot } from 'lucide-react';

interface Msg {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

interface Conv {
  id: string;
  visitorId: string;
  contact?: { name?: string; contact?: string } | null;
  lastMessageAt: string;
  messages: Msg[];
}

export default function ConversationTranscriptsTab({ projectId }: { projectId: string }) {
  const [conversations, setConversations] = useState<Conv[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/conversations`);
      const data = await res.json();
      if (Array.isArray(data.conversations)) {
        setConversations(data.conversations);
        if (!selectedId && data.conversations.length > 0) {
          setSelectedId(data.conversations[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [projectId, selectedId]);

  useEffect(() => {
    load();
  }, [load]);

  const activeConv = conversations.find((c) => c.id === selectedId) || conversations[0] || null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Conversation Transcripts</h3>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/70 hover:text-white transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {conversations.length === 0 ? (
        <div className="p-8 rounded-3xl border border-white/10 bg-[#0d0c14] text-center text-xs text-white/50">
          {loading ? 'Loading conversations...' : 'No conversations recorded yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 rounded-3xl border border-white/10 bg-[#0d0c14] overflow-hidden min-h-[460px]">
          {/* Left: Conversation List */}
          <div className="border-b lg:border-b-0 lg:border-r border-white/10 max-h-[460px] overflow-y-auto divide-y divide-white/5">
            {conversations.map((conv) => {
              const lastMsg = conv.messages[conv.messages.length - 1];
              const isSelected = activeConv?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedId(conv.id)}
                  className={`w-full text-left p-4 transition cursor-pointer ${
                    isSelected ? 'bg-violet-500/15' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-white truncate">
                      {conv.contact?.name || `Visitor ${conv.visitorId?.slice(0, 6) || ''}`}
                    </span>
                    {conv.contact?.contact && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
                        Lead
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/50 truncate">
                    {lastMsg?.content || 'No messages'}
                  </p>
                  <p className="text-[10px] text-white/30 mt-1">
                    {new Date(conv.lastMessageAt).toLocaleString()}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Full Messages */}
          <div className="lg:col-span-2 p-5 flex flex-col max-h-[460px] overflow-y-auto space-y-3">
            {activeConv ? (
              activeConv.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-violet-600 text-white rounded-br-sm'
                        : 'bg-white/[0.07] text-white/90 rounded-bl-sm'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] opacity-60 mb-1">
                      {m.role === 'user' ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                      <span>{m.role === 'user' ? 'Visitor' : 'YourBot'}</span>
                    </div>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-white/40 gap-2">
                <MessageSquare className="h-4 w-4" />
                Select a conversation to read
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}