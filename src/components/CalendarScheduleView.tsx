import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { EventCategory, ScheduleEvent, TaskItem } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import {
  formatDayTitle,
  formatMonthYear,
  formatShortDateLabel,
  getMonthGrid,
  getShortMonthName,
  parseIsoParts,
  toIsoDate,
} from '../utils/date';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface CalendarScheduleViewProps {
  events: ScheduleEvent[];
  tasks: TaskItem[];
  lang: AppLang;
  onToggleEvent: (id: string) => void;
  onToggleTask?: (id: string) => void;
  onAddQuickEvent: (date: string) => void;
  onUpdateEvent?: (event: ScheduleEvent) => void;
  onDeleteEvent?: (id: string) => void;
  embedded?: boolean;
  compact?: boolean;
}

const CATEGORY_COLOR: Record<EventCategory, string> = {
  kerja: '#56858C',
  rutin: '#C7A23A',
  pribadi: '#A56272',
};

export const CalendarScheduleView: React.FC<CalendarScheduleViewProps> = ({
  events,
  tasks,
  lang,
  onToggleEvent,
  onToggleTask,
  onAddQuickEvent,
  onUpdateEvent,
  onDeleteEvent,
  embedded = false,
  compact = false,
}) => {
  const t = DICTIONARY[lang].calendar;
  const todayParts = parseIsoParts(TODAY_ISO);

  const [viewYear, setViewYear] = useState<number>(todayParts.year);
  const [viewMonth, setViewMonth] = useState<number>(todayParts.month);
  const [selectedIso, setSelectedIso] = useState<string>(TODAY_ISO);
  const [categoryFilter, setCategoryFilter] = useState<'semua' | EventCategory>('semua');
  const [viewMode, setViewMode] = useState<'hari' | 'bulan'>('hari');

  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [editCategory, setEditCategory] = useState<EventCategory>('kerja');
  const [editLocation, setEditLocation] = useState('');

  const monthPrefix = `${viewYear}-${String(viewMonth).padStart(2, '0')}`;
  const monthYearLabel = formatMonthYear(viewYear, viewMonth, lang);

  const shiftMonth = (delta: number) => {
    const dt = new Date(viewYear, viewMonth - 1 + delta, 1);
    const nextY = dt.getFullYear();
    const nextM = dt.getMonth() + 1;
    setViewYear(nextY);
    setViewMonth(nextM);
    if (nextY === todayParts.year && nextM === todayParts.month) {
      setSelectedIso(TODAY_ISO);
    } else {
      setSelectedIso(toIsoDate(nextY, nextM, 1));
    }
  };

  const jumpToToday = () => {
    setViewYear(todayParts.year);
    setViewMonth(todayParts.month);
    setSelectedIso(TODAY_ISO);
  };

  const filteredEvents = useMemo(() => {
    return events.filter((ev) =>
      categoryFilter === 'semua' ? true : ev.category === categoryFilter
    );
  }, [events, categoryFilter]);

  const monthEvents = useMemo(() => {
    return filteredEvents
      .filter((ev) => ev.date.startsWith(monthPrefix))
      .sort((a, b) => (a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date)));
  }, [filteredEvents, monthPrefix]);

  const eventsByIso = useMemo(() => {
    const map = new Map<string, ScheduleEvent[]>();
    for (const ev of monthEvents) {
      const arr = map.get(ev.date) ?? [];
      arr.push(ev);
      map.set(ev.date, arr);
    }
    return map;
  }, [monthEvents]);

  const selectedDayEvents = useMemo(() => {
    const dayEvents = eventsByIso.get(selectedIso) ?? [];
    return [...dayEvents].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [eventsByIso, selectedIso]);

  const selectedDayTasks = useMemo(
    () => tasks.filter((item) => item.dueDate === selectedIso),
    [tasks, selectedIso]
  );

  const calendarCells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const formattedDayTitle = formatDayTitle(selectedIso, lang);

  const openEditModal = (ev: ScheduleEvent) => {
    setEditingEvent(ev);
    setEditTitle(ev.title);
    setEditDate(ev.date);
    setEditStartTime(ev.startTime);
    setEditEndTime(ev.endTime ?? '');
    setEditCategory(ev.category);
    setEditLocation(ev.location ?? '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !onUpdateEvent || !editTitle.trim()) return;
    onUpdateEvent({
      ...editingEvent,
      title: editTitle.trim(),
      date: editDate || editingEvent.date,
      startTime: editStartTime || '09:00',
      endTime: editEndTime.trim() || undefined,
      category: editCategory,
      location: editLocation.trim() || undefined,
    });
    const nextParts = parseIsoParts(editDate || editingEvent.date);
    setViewYear(nextParts.year);
    setViewMonth(nextParts.month);
    setSelectedIso(editDate || editingEvent.date);
    setEditingEvent(null);
  };

  return (
    <section
      aria-label={t.title}
      className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#56858C]/15 text-[#3F6970] dark:text-[#7BB0B8] flex items-center justify-center shrink-0">
            <CalendarIcon className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.title}
            </h3>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
              {t.eventsScheduled(monthYearLabel, monthEvents.length)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('hari')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'hari'
                ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
            }`}
          >
            {t.dayMode}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('bulan')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'bulan'
                ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
            }`}
          >
            {t.monthMode}
          </button>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {(['semua', 'kerja', 'rutin', 'pribadi'] as const).map((cat) => {
          const isActive = categoryFilter === cat;
          const label = cat === 'semua' ? t.all : t.categories[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                isActive
                  ? 'bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] border-[#26211B] dark:border-[#E7E1D6]'
                  : 'bg-[#FAF8F4] dark:bg-[#26221D] text-[#5C544B] dark:text-[#C9C1B4] border-[#E6E1D6] dark:border-[#342F28] hover:bg-[#EFECE3] dark:hover:bg-[#302B24]'
              }`}
            >
              {cat !== 'semua' && (
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_COLOR[cat] }}
                  aria-hidden="true"
                />
              )}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`grid gap-6 ${
          embedded && compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Monthly Grid */}
        <div className={embedded && compact ? '' : 'lg:col-span-6'}>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {monthYearLabel}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label={t.prevMonthAria}
                className="w-8 h-8 rounded-lg hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={jumpToToday}
                className="px-2.5 h-8 rounded-lg hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                {t.today}
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label={t.nextMonthAria}
                className="w-8 h-8 rounded-lg hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {t.dayInitials.map((d, idx) => (
              <div
                key={idx}
                className={`text-[11px] font-medium py-1 ${
                  idx === 6 ? 'text-[#B36352] dark:text-[#E08B79]' : 'text-[#877E72] dark:text-[#9A9286]'
                }`}
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-11" />;
              }
              const dayEvents = eventsByIso.get(cell.iso) ?? [];
              const isSelected = cell.iso === selectedIso;
              const isToday = cell.iso === TODAY_ISO;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    setSelectedIso(cell.iso);
                    setViewMode('hari');
                  }}
                  className={`h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] font-semibold'
                      : isToday
                        ? 'bg-[#EFECE3] dark:bg-[#2E2A24] text-[#26211B] dark:text-[#F3EFE6] font-semibold'
                        : cell.isSunday
                          ? 'text-[#B36352] dark:text-[#E08B79] hover:bg-[#F6F3EC] dark:hover:bg-[#26221D]'
                          : 'text-[#26211B] dark:text-[#F3EFE6] hover:bg-[#F6F3EC] dark:hover:bg-[#26221D]'
                  }`}
                >
                  <span className="text-xs leading-none">{cell.day}</span>
                  <div className="flex items-center gap-0.5 h-1.5">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span
                        key={ev.id}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor: isSelected ? '#C7A23A' : CATEGORY_COLOR[ev.category],
                        }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day or Month List */}
        <div
          className={`${
            embedded && compact
              ? 'pt-4 border-t border-[#ECE7DD] dark:border-[#2F2B25]'
              : 'lg:col-span-6 lg:border-l lg:border-[#ECE7DD] dark:lg:border-[#2F2B25] lg:pl-6'
          } flex flex-col justify-between gap-4`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {viewMode === 'hari' ? formattedDayTitle : t.allEventsTitle(monthYearLabel)}
                </h4>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                  {selectedIso === TODAY_ISO && viewMode === 'hari'
                    ? t.todayLabel
                    : viewMode === 'hari'
                      ? t.summaryCounts(selectedDayEvents.length, selectedDayTasks.length)
                      : t.eventsFound(monthEvents.length)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAddQuickEvent(selectedIso)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.add}</span>
              </button>
            </div>

            <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
              {(viewMode === 'hari' ? selectedDayEvents : monthEvents).map((ev) => {
                const evParts = parseIsoParts(ev.date);
                return (
                  <div
                    key={ev.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleEvent(ev.id)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer group"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          ev.completed
                            ? 'bg-[#2A4D2E] border-[#2A4D2E] text-white'
                            : 'border-[#CFC8BA] dark:border-[#4A443C] bg-white dark:bg-[#26221D] group-hover:border-[#26211B] dark:group-hover:border-[#E7E1D6]'
                        }`}
                      >
                        {ev.completed && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium leading-snug ${
                            ev.completed
                              ? 'line-through text-[#8B8276] dark:text-[#787166]'
                              : 'text-[#26211B] dark:text-[#F3EFE6]'
                          }`}
                        >
                          {ev.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5 tabular-nums">
                          <span>{t.categories[ev.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {viewMode === 'bulan'
                              ? `${evParts.day} ${getShortMonthName(evParts.month, lang)} · `
                              : ''}
                            {ev.startTime}
                            {ev.endTime ? `–${ev.endTime}` : ''}
                          </span>
                          {ev.location && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" aria-hidden="true" />
                                {ev.location}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    {(onUpdateEvent || onDeleteEvent) && (
                      <div className="flex items-center gap-1 shrink-0">
                        {onUpdateEvent && (
                          <button
                            type="button"
                            onClick={() => openEditModal(ev)}
                            aria-label={`${t.editEvent}: ${ev.title}`}
                            className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onDeleteEvent && (
                          <button
                            type="button"
                            onClick={() => onDeleteEvent(ev.id)}
                            aria-label={`${t.deleteEvent}: ${ev.title}`}
                            className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {viewMode === 'hari' && selectedDayEvents.length === 0 && (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm text-[#736B60] dark:text-[#A8A093]">
                    {t.emptyDay(formatShortDateLabel(selectedIso, lang))}
                  </p>
                  <button
                    type="button"
                    onClick={() => onAddQuickEvent(selectedIso)}
                    className="text-xs font-medium text-[#2A4D2E] dark:text-[#86C48B] hover:underline cursor-pointer"
                  >
                    {t.schedulePrompt}
                  </button>
                </div>
              )}

              {viewMode === 'bulan' && monthEvents.length === 0 && (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm text-[#736B60] dark:text-[#A8A093]">
                    {t.emptyDay(monthYearLabel)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onAddQuickEvent(selectedIso)}
                    className="text-xs font-medium text-[#2A4D2E] dark:text-[#86C48B] hover:underline cursor-pointer"
                  >
                    {t.schedulePrompt}
                  </button>
                </div>
              )}
            </div>

            {viewMode === 'hari' && selectedDayTasks.length > 0 && (
              <div className="pt-3 border-t border-[#ECE7DD] dark:border-[#2F2B25]">
                <p className="text-xs font-medium text-[#736B60] dark:text-[#A8A093] mb-2">
                  {t.tasksDueOnDate}
                </p>
                <div className="space-y-1.5">
                  {selectedDayTasks.map((taskItem) => (
                    <button
                      key={taskItem.id}
                      type="button"
                      disabled={!onToggleTask}
                      onClick={() => onToggleTask?.(taskItem.id)}
                      className={`w-full text-left flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] text-[#26211B] dark:text-[#F3EFE6] ${
                        onToggleTask ? 'hover:bg-[#F2EFE7] dark:hover:bg-[#2D2822] cursor-pointer' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            taskItem.completed
                              ? 'bg-[#2A4D2E] border-[#2A4D2E] text-white'
                              : 'border-[#CFC8BA] dark:border-[#4A443C] bg-white dark:bg-[#1F1C18]'
                          }`}
                        >
                          {taskItem.completed && <Check className="w-3 h-3" />}
                        </span>
                        <span className={`truncate ${taskItem.completed ? 'line-through text-[#8B8276]' : ''}`}>
                          {taskItem.title}
                        </span>
                      </span>
                      <span className="text-[#736B60] dark:text-[#A8A093] tabular-nums shrink-0 ml-2">
                        {taskItem.project}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Schedule Event Modal */}
      {editingEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.editEvent}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h4 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.editEvent}
              </h4>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                aria-label={t.cancel}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.eventTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.eventCategoryLabel}
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as EventCategory)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    <option value="kerja">{t.categories.kerja}</option>
                    <option value="rutin">{t.categories.rutin}</option>
                    <option value="pribadi">{t.categories.pribadi}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.startTimeLabel}
                  </label>
                  <input
                    type="time"
                    required
                    value={editStartTime}
                    onChange={(e) => setEditStartTime(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.endTimeLabel}
                  </label>
                  <input
                    type="time"
                    value={editEndTime}
                    onChange={(e) => setEditEndTime(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.locationLabel}
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer"
                >
                  {t.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
