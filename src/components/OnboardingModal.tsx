import React, { useEffect, useState } from 'react';
import { Check, Layers, Sparkles, X } from 'lucide-react';
import { PERSONA_PRESETS } from '../data/initialData';
import { AppLang, DICTIONARY } from '../i18n/translations';
import { APP_NAME } from '../config/brand';

export type OnboardingStartMode = 'demo' | 'empty';

interface OnboardingModalProps {
  isOpen: boolean;
  initialName: string;
  initialPresetId: string;
  lang: AppLang;
  onComplete: (payload: {
    userName: string;
    presetId: string;
    startMode: OnboardingStartMode;
  }) => void;
  onSkip: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialName,
  initialPresetId,
  lang,
  onComplete,
  onSkip,
}) => {
  const t = DICTIONARY[lang].onboarding;
  const presetMeta = DICTIONARY[lang].customizer.presetMeta;
  const modulesCount = DICTIONARY[lang].customizer.modulesCount;

  const [nameInput, setNameInput] = useState(
    initialName === 'Anda' || initialName === 'You' ? '' : initialName
  );
  const [selectedPreset, setSelectedPreset] = useState(
    PERSONA_PRESETS.some((p) => p.id === initialPresetId) ? initialPresetId : 'seimbang'
  );
  const [startMode, setStartMode] = useState<OnboardingStartMode>('demo');

  useEffect(() => {
    if (isOpen) {
      setNameInput(initialName === 'Anda' || initialName === 'You' ? '' : initialName);
      setSelectedPreset(
        PERSONA_PRESETS.some((p) => p.id === initialPresetId) ? initialPresetId : 'seimbang'
      );
      setStartMode('demo');
    }
  }, [isOpen, initialName, initialPresetId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = nameInput.trim() || (lang === 'en' ? 'You' : 'Anda');
    onComplete({
      userName: cleanedName,
      presetId: selectedPreset,
      startMode,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-br from-[#2B492D] via-[#263F28] to-[#1E3120] text-[#F7F5EE] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E3C15A]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{APP_NAME}</span>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-white">{t.title}</h2>
            <p className="text-xs text-[#D5DDD0] leading-relaxed">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label={t.skipBtn}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Step 1: Display Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-name"
              className="block text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]"
            >
              {t.stepNameLabel}
            </label>
            <input
              id="onboarding-name"
              type="text"
              autoFocus
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={t.stepNamePh}
              className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] focus:outline-none focus:border-[#284B2A] dark:focus:border-[#C7A23A]"
            />
          </div>

          {/* Step 2: Starter Preset */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.stepPresetLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PERSONA_PRESETS.map((preset) => {
                const active = selectedPreset === preset.id;
                const localized = presetMeta[preset.id];
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPreset(preset.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#284B2A]/8 dark:bg-[#284B2A]/25 border-[#284B2A] dark:border-[#86C48B]'
                        : 'bg-[#FAF8F4] dark:bg-[#26221D] border-[#E6E1D6] dark:border-[#342F28] hover:border-[#C7A23A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                        {localized?.name ?? preset.name}
                      </span>
                      {active ? (
                        <span className="w-5 h-5 rounded-md bg-[#284B2A] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : (
                        <Layers className="w-3.5 h-3.5 text-[#8B8276] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#736B60] dark:text-[#A8A093] mt-1 line-clamp-2 leading-relaxed">
                      {localized?.summary ?? preset.summary}
                    </p>
                    <p className="text-[10px] font-medium text-[#8D6F1B] dark:text-[#E3C15A] mt-1.5 tabular-nums">
                      {modulesCount(preset.enabledModules.length)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Demo vs Empty Clean Start */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.stepDataLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'demo' as const, title: t.dataDemoTitle, sub: t.dataDemoSub },
                  { id: 'empty' as const, title: t.dataEmptyTitle, sub: t.dataEmptySub },
                ]
              ).map((option) => {
                const active = startMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setStartMode(option.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C7A23A]/15 border-[#C7A23A] dark:border-[#E3C15A]'
                        : 'bg-[#FAF8F4] dark:bg-[#26221D] border-[#E6E1D6] dark:border-[#342F28] hover:border-[#C7A23A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                        {option.title}
                      </span>
                      {active && (
                        <span className="w-5 h-5 rounded-md bg-[#C7A23A] text-[#1E1B18] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#736B60] dark:text-[#A8A093] mt-1 leading-relaxed">
                      {option.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF8F4] dark:bg-[#191613] border-t border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[40px] px-4 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
          >
            {t.skipBtn}
          </button>
          <button
            type="submit"
            className="min-h-[40px] px-5 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer"
          >
            {t.startBtn}
          </button>
        </div>
      </form>
    </div>
  );
};
