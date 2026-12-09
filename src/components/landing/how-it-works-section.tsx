'use client';

import { motion, type Variants } from 'framer-motion';
import {
  Globe2,
  FileUp,
  Webhook,
  MessagesSquare,
  Share2,
  Send,
  CalendarCheck2,
  Users,
  Headset,
  ArrowRight,
  PlayCircle,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

interface Chip {
  labelKey: string;
  icon: LucideIcon;
}

interface Step {
  index: string;
  titleKey: string;
  descKey: string;
  icon: LucideIcon;
  chips: Chip[];
}

const steps: Step[] = [
  {
    index: '01',
    titleKey: 'howStep1Title',
    descKey: 'howStep1Desc',
    icon: Globe2,
    chips: [
      { labelKey: 'howChip1_1', icon: Globe2 },
      { labelKey: 'howChip1_2', icon: FileUp },
    ],
  },
  {
    index: '02',
    titleKey: 'howStep2Title',
    descKey: 'howStep2Desc',
    icon: Webhook,
    chips: [
      { labelKey: 'howChip2_1', icon: MessagesSquare },
      { labelKey: 'howChip2_2', icon: Share2 },
      { labelKey: 'howChip2_3', icon: Send },
    ],
  },
  {
    index: '03',
    titleKey: 'howStep3Title',
    descKey: 'howStep3Desc',
    icon: CalendarCheck2,
    chips: [
      { labelKey: 'howChip3_1', icon: CalendarCheck2 },
      { labelKey: 'howChip3_2', icon: Users },
      { labelKey: 'howChip3_3', icon: Headset },
    ],
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.05,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function HowItWorksSection() {
  const { t } = useTranslation();

  return (
    <section id="how-it-works" className="relative z-10 bg-transparent py-20 sm:py-28 px-4 sm:px-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-10 h-[320px] sm:h-[460px] w-full max-w-[820px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute bottom-20 right-0 h-[280px] w-[360px] rounded-full bg-fuchsia-500/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="mb-3 inline-block rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-wider text-violet-300">
            Workflow
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
            {t('howTitlePrefix' as any)}{' '}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              YourBot
            </span>{' '}
            {t('howTitleSuffix' as any)}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">
            {t('howSubtitle' as any)}
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="relative mt-10 grid grid-cols-1 gap-6 md:mt-14 md:grid-cols-3"
        >
          <div className="pointer-events-none absolute left-10 right-10 top-10 hidden h-px md:block">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/40 via-fuchsia-500/40 to-blue-500/40" />
          </div>

          {steps.map((step) => {
            const StepIcon = step.icon;
            return (
              <motion.div
                key={step.index}
                variants={cardVariants}
                className="group relative"
              >
                <div className="relative z-10 mb-7 hidden md:block">
                  <div className="flex h-20 w-20 items-center justify-center">
                    <div className="absolute h-20 w-20 rounded-full bg-violet-500/15 blur-xl transition-opacity duration-300 group-hover:bg-fuchsia-500/30" />
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-[#0e0c18]/95 ring-1 ring-white/5 shadow-[0_0_25px_rgba(139,92,246,0.2)] transition-all duration-300 group-hover:scale-110 group-hover:border-violet-400/50">
                      <StepIcon className="h-6 w-6 text-violet-300 transition-colors duration-300 group-hover:text-fuchsia-300" />
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c18]/85 p-5 sm:p-7 backdrop-blur-xl transition-all duration-300 group-hover:-translate-y-1 group-hover:border-violet-400/40 group-hover:bg-[#141122]/90 group-hover:shadow-[0_16px_40px_-12px_rgba(139,92,246,0.3)]">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60 group-hover:opacity-100 transition" />

                  <div className="mb-3 flex items-center gap-3 md:hidden">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0d0c14]/90">
                      <StepIcon className="h-5 w-5 text-violet-300" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-violet-300/80">
                      STEP {step.index}
                    </span>
                  </div>

                  <span className="hidden font-mono text-xs font-semibold tracking-wider text-violet-300/80 md:inline-block rounded-full bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 mb-2">
                    STEP {step.index}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-white sm:text-lg tracking-tight">
                    {t(step.titleKey as any)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/60 sm:text-sm">
                    {t(step.descKey as any)}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5 sm:gap-2">
                    {step.chips.map((chip) => {
                      const ChipIcon = chip.icon;
                      return (
                        <span
                          key={chip.labelKey}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/70 sm:text-xs transition group-hover:border-violet-400/25"
                        >
                          <ChipIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-violet-300" />
                          {t(chip.labelKey as any)}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {step.index !== '03' && (
                  <div className="mt-4 flex justify-center md:hidden">
                    <ArrowRight className="h-4 w-4 rotate-90 text-white/20" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Video Tutorial Section */}
        <div id="tutorial" className="relative z-10 mx-auto max-w-5xl pt-20">
          <div className="relative">
            <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-violet-600/15 blur-3xl" />
            <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-violet-500/35 via-fuchsia-500/20 to-white/10 shadow-2xl">
              <div className="rounded-3xl bg-[#0b0a12]/90 p-5 sm:p-8 backdrop-blur-2xl">
                <div className="flex flex-col items-center text-center mb-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300 mb-3">
                    <PlayCircle className="h-3.5 w-3.5" />
                    Video Tutorial
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Watch How to Launch Your AI Bot in 60 Seconds
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-white/60 max-w-xl">
                    Step-by-step walkthrough: create your bot, customize the design, and embed it on your website or mobile app.
                  </p>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/90 shadow-2xl">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-white/[0.03]">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                    </div>
                    <span className="text-[11px] font-mono text-white/40">
                      yourbot.site • 60s Quickstart
                    </span>
                    <div className="w-10" />
                  </div>
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full aspect-video object-contain"
                    src="/tutorial.mp4"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}