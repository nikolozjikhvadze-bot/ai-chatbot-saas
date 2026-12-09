'use client';

import { useState } from 'react';
import { Save, Check, Palette, MessageSquare, Sparkles } from 'lucide-react';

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
      const res = await fetch(`/api/projects/${projectId}/settings`, {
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Form Controls */}
        <div className="lg:col-span-2 space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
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
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-violet-500 focus:outline-none"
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
                  className={`h-8 w-8 rounded-full border-2 transition ${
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
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-violet-500 focus:outline-none"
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
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-violet-500 focus:outline-none resize-y"
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 hover:opacity-90 disabled:opacity-50 transition"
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

        {/* Right: Live Mini Widget Preview */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-4">
              Live Widget Preview
            </p>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b12] shadow-xl">
              <div
                className="flex items-center justify-between px-4 py-3 text-white"
                style={{ backgroundColor: widgetColor }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                  <span className="text-sm font-semibold truncate max-w-[160px]">
                    {title || 'YourBot Assistant'}
                  </span>
                </div>
                <span className="text-xs opacity-80">24/7</span>
              </div>

              <div className="p-4 space-y-3 min-h-[160px]">
                <div className="rounded-2xl rounded-tl-sm bg-white/10 px-3.5 py-2.5 text-xs text-white/90 max-w-[85%] leading-relaxed">
                  {welcomeMessage || 'Hi! How can I help you today?'}
                </div>
                <div
                  className="ml-auto rounded-2xl rounded-tr-sm px-3.5 py-2 text-xs text-white max-w-[75%]"
                  style={{ backgroundColor: widgetColor }}
                >
                  Tell me about pricing
                </div>
              </div>

              <div className="border-t border-white/10 px-3 py-2.5 flex items-center justify-between text-[11px] text-white/40">
                <span>Type your message...</span>
                <span
                  className="rounded-lg px-2.5 py-1 text-white font-medium"
                  style={{ backgroundColor: widgetColor }}
                >
                  Send
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg"
              style={{ backgroundColor: widgetColor }}
            >
              <MessageSquare className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}