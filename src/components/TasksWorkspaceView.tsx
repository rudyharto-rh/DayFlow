import React, { useMemo, useState } from 'react';
import { Check, CheckSquare, Flame, Plus, Repeat, Search, Trash2 } from 'lucide-react';
import { HabitItem, TaskItem } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface TasksWorkspaceViewProps {
  tasks: TaskItem[];
  habits: HabitItem[];
  lang: AppLang;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleHabit: (id: string) => void;
  onOpenQuickAdd: (mode: 'tugas') => void;
}

export const TasksWorkspaceView: React.FC<TasksWorkspaceViewProps> = ({
  tasks,
  habits,
  lang,
  onToggleTask,
  onDeleteTask,
  onToggleHabit,
  onOpenQuickAdd,
}) => {
  const t = DICTIONARY[lang].tasks;
  const [filter, setFilter] = useState<'semua' | 'hari_ini' | 'rutin' | 'selesai'>('semua');
  const [query, setQuery] = useState('');

  const filteredTasks = useMemo(() => {
    return tasks.filter((item) => {
      if (filter === 'hari_ini' && item.dueDate !== TODAY_ISO) return false;
      if (filter === 'rutin' && !item.isRoutine) return false;
      if (filter === 'selesai' && !item.completed) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return item.title.toLowerCase().includes(q) || item.project.toLowerCase().includes(q);
      }
      return true;
    });
  }, [tasks, filter, query]);

  const activeCount = tasks.filter((item) => !item.completed).length;
  const doneCount = tasks.filter((item) => item.completed).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B36352]/15 text-[#944A3B] dark:text-[#E3907E] flex items-center justify-center shrink-0">
              <CheckSquare className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.title}
              </h2>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                {t.counts(activeCount, doneCount)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenQuickAdd('tugas')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.newTask}</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
            {(['semua', 'hari_ini', 'rutin', 'selesai'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === key
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {t.filters[key]}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:max-w-[240px]">
            <Search
              className="w-4 h-4 text-[#877E72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] placeholder:text-[#8B8276] focus:outline-none focus:border-[#26211B] dark:focus:border-[#C7A23A]"
            />
          </div>
        </div>

        <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer group"
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? 'bg-[#2A4D2E] border-[#2A4D2E] text-white'
                      : 'border-[#CFC8BA] dark:border-[#4A443C] bg-white dark:bg-[#26221D] group-hover:border-[#26211B] dark:group-hover:border-[#E7E1D6]'
                  }`}
                >
                  {task.completed && <Check className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium leading-snug ${
                      task.completed
                        ? 'line-through text-[#8B8276] dark:text-[#787166]'
                        : 'text-[#26211B] dark:text-[#F3EFE6]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5 tabular-nums">
                    <span>{task.project}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {task.dueDate === TODAY_ISO ? t.today : task.dueDate}
                      {task.dueTime ? `, ${task.dueTime}` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.priorityPrefix} {t.priorityMap[task.priority]}
                    </span>
                    {task.isRoutine && task.routineInterval && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#8D6F1B] dark:text-[#E3C15A]">
                          <Repeat className="w-3 h-3" aria-hidden="true" />
                          {task.routineInterval}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                aria-label={task.title}
                className="min-h-[36px] min-w-[36px] rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {filteredTasks.length === 0 && (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-[#736B60] dark:text-[#A8A093]">{t.empty}</p>
              <button
                type="button"
                onClick={() => onOpenQuickAdd('tugas')}
                className="text-xs font-medium text-[#2A4D2E] dark:text-[#86C48B] hover:underline cursor-pointer"
              >
                {t.addNew}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#6B7CA4]/15 text-[#4E5E84] dark:text-[#9CB0DC] flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.habitsTitle}
            </h2>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.habitsSub}</p>
          </div>
        </div>

        <div className="space-y-4">
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleHabit(habit.id)}
                  className="flex items-start gap-2.5 text-left cursor-pointer group"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      habit.completedToday
                        ? 'bg-[#2A4D2E] border-[#2A4D2E] text-white'
                        : 'border-[#CFC8BA] dark:border-[#4A443C] bg-white dark:bg-[#1F1C18] group-hover:border-[#26211B] dark:group-hover:border-[#E7E1D6]'
                    }`}
                  >
                    {habit.completedToday && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6]">
                      {habit.title}
                    </p>
                    <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                      {habit.targetLabel} · {t.streak(habit.streakDays)}
                    </p>
                  </div>
                </button>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E6E1D6] dark:bg-[#36312A] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#6B7CA4] transition-all duration-300"
                  style={{ width: `${habit.progressPercent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
