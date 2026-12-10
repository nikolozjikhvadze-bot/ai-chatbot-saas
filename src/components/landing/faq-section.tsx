'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Sparkles, MessageCircle } from 'lucide-react';
import { useTranslation } from '@/context/LanguageContext';

export default function FAQSection() {
  const { t, language } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqList = [
    { q: t('faqQ1'), a: t('faqA1') },
    { q: t('faqQ2'), a: t('faqA2') },
    { q: t('faqQ3'), a: t('faqA3') },
    { q: t('faqQ4'), a: t('faqA4') },
    { q: t('faqQ5'), a: t('faqA5') },
  ];

  return (
    <section
      className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-white"
      id="faq"
    >
      {/* Ambient Glow (Desktop only) */}
      <div className="pointer-events-none hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[520px] rounded-full bg-violet-600/10 blur-[130px]" />

      {/* სათაურის ბლოკი */}
      <div className="relative z-10 text-center mb-12 sm:mb-14">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-xs font-medium text-violet-300 mb-4">
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
          <span>FAQ</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-white to-white/65 bg-clip-text text-transparent mb-3">
          {t('faqTitle')}
        </h2>
        <p className="text-white/60 text-sm sm:text-base max-w-xl mx-auto">
          {t('faqSubtitle')}
        </p>
      </div>

      {/* აკორდეონის კითხვა-პასუხები */}
      <div className="relative z-10 space-y-3.5">
        {faqList.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className={`relative rounded-2xl border transition-all duration-300 overflow-hidden md:backdrop-blur-xl ${
                isOpen
                  ? 'bg-[#12101d] border-violet-500/45 shadow-[0_14px_35px_-12px_rgba(139,92,246,0.3)]'
                  : 'bg-[#0e0c18] border-white/10 hover:border-violet-400/30 hover:bg-[#12101d]'
              }`}
            >
              {/* Top hairline highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-60" />

              <button
                type="button"
                onClick={() => toggleFAQ(index)}
                className="w-full py-4 px-5 sm:py-5 sm:px-6 text-left flex justify-between items-center gap-4 group cursor-pointer focus:outline-none"
              >
                <span className="text-sm sm:text-base font-semibold text-white/90 group-hover:text-white transition-colors">
                  {item.q}
                </span>
                <div
                  className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isOpen
                      ? 'rotate-180 bg-violet-500/20 border-violet-400/50 text-violet-300'
                      : 'bg-white/[0.04] border-white/10 text-white/50 group-hover:text-white group-hover:border-white/25'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-white/70 text-xs sm:text-sm leading-relaxed border-t border-white/10 pt-4">
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Bottom Helper Pill */}
      <div className="relative z-10 mt-8 text-center">
        <a
          href="#contact"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0e0c18] px-4 py-2 text-xs text-white/65 hover:text-white hover:border-violet-400/35 transition"
        >
          <MessageCircle className="h-3.5 w-3.5 text-violet-400" />
          <span>
            {language === 'geo'
              ? 'კიდევ გაქვს კითხვა? მოგვწერე აქ →'
              : 'Still have questions? Get in touch →'}
          </span>
        </a>
      </div>
    </section>
  );
}