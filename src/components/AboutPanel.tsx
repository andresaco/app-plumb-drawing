import React, { useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useI18n } from '../i18n';

interface AboutPanelProps {
  onClose: () => void;
}

export const AboutPanel: React.FC<AboutPanelProps> = ({ onClose }) => {
  const { t } = useI18n();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#F6F6F4] dark:bg-[#0E0E10]">
      <div className="max-w-4xl mx-auto px-6 py-10 md:py-16 space-y-12">
        {/* Editorial Intro + Close Action */}
        <header className="space-y-4 border-b border-black/10 dark:border-white/10 pb-10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-[#6B6B73] dark:text-[#8E8E98]">
              <span>Plumb</span>
              <span aria-hidden="true">·</span>
              <span>{t.about.subtitle}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.about.closeAria}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-black/12 dark:border-white/12 text-xs font-medium text-[#3F3F46] dark:text-[#D4D4D8] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>{t.about.close}</span>
            </button>
          </div>

          <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight text-balance max-w-2xl">
            {t.about.headline}
          </h1>

          <p className="text-base md:text-lg text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed max-w-2xl">
            {t.about.intro}
          </p>
        </header>

        {/* Core Clarification: Observation over Exact Measurement */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 pb-10 border-b border-black/10 dark:border-white/10">
          <div className="md:col-span-4">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              {t.about.purposeHeading}
            </h2>
          </div>

          <div className="md:col-span-8 space-y-4 text-sm md:text-base text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
            <p>
              {t.about.purposeP1Before}
              <strong className="font-semibold text-[#141416] dark:text-white">
                {t.about.purposeP1Strong}
              </strong>
              {t.about.purposeP1After}
            </p>
            <p>{t.about.purposeP2}</p>
          </div>
        </section>

        {/* Four Simple Pillars */}
        <section className="space-y-6 pb-10 border-b border-black/10 dark:border-white/10">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            {t.about.toolsHeading}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                {t.about.pillar1Title}
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                {t.about.pillar1Body}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                {t.about.pillar2Title}
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                {t.about.pillar2Body}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                {t.about.pillar3Title}
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                {t.about.pillar3Body}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                {t.about.pillar4Title}
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                {t.about.pillar4Body}
              </p>
            </div>
          </div>
        </section>

        {/* Action Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#6B6B73] dark:text-[#8E8E98]">
            {t.about.privacyNote}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.about.backToCanvas}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
