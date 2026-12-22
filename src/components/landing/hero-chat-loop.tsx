'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Moon, Send, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

interface HeroChatLoopProps {
  onCreateBot: () => void;
}

function MascotAvatar({ size = 34, idPrefix = 'hc' }: { size?: number; idPrefix?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      width={size}
      height={size}
      className="shrink-0 rounded-xl shadow-md shadow-violet-600/30 ring-1 ring-white/20"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${idPrefix}-bg`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#141024" />
          <stop offset="1" stopColor="#08070C" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-neon`} x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#A855F7" />
          <stop offset="1" stopColor="#F472B6" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-visor`} x1="16" y1="24" x2="48" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6366F1" />
          <stop offset="0.55" stopColor="#E879F9" />
          <stop offset="1" stopColor="#F472B6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${idPrefix}-bg)`} />
      <path
        d="M19 13H45C50.5 13 54 16.5 54 22V37C54 42.5 50.5 46 45 46H43L46.5 54.5C46.9 55.4 45.9 56.2 45.1 55.6L34.5 46H19C13.5 46 10 42.5 10 37V22C10 16.5 13.5 13 19 13Z"
        stroke={`url(#${idPrefix}-neon)`}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path
        d="M23 13L26 22M41 13L38 22"
        stroke={`url(#${idPrefix}-neon)`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <rect
        x="16"
        y="21.5"
        width="32"
        height="13.5"
        rx="6.5"
        fill={`url(#${idPrefix}-visor)`}
        stroke={`url(#${idPrefix}-neon)`}
        strokeWidth="2.5"
      />
      <rect x="13" y="25.5" width="3.5" height="6" rx="1.75" fill="#7C3AED" />
      <rect x="47.5" y="25.5" width="3.5" height="6" rx="1.75" fill="#E879F9" />
      <path
        d="M26 39.2C28 41.8 36 41.8 38 39.2"
        stroke={`url(#${idPrefix}-neon)`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M47 37L48.4 41.2L52.5 42.6L48.4 44L47 48.2L45.6 44L41.5 42.6L45.6 41.2L47 37Z"
        fill="#FDF4FF"
      />
    </svg>
  );
}

/**
 * Steps:
 * 0: Clock 03:00 AM
 * 1: Guest asks about Friday availability
 * 2: Bot typing dots
 * 3: Bot replies with price & availability
 * 4: Guest leaves phone number
 * 5: Telegram alert arrives + CTA highlighted
 */
export default function HeroChatLoop({ onCreateBot }: HeroChatLoopProps) {
  const { language } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState<number>(prefersReducedMotion ? 5 : 0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStep(5);
      return;
    }

    setStep(0);
    const timers: ReturnType<typeof setTimeout>[] = [
      setTimeout(() => setStep(1), 500),
      setTimeout(() => setStep(2), 1600),
      setTimeout(() => setStep(3), 2900),
      setTimeout(() => setStep(4), 4500),
      setTimeout(() => setStep(5), 5700),
      setTimeout(() => setCycle((c) => c + 1), 10200),
    ];

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [cycle, prefersReducedMotion]);

  const copy =
    language === 'geo'
      ? {
          title: 'YourBot ასისტენტი',
          status: '24/7 ონლაინ',
          demoLabel: 'demo preview',
          guest1: 'პარასკევს თავისუფალი ნომერი გაქვთ?',
          bot1: 'დიახ! სტანდარტული ნომერი პარასკევს $120/ღამეა. დამიტოვეთ ნომერი და დაგიდასტურებთ.',
          guest2: '+995 599 •• •• 12 — კი, გთხოვთ!',
          tgTitle: 'ახალი ლიდი · Telegram',
          tgBody: 'პარასკევის ჯავშანი • +995 599 •• •• 12',
          tgTime: '2 წმ-ში',
          cta: 'შექმენი უფასო ბოტი',
          ctaSub: '1 ბოტი · 50 AI პასუხი თვეში',
          replay: 'თავიდან',
        }
      : {
          title: 'YourBot Assistant',
          status: '24/7 Online',
          demoLabel: 'demo preview',
          guest1: 'Is a room available Friday?',
          bot1: 'Yes! Standard Double is $120/night for Friday. Leave your number and I’ll hold your request.',
          guest2: '+1 (555) •••-4821 — yes please!',
          tgTitle: 'New Lead · Telegram Alert',
          tgBody: 'Friday inquiry • +1 (555) •••-4821',
          tgTime: 'in 2s',
          cta: 'Create Free Bot',
          ctaSub: '1 bot · 50 AI replies / month',
          replay: 'Replay',
        };

  return (
    <div className="relative w-full max-w-[440px] rounded-2xl p-[1px] bg-gradient-to-br from-violet-400/50 via-fuchsia-500/30 to-white/10 shadow-[0_24px_70px_-14px_rgba(139,92,246,0.55)]">
      <div className="relative rounded-2xl bg-[#0b0a12]/95 md:backdrop-blur-2xl overflow-hidden border border-white/5">
        {/* Ambient top glow */}
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-36 w-64 rounded-full bg-violet-600/25 blur-3xl" />

        {/* Header */}
        <div className="relative flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-gradient-to-r from-violet-600/15 via-fuchsia-600/10 to-transparent">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <MascotAvatar size={36} idPrefix="hc-hdr" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0b0a12]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white leading-tight">{copy.title}</p>
              <p className="text-[11px] text-emerald-300/90 mt-0.5">{copy.status}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 tabular-nums">
              <Moon className="h-3 w-3" />
              03:00 AM
            </span>
          </div>
        </div>

        {/* Tiny demo label row */}
        <div className="relative flex items-center justify-between px-4 pt-2.5 pb-1">
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-medium">
            {copy.demoLabel}
          </span>
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setCycle((c) => c + 1)}
              className="inline-flex items-center gap-1 text-[10px] text-white/45 hover:text-white/80 transition cursor-pointer"
              aria-label={copy.replay}
            >
              <RotateCcw className="h-2.5 w-2.5" />
              {copy.replay}
            </button>
          )}
        </div>

        {/* Chat Area (fixed min-height so zero layout shift!) */}
        <div className="relative px-4 pt-2 pb-3 min-h-[296px] flex flex-col gap-2.5 justify-start">
          <AnimatePresence mode="popLayout">
            {step >= 1 && (
              <motion.div
                key={`g1-${cycle}`}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex justify-end"
              >
                <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-2.5 text-[13px] leading-snug text-white shadow-md shadow-violet-600/25">
                  {copy.guest1}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key={`typing-${cycle}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex items-end gap-2 justify-start"
              >
                <MascotAvatar size={24} idPrefix="hc-typ" />
                <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-3.5 py-2.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-300 animate-bounce [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-300 animate-bounce [animation-delay:140ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-300 animate-bounce [animation-delay:280ms]" />
                </div>
              </motion.div>
            )}

            {step >= 3 && (
              <motion.div
                key={`b1-${cycle}`}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                className="flex items-end gap-2 justify-start"
              >
                <MascotAvatar size={24} idPrefix="hc-bot" />
                <div className="max-w-[82%] rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-[13px] leading-snug text-white/90">
                  {copy.bot1}
                </div>
              </motion.div>
            )}

            {step >= 4 && (
              <motion.div
                key={`g2-${cycle}`}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex justify-end"
              >
                <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-2.5 text-[13px] leading-snug text-white shadow-md shadow-violet-600/25">
                  {copy.guest2}
                </div>
              </motion.div>
            )}

            {step >= 5 && (
              <motion.div
                key={`tg-${cycle}`}
                initial={{ opacity: 0, y: 14, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="mt-1 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2.5 flex items-center gap-3 shadow-[0_0_24px_rgba(16,185,129,0.18)]"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <Send className="h-4 w-4 text-emerald-300" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-semibold text-emerald-200 flex items-center gap-1 truncate">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      {copy.tgTitle}
                    </p>
                    <span className="text-[10px] text-emerald-300/80 shrink-0">{copy.tgTime}</span>
                  </div>
                  <p className="text-[11px] text-white/75 truncate mt-0.5">{copy.tgBody}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer CTA */}
        <div className="relative px-4 py-3 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-white/70 truncate">{copy.ctaSub}</p>
          </div>
          <button
            type="button"
            onClick={onCreateBot}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-1.5 text-[12px] font-semibold text-white whitespace-nowrap shadow-md shadow-violet-600/30 transition hover:scale-[1.03] active:scale-95 cursor-pointer"
          >
            <span>{copy.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
