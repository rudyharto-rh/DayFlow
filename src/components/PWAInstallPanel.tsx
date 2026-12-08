import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Monitor,
  Package,
  Share,
  Smartphone,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { AppLang, DICTIONARY } from '../i18n/translations';
import { PWAInstallState } from '../hooks/usePWAInstall';

interface PWAInstallSectionProps {
  lang: AppLang;
  pwa: PWAInstallState;
  isOnline: boolean;
  isOfflineReady: boolean;
}

export const PWAInstallSection: React.FC<PWAInstallSectionProps> = ({
  lang,
  pwa,
  isOnline,
  isOfflineReady,
}) => {
  const t = DICTIONARY[lang].pwa;
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  return (
    <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#284B2A]/15 text-[#284B2A] dark:text-[#86C48B] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.sectionTitle}
            </h3>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5 leading-relaxed">
              {t.sectionSub}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5C544B] dark:text-[#C9C1B4] shrink-0">
          {isOnline ? (
            <Wifi className="w-3.5 h-3.5 text-[#2A4D2E] dark:text-[#86C48B]" aria-hidden="true" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-[#B36352] dark:text-[#E3907E]" aria-hidden="true" />
          )}
          <span>{isOnline ? t.onlineLabel : t.offlineLabel}</span>
        </div>
      </div>

      {/* Primary Install / Installed Status Box */}
      {pwa.isInstalled ? (
        <div className="rounded-2xl bg-[#284B2A]/8 dark:bg-[#284B2A]/20 border border-[#284B2A]/25 p-4 flex items-start gap-3">
          <CheckCircle2
            className="w-5 h-5 text-[#284B2A] dark:text-[#86C48B] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.installedBadge}
            </p>
            <p className="text-xs text-[#5C544B] dark:text-[#C9C1B4] leading-relaxed">
              {t.installedDesc}
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.installPromptTitle}
            </p>
            <p className="text-[11px] text-[#736B60] dark:text-[#A8A093] leading-relaxed">
              {t.installPromptDesc}
            </p>
          </div>

          {pwa.isInstallable ? (
            <button
              type="button"
              onClick={() => void pwa.install()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#284B2A] hover:bg-[#1F3C21] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t.installBtn}</span>
            </button>
          ) : pwa.isIOS ? (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Share className="w-4 h-4" aria-hidden="true" />
              <span>{t.iosBtn}</span>
            </button>
          ) : null}
        </div>
      )}

      {/* Platform Guides Grid (Android Chrome + Web Desktop / Native APK Ready) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            <Smartphone className="w-4 h-4 text-[#284B2A] dark:text-[#86C48B]" aria-hidden="true" />
            <span>{t.androidGuideTitle}</span>
          </div>
          <ol className="space-y-1.5 text-[11px] text-[#5C544B] dark:text-[#C9C1B4] list-decimal list-inside leading-relaxed">
            {t.androidSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              <Monitor className="w-4 h-4 text-[#56858C] dark:text-[#7BB0B8]" aria-hidden="true" />
              <span>{t.webDesktopTitle}</span>
            </div>
            <p className="text-[11px] text-[#5C544B] dark:text-[#C9C1B4] leading-relaxed">
              {t.webDesktopDesc}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              <Package className="w-4 h-4 text-[#C7A23A]" aria-hidden="true" />
              <span>{t.apkNoteTitle}</span>
            </div>
            <p className="text-[11px] text-[#5C544B] dark:text-[#C9C1B4] leading-relaxed">
              {t.apkNoteDesc}
            </p>
          </div>
        </div>
      </div>

      {isOfflineReady && (
        <p className="text-[11px] text-[#2A4D2E] dark:text-[#86C48B] font-medium flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.cacheReady}</span>
        </p>
      )}

      {/* iOS Safari Install Instructions Modal */}
      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.iosTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full max-w-md rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#C7A23A]/15 text-[#8D6F1B] dark:text-[#E3C15A] flex items-center justify-center">
                  <Share className="w-4 h-4" aria-hidden="true" />
                </div>
                <h4 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.iosTitle}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label={t.closeBtn}
                className="w-8 h-8 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#736B60] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5 text-xs text-[#5C544B] dark:text-[#C9C1B4] list-decimal list-inside leading-relaxed">
              {t.iosSteps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-semibold cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

interface PWAHomePromptProps {
  lang: AppLang;
  pwa: PWAInstallState;
}

export const PWAHomeInstallBanner: React.FC<PWAHomePromptProps> = ({ lang, pwa }) => {
  const t = DICTIONARY[lang].pwa;
  const [dismissed, setDismissed] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (dismissed || pwa.isInstalled || (!pwa.isInstallable && !pwa.isIOS)) {
    return null;
  }

  return (
    <>
      <div className="rounded-3xl bg-[#EBF2EC] dark:bg-[#1B2A1E] border border-[#284B2A]/25 dark:border-[#3D6A42]/40 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#284B2A] text-white flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.homePromptTitle}
            </p>
            <p className="text-xs text-[#5C544B] dark:text-[#C9C1B4]">{t.homePromptDesc}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (pwa.isInstallable) {
                void pwa.install();
              } else {
                setShowIOSModal(true);
              }
            }}
            className="min-h-[38px] px-4 py-2 rounded-xl bg-[#284B2A] hover:bg-[#1F3C21] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {pwa.isInstallable ? (
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Share className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{t.homePromptBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showIOSModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.iosTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full max-w-md rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.iosTitle}
              </h4>
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                aria-label={t.closeBtn}
                className="w-8 h-8 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#736B60] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2 text-xs text-[#5C544B] dark:text-[#C9C1B4] list-decimal list-inside leading-relaxed">
              {t.iosSteps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-semibold cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
