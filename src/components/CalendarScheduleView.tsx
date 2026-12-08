import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Check, ChevronLeft, ChevronRight, MapPin, Plus } from 'lucide-react';
import { EventCategory, ScheduleEvent, TaskItem } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface CalendarScheduleViewProps {
  events: ScheduleEvent[];
  tasks: TaskItem[];
  lang: AppLang;
  onToggleEvent: (id: string) => void;
  onAddQuickEvent: (date: string) => void;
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
  onAddQuickEvent,
  embedded = false,
  compact = false,
}) => {
  const t = DICTIONARY[lang].calendar;
  const [selectedDay, setSelectedDay] = useState<number>(7);
  const [categoryFilter, setCategoryFilter] = useState<'semua' | EventCategory>('semua');
  const [viewMode, setViewMode] = useState<'hari' | 'bulan'>('hari');

  const selectedIso = `2026-12-${selectedDay.toString().padStart(2, '0')}`;

  const filteredEvents = useMemo(() => {
    return events.filter((ev) =>
      categoryFilter === 'semua' ? true : ev.category === categoryFilter
    );
  }, [events, categoryFilter]);

  const eventsByDay = useMemo(() => {
    const map = new Map<number, ScheduleEvent[]>();
    for (const ev of filteredEvents) {
      if (ev.date.startsWith('2026-12-')) {
        const dayNum = Number(ev.date.slice(8, 10));
        const arr = map.get(dayNum) ?? [];
        arr.push(ev);
        map.set(dayNum, arr);
      }
    }
    return map;
  }, [filteredEvents]);

  const selectedDayEvents = useMemo(() => {
    const dayEvents = eventsByDay.get(selectedDay) ?? [];
    return [...dayEvents].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [eventsByDay, selectedDay]);

  const selectedDayTasks = useMemo(
    () => tasks.filter((item) => item.dueDate === selectedIso),
    [tasks, selectedIso]
  );

  const calendarCells: Array<number | null> = [null];
  for (let d = 1; d <= 31; d += 1) {
    calendarCells.push(d);
  }

  const selectedDateObj = new Date(2026, 11, selectedDay);
  const formattedDayTitle =
    lang === 'en'
      ? `${t.dayNames[selectedDateObj.getDay()]}, ${t.monthName} ${selectedDay}`
      : `${t.dayNames[selectedDateObj.getDay()]}, ${selectedDay} ${t.monthName}`;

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
              {t.eventsScheduled(filteredEvents.length)}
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
              {t.monthHeader}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
                aria-label="Previous day"
                className="w-8 h-8 rounded-lg hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDay(7)}
                className="px-2.5 h-8 rounded-lg hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                {t.today}
              </button>
              <button
                type="button"
                onClick={() => setSelectedDay((d) => Math.min(31, d + 1))}
                aria-label="Next day"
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
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-11" />;
              }
              const dayEvents = eventsByDay.get(day) ?? [];
              const isSelected = day === selectedDay;
              const isToday = `2026-12-${day.toString().padStart(2, '0')}` === TODAY_ISO;
              const isSunday = idx % 7 === 6;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] font-semibold'
                      : isToday
                        ? 'bg-[#EFECE3] dark:bg-[#2E2A24] text-[#26211B] dark:text-[#F3EFE6] font-semibold'
                        : isSunday
                          ? 'text-[#B36352] dark:text-[#E08B79] hover:bg-[#F6F3EC] dark:hover:bg-[#26221D]'
                          : 'text-[#26211B] dark:text-[#F3EFE6] hover:bg-[#F6F3EC] dark:hover:bg-[#26221D]'
                  }`}
                >
                  <span className="text-xs leading-none">{day}</span>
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
                  {viewMode === 'hari' ? formattedDayTitle : t.allEventsTitle}
                </h4>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                  {selectedIso === TODAY_ISO && viewMode === 'hari'
                    ? t.todayLabel
                    : viewMode === 'hari'
                      ? t.summaryCounts(selectedDayEvents.length, selectedDayTasks.length)
                      : t.eventsFound(filteredEvents.length)}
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
              {(viewMode === 'hari' ? selectedDayEvents : filteredEvents).map((ev) => (
                <div
                  key={ev.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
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
                            ? `${ev.date.slice(8, 10)} ${t.monthName.slice(0, 3)} · `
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
                </div>
              ))}

              {viewMode === 'hari' && selectedDayEvents.length === 0 && (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm text-[#736B60] dark:text-[#A8A093]">
                    {t.emptyDay(selectedDay)}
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
                    <div
                      key={taskItem.id}
                      className="flex items-center justify-between text-xs py-1.5 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] text-[#26211B] dark:text-[#F3EFE6]"
                    >
                      <span className={taskItem.completed ? 'line-through text-[#8B8276]' : ''}>
                        {taskItem.title}
                      </span>
                      <span className="text-[#736B60] dark:text-[#A8A093] tabular-nums shrink-0 ml-2">
                        {taskItem.project}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
