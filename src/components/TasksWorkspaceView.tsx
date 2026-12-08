import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Flame,
  Pencil,
  Plus,
  Repeat,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { HabitItem, TaskItem, TaskPriority } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { formatShortDateLabel } from '../utils/date';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface TasksWorkspaceViewProps {
  tasks: TaskItem[];
  habits: HabitItem[];
  lang: AppLang;
  onToggleTask: (id: string) => void;
  onUpdateTask: (task: TaskItem) => void;
  onDeleteTask: (id: string) => void;
  onToggleHabit: (id: string) => void;
  onSaveHabit: (habit: Omit<HabitItem, 'id'> & { id?: string }) => void;
  onDeleteHabit: (id: string) => void;
  onClearCompleted?: () => void;
  onOpenQuickAdd: (mode: 'tugas') => void;
}

export const TasksWorkspaceView: React.FC<TasksWorkspaceViewProps> = ({
  tasks,
  habits,
  lang,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  onToggleHabit,
  onSaveHabit,
  onDeleteHabit,
  onClearCompleted,
  onOpenQuickAdd,
}) => {
  const t = DICTIONARY[lang].tasks;
  const [filter, setFilter] = useState<'semua' | 'hari_ini' | 'rutin' | 'selesai'>('semua');
  const [sortBy, setSortBy] = useState<'default' | 'priority' | 'date'>('default');
  const [query, setQuery] = useState('');

  // Edit Task modal state
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProject, setTaskProject] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskDueTime, setTaskDueTime] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('sedang');
  const [taskIsRoutine, setTaskIsRoutine] = useState(false);
  const [taskRoutineInterval, setTaskRoutineInterval] = useState('');

  // Add / Edit Habit modal state
  const [habitModal, setHabitModal] = useState<{ open: boolean; item: HabitItem | null }>({
    open: false,
    item: null,
  });
  const [habitTitle, setHabitTitle] = useState('');
  const [habitTarget, setHabitTarget] = useState('');
  const [habitStreak, setHabitStreak] = useState('0');
  const [habitProgress, setHabitProgress] = useState('50');

  const openEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskProject(task.project);
    setTaskDueDate(task.dueDate);
    setTaskDueTime(task.dueTime ?? '');
    setTaskPriority(task.priority);
    setTaskIsRoutine(Boolean(task.isRoutine));
    setTaskRoutineInterval(task.routineInterval ?? '');
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !taskTitle.trim()) return;
    onUpdateTask({
      ...editingTask,
      title: taskTitle.trim(),
      project: taskProject.trim() || (lang === 'en' ? 'General' : 'Umum'),
      dueDate: taskDueDate || TODAY_ISO,
      dueTime: taskDueTime.trim() || undefined,
      priority: taskPriority,
      isRoutine: taskIsRoutine,
      routineInterval: taskIsRoutine ? taskRoutineInterval.trim() || undefined : undefined,
    });
    setEditingTask(null);
  };

  const openHabitModal = (habit: HabitItem | null) => {
    setHabitModal({ open: true, item: habit });
    setHabitTitle(habit?.title ?? '');
    setHabitTarget(habit?.targetLabel ?? (lang === 'en' ? 'Daily' : 'Setiap hari'));
    setHabitStreak(habit ? String(habit.streakDays) : '0');
    setHabitProgress(habit ? String(habit.progressPercent) : '50');
  };

  const handleSaveHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    const streak = Math.max(0, Number(habitStreak) || 0);
    const progress = Math.max(0, Math.min(100, Number(habitProgress) || 0));
    onSaveHabit({
      id: habitModal.item?.id,
      title: habitTitle.trim(),
      targetLabel: habitTarget.trim() || (lang === 'en' ? 'Daily' : 'Setiap hari'),
      streakDays: streak,
      completedToday: habitModal.item?.completedToday ?? false,
      progressPercent: progress,
    });
    setHabitModal({ open: false, item: null });
  };

  const filteredTasks = useMemo(() => {
    const priorityRank: Record<TaskPriority, number> = { tinggi: 0, sedang: 1, rendah: 2 };
    const matched = tasks.filter((item) => {
      if (filter === 'hari_ini' && item.dueDate !== TODAY_ISO) return false;
      if (filter === 'rutin' && !item.isRoutine) return false;
      if (filter === 'selesai' && !item.completed) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return item.title.toLowerCase().includes(q) || item.project.toLowerCase().includes(q);
      }
      return true;
    });

    if (sortBy === 'priority') {
      return [...matched].sort(
        (a, b) =>
          Number(a.completed) - Number(b.completed) ||
          priorityRank[a.priority] - priorityRank[b.priority]
      );
    }
    if (sortBy === 'date') {
      return [...matched].sort(
        (a, b) =>
          Number(a.completed) - Number(b.completed) || a.dueDate.localeCompare(b.dueDate)
      );
    }
    return matched;
  }, [tasks, filter, query, sortBy]);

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

          <div className="flex flex-wrap items-center gap-2">
            {doneCount > 0 && onClearCompleted && (
              <button
                type="button"
                onClick={onClearCompleted}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.clearCompletedBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenQuickAdd('tugas')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.newTask}</span>
            </button>
          </div>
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

          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <select
              aria-label={t.sortLabel}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'priority' | 'date')}
              className="h-10 px-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] cursor-pointer"
            >
              <option value="default">{t.sortOptions.default}</option>
              <option value="priority">{t.sortOptions.priority}</option>
              <option value="date">{t.sortOptions.date}</option>
            </select>
            <div className="relative flex-1 sm:w-[200px]">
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
        </div>

        <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-2"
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
                      {task.dueDate === TODAY_ISO
                        ? t.today
                        : formatShortDateLabel(task.dueDate, lang)}
                      {task.dueTime ? `, ${task.dueTime}` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor:
                            task.priority === 'tinggi'
                              ? '#B36352'
                              : task.priority === 'sedang'
                                ? '#C7A23A'
                                : '#56858C',
                        }}
                        aria-hidden="true"
                      />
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

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditTask(task)}
                  aria-label={`${t.editTaskAria}: ${task.title}`}
                  className="min-h-[36px] min-w-[36px] rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`${t.deleteTaskAria}: ${task.title}`}
                  className="min-h-[36px] min-w-[36px] rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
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
        <div className="flex items-center justify-between gap-2">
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

          <button
            type="button"
            onClick={() => openHabitModal(null)}
            className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.addHabitBtn}</span>
          </button>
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
                  className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer group"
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
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6]">
                      {habit.title}
                    </p>
                    <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                      {habit.targetLabel} · {t.streak(habit.streakDays)}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openHabitModal(habit)}
                    aria-label={`${t.editHabitAria}: ${habit.title}`}
                    className="w-7 h-7 rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-white dark:hover:bg-[#1F1C18] flex items-center justify-center cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    aria-label={`${t.deleteHabitAria}: ${habit.title}`}
                    className="w-7 h-7 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-white dark:hover:bg-[#1F1C18] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E6E1D6] dark:bg-[#36312A] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#6B7CA4] transition-all duration-300"
                  style={{ width: `${habit.progressPercent}%` }}
                />
              </div>
            </div>
          ))}
          {habits.length === 0 && (
            <p className="py-6 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
              {t.emptyHabits}
            </p>
          )}
        </div>
      </section>

      {/* Edit Task Modal */}
      {editingTask && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.editTaskTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.editTaskTitle}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.taskNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.projectLabel}
                  </label>
                  <input
                    type="text"
                    value={taskProject}
                    onChange={(e) => setTaskProject(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.priorityLabel}
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    <option value="tinggi">{t.priorityMap.tinggi}</option>
                    <option value="sedang">{t.priorityMap.sedang}</option>
                    <option value="rendah">{t.priorityMap.rendah}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.dueDateLabel}
                  </label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.dueTimeLabel}
                  </label>
                  <input
                    type="time"
                    value={taskDueTime}
                    onChange={(e) => setTaskDueTime(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 text-xs text-[#26211B] dark:text-[#F3EFE6] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taskIsRoutine}
                    onChange={(e) => setTaskIsRoutine(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#284B2A]"
                  />
                  <span>{t.routineLabel}</span>
                </label>
                {taskIsRoutine && (
                  <input
                    type="text"
                    value={taskRoutineInterval}
                    onChange={(e) => setTaskRoutineInterval(e.target.value)}
                    placeholder={t.routineIntervalPh}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                  />
                )}
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer"
                >
                  {t.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Habit Modal */}
      {habitModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={habitModal.item ? t.editHabitTitle : t.addHabitTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {habitModal.item ? t.editHabitTitle : t.addHabitTitle}
              </h3>
              <button
                type="button"
                onClick={() => setHabitModal({ open: false, item: null })}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveHabit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.habitTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={habitTitle}
                  onChange={(e) => setHabitTitle(e.target.value)}
                  placeholder={t.habitTitlePh}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.habitTargetLabel}
                </label>
                <input
                  type="text"
                  required
                  value={habitTarget}
                  onChange={(e) => setHabitTarget(e.target.value)}
                  placeholder={t.habitTargetPh}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.habitStreakLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={habitStreak}
                    onChange={(e) => setHabitStreak(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.habitProgressLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={habitProgress}
                    onChange={(e) => setHabitProgress(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setHabitModal({ open: false, item: null })}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer"
                >
                  {t.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
