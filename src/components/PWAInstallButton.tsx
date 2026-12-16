import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useI18n } from '../i18n';

interface PWAInstallButtonProps {
  variant?: 'header' | 'panel';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useI18n();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    if (variant === 'panel') {
      return (
        <button
          type="button"
          onClick={install}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-black/12 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] text-[#141416] dark:text-[#CCFF00] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-black/[0.06] dark:hover:bg-white/[0.09] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.pwa.installApp}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={install}
        title={t.pwa.installApp}
        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-black/12 dark:border-white/15 text-xs font-medium text-[#141416] dark:text-[#F4F4F5] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{t.pwa.installShort}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        {variant === 'panel' ? (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-black/12 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] text-[#141416] dark:text-[#CCFF00] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-black/[0.06] dark:hover:bg-white/[0.09] transition-colors cursor-pointer"
          >
            <Share className="w-4 h-4 shrink-0" />
            <span>{t.pwa.installOnIOS}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            title={t.pwa.installOnIOS}
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-black/12 dark:border-white/15 text-xs font-medium text-[#141416] dark:text-[#F4F4F5] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.pwa.installShort}</span>
          </button>
        )}

        {showIOSGuide && (
          <div
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#16161A] border border-black/10 dark:border-white/10 p-6 shadow-2xl text-[#141416] dark:text-[#F4F4F5] space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-base font-semibold tracking-tight">
                  {t.pwa.iosModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.pwa.close}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B6B73] dark:text-[#A1A1AA] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                <p>
                  {t.pwa.iosStep1Before}
                  <strong className="font-semibold text-[#141416] dark:text-white">
                    {t.pwa.iosStep1Strong}
                  </strong>
                  {t.pwa.iosStep1After}
                </p>
                <p>
                  {t.pwa.iosStep2Before}
                  <strong className="font-semibold text-[#141416] dark:text-white">
                    {t.pwa.iosStep2Strong}
                  </strong>
                  {t.pwa.iosStep2After}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                {t.pwa.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
