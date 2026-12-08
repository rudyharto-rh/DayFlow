import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { ScheduleEvent, TaskItem } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface FocusHeroModuleProps {
  userName: string;
  tasks: TaskItem[];
  events: ScheduleEvent[];
  lang: AppLang;
  compact?: boolean;
  onOpenSchedule: () => void;
}

export const FocusHeroModule: React.FC<FocusHeroModuleProps> = ({
  userName,
  tasks,
  events,
  lang,
  compact = false,
  onOpenSchedule,
}) => {
  const t = DICTIONARY[lang].focus;
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const todayTasks = tasks.filter((item) => item.dueDate === TODAY_ISO);
  const completedToday = todayTasks.filter((item) => item.completed).length;
  const todayEvents = events.filter((e) => e.date === TODAY_ISO);
  const nextEvent = todayEvents.find((e) => !e.completed) ?? todayEvents[0];

  const mins = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const secs = (secondsLeft % 60).toString().padStart(2, '0');

  const progressPct =
    todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 0;

  return (
    <section
      aria-label={t.timerTitle}
      className="rounded-3xl bg-gradient-to-br from-[#2B492D] via-[#263F28] to-[#1E3120] text-[#F7F5EE] p-6 md:p-7 border border-[#233B24]"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2 text-xs text-[#D8DFD3] tracking-wide">
            <span>{t.todayDate}</span>
            <span aria-hidden="true">·</span>
            <span>{t.eventsCount(todayEvents.length)}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-white text-balance">
            {t.greeting(userName)}
          </h2>
          <p className="text-sm text-[#D5DDD0] leading-relaxed">
            {t.summaryProgress(completedToday, todayTasks.length, progressPct)}{' '}
            {nextEvent ? t.nextEvent(nextEvent.startTime, nextEvent.title) : t.openScheduleHint}
          </p>

          {!compact && (
            <div className="pt-3">
              <div className="flex items-center justify-between text-xs text-[#C7D2C2] mb-1.5 tabular-nums">
                <span>{t.progressLabel}</span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D9B64E] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white/10 border border-white/15 p-4 md:min-w-[240px] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#E5EAD9]">
              <Timer className="w-4 h-4 text-[#E3C15A]" aria-hidden="true" />
              <span>{t.timerTitle}</span>
            </div>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="text-xs text-[#E3C15A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.viewSchedule}
            </button>
          </div>

          <div className="flex items-baseline justify-between gap-4">
            <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-white">
              {mins}:{secs}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                aria-label={isRunning ? t.pause : t.start}
                className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-[#D9B64E] text-[#1E1B18] hover:bg-[#E4C464] font-medium text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.pause}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.start}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                aria-label={t.resetAria}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
