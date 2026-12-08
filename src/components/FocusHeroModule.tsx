import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react';
import { ScheduleEvent, TaskItem } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { formatLongDate } from '../utils/date';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface FocusHeroModuleProps {
  userName: string;
  tasks: TaskItem[];
  events: ScheduleEvent[];
  lang: AppLang;
  compact?: boolean;
  onOpenSchedule: () => void;
}

type TimerPreset = {
  id: '15m' | '25m' | '45m' | 'break';
  minutes: number;
  isBreak: boolean;
};

const TIMER_PRESETS: TimerPreset[] = [
  { id: '15m', minutes: 15, isBreak: false },
  { id: '25m', minutes: 25, isBreak: false },
  { id: '45m', minutes: 45, isBreak: false },
  { id: 'break', minutes: 5, isBreak: true },
];

function playFocusChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25]; // Gentle C5 -> E5 chime

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.22 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.22 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.7);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Audio playback safely ignored on restricted devices/headless browsers
  }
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
  const sessionStorageKey = `dayflow_focus_sessions_${TODAY_ISO}`;

  const [activePreset, setActivePreset] = useState<TimerPreset>(TIMER_PRESETS[1]); // 25m default
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [justFinished, setJustFinished] = useState(false);
  const [sessionsDone, setSessionsDone] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(sessionStorageKey);
      const parsed = saved ? Number(saved) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const activePresetRef = useRef(activePreset);
  activePresetRef.current = activePreset;

  useEffect(() => {
    try {
      window.localStorage.setItem(sessionStorageKey, String(sessionsDone));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessionsDone, sessionStorageKey]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setJustFinished(true);
          if (!isMutedRef.current) {
            playFocusChime();
          }
          if (!activePresetRef.current.isBreak) {
            setSessionsDone((count) => count + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const handleSelectPreset = (preset: TimerPreset) => {
    setIsRunning(false);
    setJustFinished(false);
    setActivePreset(preset);
    setSecondsLeft(preset.minutes * 60);
  };

  const handleToggleRun = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(activePreset.minutes * 60);
      setJustFinished(false);
      setIsRunning(true);
      return;
    }
    setJustFinished(false);
    setIsRunning((r) => !r);
  };

  const handleReset = () => {
    setIsRunning(false);
    setJustFinished(false);
    setSecondsLeft(activePreset.minutes * 60);
  };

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
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D8DFD3] tracking-wide">
            <span>{formatLongDate(TODAY_ISO, lang)}</span>
            <span aria-hidden="true">·</span>
            <span>{t.eventsCount(todayEvents.length)}</span>
            {sessionsDone > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#E3C15A] font-medium tabular-nums">
                  {t.sessionsDone(sessionsDone)}
                </span>
              </>
            )}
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

        <div className="rounded-2xl bg-white/10 border border-white/15 p-4 md:min-w-[270px] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#E5EAD9]">
              <Timer className="w-4 h-4 text-[#E3C15A]" aria-hidden="true" />
              <span>{t.timerTitle}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? t.unmuteAria : t.muteAria}
                title={isMuted ? t.unmuteAria : t.muteAria}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-[#E5EAD9] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#D8DFD3]/70" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#E3C15A]" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={onOpenSchedule}
                className="text-xs text-[#E3C15A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.viewSchedule}
              </button>
            </div>
          </div>

          {/* Preset Duration Selector */}
          <div
            role="group"
            aria-label={t.presetsLabel}
            className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/20"
          >
            {TIMER_PRESETS.map((preset) => {
              const selected = activePreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#D9B64E] text-[#1E1B18] font-semibold'
                      : 'text-[#D8DFD3] hover:bg-white/10'
                  }`}
                >
                  {preset.isBreak ? `${preset.minutes}m ${t.breakLabel}` : `${preset.minutes}m`}
                </button>
              );
            })}
          </div>

          <div className="flex items-baseline justify-between gap-4">
            <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-white">
              {mins}:{secs}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleRun}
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
                onClick={handleReset}
                aria-label={t.resetAria}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {justFinished && (
            <div
              role="status"
              className="flex items-center gap-1.5 text-[11px] font-medium text-[#E3C15A] bg-black/20 rounded-xl px-2.5 py-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.timerDoneTitle}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

