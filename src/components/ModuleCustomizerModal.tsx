import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Layers, LayoutGrid, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { ModuleConfig, ModuleId } from '../types/modules';
import { PERSONA_PRESETS } from '../data/initialData';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface ModuleCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  modules: ModuleConfig[];
  activePresetId: string;
  theme: 'light' | 'dark';
  lang: AppLang;
  onToggleTheme: (next: 'light' | 'dark') => void;
  onToggleLang: (next: AppLang) => void;
  onApplyPreset: (presetId: string) => void;
  onToggleModule: (id: ModuleId) => void;
  onMoveModule: (id: ModuleId, direction: 'up' | 'down') => void;
  onToggleCompact: (id: ModuleId) => void;
  onResetDefault: () => void;
}

export const ModuleCustomizerModal: React.FC<ModuleCustomizerModalProps> = ({
  isOpen,
  onClose,
  modules,
  activePresetId,
  theme,
  lang,
  onToggleTheme,
  onToggleLang,
  onApplyPreset,
  onToggleModule,
  onMoveModule,
  onToggleCompact,
  onResetDefault,
}) => {
  const t = DICTIONARY[lang].customizer;
  const [tab, setTab] = useState<'kustomisasi' | 'arsitektur'>('kustomisasi');

  if (!isOpen) return null;

  const sortedModules = [...modules].sort((a, b) => a.order - b.order);
  const activeCount = sortedModules.filter((m) => m.enabled).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-[#FAF8F4] dark:bg-[#191613] w-full sm:max-w-3xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-white dark:bg-[#1F1C18] border-b border-[#ECE7DD] dark:border-[#2F2B25] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] flex items-center justify-center shrink-0">
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6] truncate">
                {t.title}
              </h2>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                {t.activeSummary(activeCount, sortedModules.length)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.done}
            className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tab, Language, and Theme Switchers */}
        <div className="px-6 py-3 bg-white dark:bg-[#1F1C18] border-b border-[#ECE7DD] dark:border-[#2F2B25] flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
            <button
              type="button"
              onClick={() => setTab('kustomisasi')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'kustomisasi'
                  ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                  : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
              }`}
            >
              {t.tabCustomize}
            </button>
            <button
              type="button"
              onClick={() => setTab('arsitektur')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                tab === 'arsitektur'
                  ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                  : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.tabArchitecture}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
              <button
                type="button"
                onClick={() => onToggleLang('id')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  lang === 'id'
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093]'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093]'
                }`}
              >
                EN
              </button>
            </div>

            {/* Theme Switcher */}
            <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
              <button
                type="button"
                onClick={() => onToggleTheme('light')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-[#26211B] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.light}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleTheme('dark')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#1F1C18] text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.dark}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'kustomisasi' ? (
            <>
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                    {t.presetsHeading}
                  </h3>
                  <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.presetsSub}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PERSONA_PRESETS.map((preset) => {
                    const isSelected = activePresetId === preset.id;
                    const meta = t.presetMeta[preset.id] ?? {
                      name: preset.name,
                      audience: preset.audience,
                      summary: preset.summary,
                    };
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyPreset(preset.id)}
                        className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] border-[#26211B] dark:border-[#E7E1D6]'
                            : 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] border-[#E6E1D6] dark:border-[#2F2B25] hover:bg-[#F2EFE7] dark:hover:bg-[#26221D]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{meta.name}</span>
                          {isSelected && (
                            <Check className="w-4 h-4 text-[#E3C15A] dark:text-[#7A5E12] shrink-0" />
                          )}
                        </div>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            isSelected
                              ? 'text-[#D9B64E] dark:text-[#7A5E12]'
                              : 'text-[#736B60] dark:text-[#A8A093]'
                          }`}
                        >
                          {meta.audience} · {t.modulesCount(preset.enabledModules.length)}
                        </p>
                        <p
                          className={`text-xs mt-2 leading-relaxed ${
                            isSelected
                              ? 'text-[#DED8CE] dark:text-[#443D34]'
                              : 'text-[#5C544B] dark:text-[#B5ADA0]'
                          }`}
                        >
                          {meta.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                    {t.visibilityHeading}
                  </h3>
                  <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.visibilitySub}</p>
                </div>

                <div className="space-y-2.5">
                  {sortedModules.map((mod, idx) => {
                    const meta = t.moduleMeta[mod.id];
                    return (
                      <div
                        key={mod.id}
                        className={`p-4 rounded-2xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          mod.enabled
                            ? 'bg-white dark:bg-[#1F1C18] border-[#E6E1D6] dark:border-[#2F2B25]'
                            : 'bg-[#F2EFE7]/60 dark:bg-[#1C1915]/60 border-[#E6E1D6]/70 dark:border-[#2F2B25]/70 opacity-75'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: mod.accentHex }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                                {meta.title}
                              </p>
                              <span className="text-[11px] text-[#736B60] dark:text-[#A8A093] capitalize">
                                · {meta.category}
                              </span>
                            </div>
                            <p className="text-xs text-[#6D655A] dark:text-[#B5ADA0] mt-0.5 leading-relaxed">
                              {meta.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          {mod.id !== 'focus_hero' && mod.id !== 'shortcuts_grid' && (
                            <button
                              type="button"
                              onClick={() => onToggleCompact(mod.id)}
                              className="h-8 px-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-[11px] font-medium text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer whitespace-nowrap"
                            >
                              {mod.compact ? t.compact : t.wide}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveModule(mod.id, 'up')}
                            aria-label={meta.title}
                            className="w-8 h-8 rounded-lg bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === sortedModules.length - 1}
                            onClick={() => onMoveModule(mod.id, 'down')}
                            aria-label={meta.title}
                            className="w-8 h-8 rounded-lg bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={mod.enabled}
                            aria-label={meta.title}
                            onClick={() => onToggleModule(mod.id)}
                            className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                              mod.enabled ? 'bg-[#2A4D2E]' : 'bg-[#CFC8BA] dark:bg-[#4A443C]'
                            }`}
                          >
                            <span
                              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                                mod.enabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5">
              <div className="rounded-2xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 space-y-2">
                <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.archTitle}
                </h3>
                <p className="text-xs text-[#5C544B] dark:text-[#C9C1B4] leading-relaxed">
                  {t.archDesc}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {t.archLayers.map((layer, idx) => (
                  <div
                    key={layer.title}
                    className="rounded-2xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-4 space-y-1.5"
                  >
                    <p
                      className={`text-xs font-semibold ${
                        idx === 0
                          ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                          : 'text-[#8D6F1B] dark:text-[#E3C15A]'
                      }`}
                    >
                      {layer.title}
                    </p>
                    <p className="text-xs text-[#5C544B] dark:text-[#C9C1B4] leading-relaxed">
                      {layer.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-white dark:bg-[#1F1C18] border-t border-[#ECE7DD] dark:border-[#2F2B25] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onResetDefault}
            className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.resetDefault}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714] text-xs font-semibold cursor-pointer"
          >
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
};
