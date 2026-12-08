import React from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  CheckSquare,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Link2,
  Plus,
  Repeat,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  FinanceMenuSection,
  FinanceState,
  HabitItem,
  LinkItem,
  ModuleConfig,
  NavTab,
  NoteItem,
  ScheduleEvent,
  TaskItem,
} from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { diffDaysIso, formatShortDateLabel } from '../utils/date';
import { isSafeHttpUrl } from '../utils/security';
import { AppLang, DICTIONARY } from '../i18n/translations';
import { FocusHeroModule } from './FocusHeroModule';
import { CalendarScheduleView } from './CalendarScheduleView';
import { FinanceModule } from './FinanceModule';
import { PWAInstallState } from '../hooks/usePWAInstall';
import { PWAHomeInstallBanner } from './PWAInstallPanel';

interface HomeModulesGridProps {
  userName: string;
  lang: AppLang;
  modules: ModuleConfig[];
  tasks: TaskItem[];
  events: ScheduleEvent[];
  notes: NoteItem[];
  habits: HabitItem[];
  links: LinkItem[];
  finance: FinanceState;
  dismissedBanner: boolean;
  onDismissBanner: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onOpenCustomizer: () => void;
  onToggleTask: (id: string) => void;
  onToggleEvent: (id: string) => void;
  onUpdateEvent?: (ev: ScheduleEvent) => void;
  onDeleteEvent?: (id: string) => void;
  onToggleHabit: (id: string) => void;
  onToggleFinanceHide: () => void;
  onOpenFinanceSection: (section: FinanceMenuSection) => void;
  onOpenQuickCapture: (
    presetType?: 'tugas' | 'jadwal' | 'catatan' | 'keuangan' | 'tautan',
    date?: string
  ) => void;
  onOpenSearch?: () => void;
  pwa: PWAInstallState;
}

export const HomeModulesGrid: React.FC<HomeModulesGridProps> = ({
  userName,
  lang,
  modules,
  tasks,
  events,
  notes,
  habits,
  links,
  finance,
  dismissedBanner,
  onDismissBanner,
  onNavigateTab,
  onOpenCustomizer,
  onToggleTask,
  onToggleEvent,
  onUpdateEvent,
  onDeleteEvent,
  onToggleHabit,
  onToggleFinanceHide,
  onOpenFinanceSection,
  onOpenQuickCapture,
  onOpenSearch,
  pwa,
}) => {
  const dict = DICTIONARY[lang];
  const activeModules = modules.filter((m) => m.enabled).sort((a, b) => a.order - b.order);

  const todayTasks = tasks.filter((item) => item.dueDate === TODAY_ISO);
  const completedToday = todayTasks.filter((item) => item.completed).length;
  const upcomingTasks = tasks.filter((item) => !item.completed && item.dueDate > TODAY_ISO);

  const daysDiffLabel = (iso: string) => {
    const diff = diffDaysIso(iso, TODAY_ISO);
    if (diff === 1) return dict.homeCards.tomorrow;
    if (diff > 1) return dict.homeCards.daysLeft(diff);
    return formatShortDateLabel(iso, lang);
  };

  const renderModule = (mod: ModuleConfig) => {
    switch (mod.id) {
      case 'focus_hero':
        return (
          <div key={mod.id} className="lg:col-span-12">
            <FocusHeroModule
              userName={userName}
              tasks={tasks}
              events={events}
              lang={lang}
              compact={mod.compact}
              onOpenSchedule={() => onNavigateTab('jadwal')}
            />
          </div>
        );

      case 'shortcuts_grid': {
        const sc = dict.shortcuts;
        const shortcutItems = [
          { label: sc.tasksFocus, icon: CheckSquare, bg: '#C7A23A', onClick: () => onNavigateTab('tugas') },
          { label: sc.calendar, icon: Calendar, bg: '#56858C', onClick: () => onNavigateTab('jadwal') },
          { label: sc.notes, icon: BookOpen, bg: '#A56272', onClick: () => onNavigateTab('catatan') },
          { label: sc.finance, icon: Wallet, bg: '#284B2A', onClick: () => onOpenFinanceSection('ringkasan') },
          { label: sc.routines, icon: Repeat, bg: '#B36352', onClick: () => onNavigateTab('tugas') },
          { label: sc.habits, icon: Flame, bg: '#6B7CA4', onClick: () => onNavigateTab('tugas') },
          { label: sc.links, icon: Link2, bg: '#3B6340', onClick: () => onNavigateTab('catatan') },
          { label: sc.modules, icon: SlidersHorizontal, bg: '#7A7265', onClick: onOpenCustomizer },
        ];

        return (
          <section
            key={mod.id}
            aria-label={sc.title}
            className="lg:col-span-12 rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {sc.title}
              </h3>
              <button
                type="button"
                onClick={onOpenCustomizer}
                className="text-xs font-medium text-[#736B60] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{sc.customize}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
              {shortcutItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="flex flex-col items-center gap-2 p-2 rounded-2xl hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] transition-colors cursor-pointer group"
                  >
                    <span
                      className="w-12 h-12 rounded-2xl text-white flex items-center justify-center transition-transform group-hover:-translate-y-0.5"
                      style={{ backgroundColor: item.bg }}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium text-[#3B342C] dark:text-[#DDD6CA] text-center leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      }

      case 'agenda_today':
        return (
          <section
            key={mod.id}
            aria-label={dict.homeCards.agendaTitle}
            className={`${
              mod.compact ? 'lg:col-span-4' : 'lg:col-span-6'
            } rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 flex flex-col justify-between gap-4`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                    {dict.homeCards.agendaTitle}
                  </h3>
                  <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                    {dict.homeCards.doneCount(completedToday, todayTasks.length)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuickCapture('tugas', TODAY_ISO)}
                  aria-label={dict.homeCards.agendaTitle}
                  className="w-9 h-9 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] flex items-center justify-center text-[#26211B] dark:text-[#F3EFE6] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {todayTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="w-full text-left p-3 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#F2EFE7] dark:hover:bg-[#2D2822] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          task.completed
                            ? 'bg-[#2A4D2E] border-[#2A4D2E] text-white'
                            : 'border-[#CFC8BA] dark:border-[#4A443C] bg-white dark:bg-[#1F1C18]'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span
                        className={`text-sm font-medium truncate ${
                          task.completed
                            ? 'line-through text-[#8B8276] dark:text-[#787166]'
                            : 'text-[#26211B] dark:text-[#F3EFE6]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    <span className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums shrink-0">
                      {task.dueTime ?? task.project}
                    </span>
                  </button>
                ))}
                {todayTasks.length === 0 && (
                  <p className="py-4 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                    {dict.homeCards.emptyToday}
                  </p>
                )}
                {todayTasks.length > 0 && completedToday === todayTasks.length && (
                  <div className="p-3 rounded-2xl bg-[#284B2A]/10 dark:bg-[#284B2A]/25 border border-[#284B2A]/25 text-xs font-medium text-[#2A4D2E] dark:text-[#86C48B] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{dict.homeCards.allTodayDone}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('tugas')}
              className="w-full py-2.5 rounded-xl bg-[#EFECE3] dark:bg-[#2A2620] hover:bg-[#E5E0D4] dark:hover:bg-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] transition-colors cursor-pointer"
            >
              {dict.homeCards.manageTasks}
            </button>
          </section>
        );

      case 'upcoming_deadlines':
        return (
          <section
            key={mod.id}
            aria-label={dict.homeCards.upcomingTitle}
            className={`${
              mod.compact ? 'lg:col-span-4' : 'lg:col-span-6'
            } rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 flex flex-col justify-between gap-4`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                    {dict.homeCards.upcomingTitle}
                  </h3>
                  <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                    {dict.homeCards.upcomingSub}
                  </p>
                </div>
                <Clock className="w-4 h-4 text-[#877E72] dark:text-[#9A9286]" aria-hidden="true" />
              </div>

              <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
                {upcomingTasks.slice(0, mod.compact ? 2 : 4).map((task) => (
                  <div
                    key={task.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#C7A23A]/15 text-[#8D6F1B] dark:text-[#E3C15A] flex items-center justify-center shrink-0">
                        <Repeat className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-[#736B60] dark:text-[#A8A093] truncate">
                          {task.project} · {task.routineInterval ?? task.dueDate}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#8D6F1B] dark:text-[#E3C15A] tabular-nums shrink-0">
                      {daysDiffLabel(task.dueDate)}
                    </span>
                  </div>
                ))}
                {upcomingTasks.length === 0 && (
                  <p className="py-4 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                    {dict.homeCards.emptyUpcoming}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('tugas')}
              className="w-full py-2.5 rounded-xl bg-[#EFECE3] dark:bg-[#2A2620] hover:bg-[#E5E0D4] dark:hover:bg-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] transition-colors cursor-pointer"
            >
              {dict.homeCards.viewRoutines(upcomingTasks.length)}
            </button>
          </section>
        );

      case 'mini_calendar':
        return (
          <div key={mod.id} className={mod.compact ? 'lg:col-span-6' : 'lg:col-span-12'}>
            <CalendarScheduleView
              events={events}
              tasks={tasks}
              lang={lang}
              onToggleEvent={onToggleEvent}
              onToggleTask={onToggleTask}
              onAddQuickEvent={(date) => onOpenQuickCapture('jadwal', date)}
              onUpdateEvent={onUpdateEvent}
              onDeleteEvent={onDeleteEvent}
              embedded
              compact={mod.compact}
            />
          </div>
        );

      case 'habits_goals':
        return (
          <section
            key={mod.id}
            aria-label={dict.homeCards.habitsTitle}
            className={`${
              mod.compact ? 'lg:col-span-4' : 'lg:col-span-6'
            } rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {dict.homeCards.habitsTitle}
                </h3>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                  {dict.homeCards.habitsSub}
                </p>
              </div>
              <Flame className="w-4 h-4 text-[#6B7CA4]" aria-hidden="true" />
            </div>
            <div className="space-y-3">
              {habits.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onToggleHabit(h.id)}
                  className="w-full text-left p-3 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#F2EFE7] dark:hover:bg-[#2D2822] transition-colors space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          h.completedToday
                            ? 'bg-[#2A4D2E] border-[#2A4D2E] text-white'
                            : 'border-[#CFC8BA] dark:border-[#4A443C] bg-white dark:bg-[#1F1C18]'
                        }`}
                      >
                        {h.completedToday && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                        {h.title}
                      </span>
                    </div>
                    <span className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums shrink-0">
                      {h.streakDays} {dict.homeCards.daysUnit}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E6E1D6] dark:bg-[#36312A] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#6B7CA4]"
                      style={{ width: `${h.progressPercent}%` }}
                    />
                  </div>
                </button>
              ))}
              {habits.length === 0 && (
                <p className="py-4 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                  {dict.homeCards.emptyHabits}
                </p>
              )}
            </div>
          </section>
        );

      case 'notes_journal':
        return (
          <section
            key={mod.id}
            aria-label={dict.homeCards.notesTitle}
            className={`${
              mod.compact ? 'lg:col-span-4' : 'lg:col-span-6'
            } rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 flex flex-col justify-between gap-4`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                    {dict.homeCards.notesTitle}
                  </h3>
                  <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                    {dict.homeCards.notesSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuickCapture('catatan')}
                  aria-label={dict.homeCards.notesTitle}
                  className="w-9 h-9 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] flex items-center justify-center text-[#26211B] dark:text-[#F3EFE6] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {notes.slice(0, mod.compact ? 2 : 3).map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => onNavigateTab('catatan')}
                    className="w-full text-left p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#F2EFE7] dark:hover:bg-[#2D2822] transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6] line-clamp-1">
                      {note.title}
                    </p>
                    <p className="text-xs text-[#6D655A] dark:text-[#B5ADA0] line-clamp-2 mt-1 leading-relaxed">
                      {note.content}
                    </p>
                    <p className="text-[11px] text-[#877E72] dark:text-[#9A9286] mt-1.5">
                      {note.folder} · {note.updatedAt}
                    </p>
                  </button>
                ))}
                {notes.length === 0 && (
                  <p className="py-4 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                    {dict.homeCards.emptyNotes}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('catatan')}
              className="w-full py-2.5 rounded-xl bg-[#EFECE3] dark:bg-[#2A2620] hover:bg-[#E5E0D4] dark:hover:bg-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] transition-colors cursor-pointer"
            >
              {dict.homeCards.openNotes}
            </button>
          </section>
        );

      case 'important_links':
        return (
          <section
            key={mod.id}
            aria-label={dict.homeCards.linksTitle}
            className={`${
              mod.compact ? 'lg:col-span-4' : 'lg:col-span-6'
            } rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-3`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {dict.homeCards.linksTitle}
                </h3>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                  {dict.homeCards.linksSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenQuickCapture('tautan')}
                aria-label={dict.homeCards.linksTitle}
                className="w-9 h-9 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] flex items-center justify-center text-[#26211B] dark:text-[#F3EFE6] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
              {links.map((item) => {
                const safeUrl = isSafeHttpUrl(item.url) ? item.url : '#';
                return (
                  <a
                    key={item.id}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6] group-hover:underline truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#736B60] dark:text-[#A8A093] truncate">
                        {item.folder}
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#877E72] shrink-0" aria-hidden="true" />
                  </a>
                );
              })}
              {links.length === 0 && (
                <p className="py-4 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                  {dict.homeCards.emptyLinks}
                </p>
              )}
            </div>
          </section>
        );

      case 'finance_overview':
        return (
          <div key={mod.id} className={mod.compact ? 'lg:col-span-6' : 'lg:col-span-12'}>
            <FinanceModule
              finance={finance}
              lang={lang}
              compact={mod.compact}
              onToggleHide={onToggleFinanceHide}
              onOpenFinanceSection={onOpenFinanceSection}
              onOpenCustomizer={onOpenCustomizer}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <PWAHomeInstallBanner lang={lang} pwa={pwa} />

      {onOpenSearch && (
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full h-11 px-4 rounded-2xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] hover:border-[#C7A23A] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5 text-xs text-[#736B60] dark:text-[#A8A093] min-w-0">
            <Search className="w-4 h-4 text-[#877E72] shrink-0" aria-hidden="true" />
            <span className="truncate">{dict.homeCards.quickSearchPlaceholder}</span>
          </span>
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-[#F2EFE7] dark:bg-[#2A2620] border border-[#E6E1D6] dark:border-[#342F28] text-[10px] font-mono font-medium text-[#5C544B] dark:text-[#C9C1B4] shrink-0">
            Ctrl K
          </kbd>
        </button>
      )}

      {!dismissedBanner && (
        <div className="rounded-3xl bg-[#F4EEDB] dark:bg-[#2A2417] border border-dashed border-[#C7A23A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {dict.banner.title}
            </h2>
            <p className="text-xs text-[#5C544B] dark:text-[#CCC2B2] leading-relaxed">
              {dict.banner.desc}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCustomizer}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714] text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              {dict.banner.cta}
            </button>
            <button
              type="button"
              onClick={onDismissBanner}
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#CCC2B2] hover:bg-[#EAE2CC] dark:hover:bg-[#383020] cursor-pointer whitespace-nowrap shrink-0"
            >
              {dict.banner.dismiss}
            </button>
          </div>
        </div>
      )}

      {activeModules.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {activeModules.map((mod) => renderModule(mod))}
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-10 text-center space-y-3">
          <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            {dict.emptyHome.title}
          </h3>
          <p className="text-sm text-[#736B60] dark:text-[#A8A093]">{dict.emptyHome.desc}</p>
          <button
            type="button"
            onClick={onOpenCustomizer}
            className="px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-medium cursor-pointer"
          >
            {dict.emptyHome.cta}
          </button>
        </div>
      )}
    </div>
  );
};
