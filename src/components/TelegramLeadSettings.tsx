'use client';

import { useEffect, useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Users, ExternalLink } from 'lucide-react';

interface CapturedLead {
  id: string;
  name?: string;
  contact?: string;
  note?: string;
  captured_at?: string;
  lastMessageAt?: string;
}

const TELEGRAM_BOT_USERNAME = 'website_Yourbot_bot';

export default function TelegramLeadSettings({
  projectId,
  botId,
}: {
  projectId: string;
  botId?: string;
}) {
  const [chatId, setChatId] = useState('');
  const [leads, setLeads] = useState<CapturedLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const oneClickUrl = botId
    ? `https://t.me/${TELEGRAM_BOT_USERNAME}?start=${encodeURIComponent(botId)}`
    : `https://t.me/${TELEGRAM_BOT_USERNAME}`;

  useEffect(() => {
    fetch(`/api/projects/${projectId}/telegram`)
      .then((r) => r.json())
      .then((d) => {
        if (d.telegramChatId) setChatId(d.telegramChatId);
        if (Array.isArray(d.leads)) setLeads(d.leads);
      })
      .finally(() => setLoading(false));
  }, [projectId]);

  async function handleSave(sendTest: boolean) {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/telegram`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegramChatId: chatId, sendTest }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: data.error || 'Failed to save.' });
      } else {
        setStatusMsg({
          type: 'ok',
          text: sendTest ? 'Saved & test message sent to Telegram!' : 'Telegram Chat ID saved.',
        });
      }
    } catch {
      setStatusMsg({ type: 'err', text: 'Network error.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 mt-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Instant Telegram Lead Alerts & Live Reply
            </h3>
            <p className="text-xs text-white/60">
              Connect Telegram in 1 click to receive instant lead alerts and reply to website visitors directly from Telegram.
            </p>
          </div>
          <a
            href={oneClickUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2.5 text-xs font-semibold text-white transition shrink-0"
          >
            <span>Connect in 1 Click</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            disabled={loading}
            placeholder="Or paste Chat ID manually (e.g. 123456789)"
            className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-violet-500 focus:outline-none"
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 transition"
          >
            <Send className="h-4 w-4" />
            Save & Test
          </button>
        </div>

        {statusMsg && (
          <div
            className={`mt-3 flex items-center gap-2 text-xs ${
              statusMsg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-violet-400" />
          <h3 className="text-base font-semibold text-white">Captured Leads ({leads.length})</h3>
        </div>

        {leads.length === 0 ? (
          <p className="text-xs text-white/50">
            No leads captured yet. Visitors can submit their contact via the Contact button inside your chat widget.
          </p>
        ) : (
          <div className="space-y-2.5">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-white">{lead.name || 'Visitor'}</span>
                  <span className="text-violet-300 ml-2">{lead.contact}</span>
                  {lead.note && <p className="text-white/60 mt-1">{lead.note}</p>}
                </div>
                <span className="text-white/40">
                  {lead.captured_at ? new Date(lead.captured_at).toLocaleString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}