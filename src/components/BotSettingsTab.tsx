'use client';

import { useState } from 'react';
import { Save, Check, Palette, MessageSquare, Sparkles, Send } from 'lucide-react';

interface BotSettingsTabProps {
  projectId: string;
  initialTitle?: string;
  initialSystemPrompt?: string;
  initialWidgetColor?: string;
  initialWelcomeMessage?: string;
  onSaved?: (updated: {
    title: string;
    system_prompt: string;
    widget_color: string;
    welcome_message: string;
  }) => void;
}

const PRESET_COLORS = [
  '#7c3aed', // Violet
  '#ec4899', // Pink
  '#2563eb', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#111827', // Dark
];

export default function BotSettingsTab({
  projectId,
  initialTitle = '',
  initialSystemPrompt = '',
  initialWidgetColor = '#7c3aed',
  initialWelcomeMessage = 'Hi! How can I help you today?',
  onSaved,
}: BotSettingsTabProps) {
  const [title, setTitle] = useState(initialTitle);
  const [systemPrompt, setSystemPrompt] = useState(initialSystemPrompt);
  const [widgetColor, setWidgetColor] = useState(initialWidgetColor || '#7c3aed');
  const [welcomeMessage, setWelcomeMessage] = useState(
    initialWelcomeMessage || 'Hi! How can I help you today?'
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setSaved(false);
    setError('');

    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          system_prompt: systemPrompt,
          widget_color: widgetColor,
          welcome_message: welcomeMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save settings');
      }

      setSaved(true);
      onSaved?.(data.project);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSaving(false);
    }
  }

  const botInitial = (title || 'Y').trim().charAt(0).toUpperCase();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Form Controls */}
        <div className="lg:col-span-2 space-y-5 rounded-3xl border border-white/10 bg-[#0c0b13] p-5 sm:p-6 shadow-xl">
          <div>
            <label className="block text-xs font-medium text-white/70 mb-2">
              Bot Name / Project Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Support Assistant"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-violet-500 focus:outline-none transition"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/70 mb-2">
              <Palette className="h-3.5 w-3.5 text-violet-400" />
              <span>Widget Brand Color</span>
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setWidgetColor(color)}
                  className={`h-8 w-8 rounded-full border-2 transition cursor-pointer ${
                    widgetColor.toLowerCase() === color.toLowerCase()
                      ? 'border-white scale-110 shadow-lg'
                      : 'border-white/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
              <input
                type="color"
                value={widgetColor}
                onChange={(e) => setWidgetColor(e.target.value)}
                className="h-8 w-11 cursor-pointer rounded-lg border border-white/20 bg-transparent p-0.5"
                title="Custom hex color"
              />
              <span className="text-xs font-mono text-white/50">{widgetColor}</span>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/70 mb-2">
              <MessageSquare className="h-3.5 w-3.5 text-fuchsia-400" />
              <span>Welcome Message</span>
            </label>
            <input
              type="text"
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              placeholder="Hi! How can I help you today?"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-violet-500 focus:outline-none transition"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/70 mb-2">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>System Instructions (AI Persona)</span>
            </label>
            <textarea
              rows={5}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Describe how your bot should behave, tone of voice, and what to prioritize..."
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-violet-500 focus:outline-none resize-y transition"
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
            >
              {saved ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Premium Live Mini Widget Preview */}
        <div className="rounded-3xl border border-white/10 bg-[#0c0b13] p-5 flex flex-col justify-between shadow-xl">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/50 mb-4">
              Live Widget Preview
            </p>
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0b0a12] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
              {/* Header */}
              <div
                className="flex items-center justify-between px-4 py-3.5 border-b border-white/10"
                style={{
                  background: `linear-gradient(135deg, ${widgetColor}30, rgba(11,10,18,0.92))`,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="relative flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold text-white ring-1 ring-white/25"
                    style={{
                      backgroundColor: widgetColor,
                      boxShadow: `0 4px 14px ${widgetColor}55`,
                    }}
                  >
                    {botInitial}
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0b0a12]" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-white block leading-tight truncate max-w-[140px]">
                      {title || 'YourBot Assistant'}
                    </span>
                    <span className="text-[10px] text-emerald-300/90 block">
                      24/7 AI Assistant • Online
                    </span>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="p-4 space-y-2.5 min-h-[170px]">
                <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs text-white/90 max-w-[85%] leading-relaxed">
                  {welcomeMessage || 'Hi! How can I help you today?'}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] text-white/75">
                    Pricing & Plans?
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] text-white/75">
                    How fast is setup?
                  </span>
                </div>

                <div
                  className="ml-auto rounded-2xl rounded-br-sm px-3.5 py-2 text-xs text-white max-w-[75%] shadow-md"
                  style={{
                    backgroundColor: widgetColor,
                    boxShadow: `0 4px 12px ${widgetColor}35`,
                  }}
                >
                  Tell me about pricing
                </div>
              </div>

              {/* Input Bar */}
              <div className="border-t border-white/10 bg-black/35 px-3 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-white/40">
                    Ask a question...
                  </div>
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-md"
                    style={{
                      backgroundColor: widgetColor,
                      boxShadow: `0 4px 12px ${widgetColor}55`,
                    }}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </div>
                </div>
                <p className="text-center text-[9px] text-white/40">
                  Powered by <span className="font-semibold text-violet-400">YourBot.site</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <div
              className="relative flex h-12 w-12 items-center justify-center rounded-full text-white ring-1 ring-white/30"
              style={{
                backgroundColor: widgetColor,
                boxShadow: `0 0 24px ${widgetColor}99`,
              }}
            >
              <MessageSquare className="h-5 w-5" />
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-400 text-black shadow">
                <Sparkles className="h-2 w-2" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}