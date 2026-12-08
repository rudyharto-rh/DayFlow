import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Home,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
  WifiOff,
} from 'lucide-react';
import {
  EventCategory,
  FinanceMenuSection,
  ModuleId,
  NavTab,
  NoteItem,
  NoteKind,
  TaskPriority,
  WorkspaceState,
} from './types/modules';
import {
  applyPresetToModules,
  BASE_MODULES,
  INITIAL_WORKSPACE_STATE,
  TODAY_ISO,
} from './data/initialData';
import {
  loadSecurityConfig,
  saveSecurityConfig,
  SecurityConfig,
} from './utils/security';
import { HomeModulesGrid } from './components/HomeModulesGrid';
import { TasksWorkspaceView } from './components/TasksWorkspaceView';
import { CalendarScheduleView } from './components/CalendarScheduleView';
import { NotesKnowledgeView } from './components/NotesKnowledgeView';
import { SettingsMoreView } from './components/SettingsMoreView';
import { FinanceWorkspaceView } from './components/FinanceModule';
import { ModuleCustomizerModal } from './components/ModuleCustomizerModal';
import { QuickCaptureModal, QuickCaptureType } from './components/QuickCaptureModal';
import { AppLockScreen } from './components/AppLockScreen';
import { AppLang, DICTIONARY } from './i18n/translations';
import { APP_NAME } from './config/brand';
import { User as FirebaseUser } from 'firebase/auth';
import {
  createBackupPayload,
  downloadBackupJsonFile,
  RangkaiBackupPayload,
} from './utils/backup';
import {
  downloadDriveBackup,
  DriveBackupFileMeta,
  findDriveBackupFile,
  getAccessToken,
  googleSignIn,
  initAuth,
  logoutGoogle,
  uploadDriveBackup,
} from './utils/googleDriveSync';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOnlineStatus } from './hooks/useOnlineStatus';

const STORAGE_KEY = 'rangkai_modular_workspace_v2';
const THEME_STORAGE_KEY = 'rangkai_theme_v1';
const LANG_STORAGE_KEY = 'rangkai_lang_v1';

const NAV_IDS: Array<{ id: Exclude<NavTab, 'keuangan'>; icon: typeof Home }> = [
  { id: 'beranda', icon: Home },
  { id: 'tugas', icon: CheckSquare },
  { id: 'jadwal', icon: Calendar },
  { id: 'catatan', icon: BookOpen },
  { id: 'lainnya', icon: MoreHorizontal },
];

export default function App() {
  const [state, setState] = useState<WorkspaceState>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<WorkspaceState>;
        const mergedModules = BASE_MODULES.map((base) => {
          const existing = parsed.modules?.find((m) => m.id === base.id);
          return existing ?? base;
        });
        return {
          ...INITIAL_WORKSPACE_STATE,
          ...parsed,
          modules: mergedModules,
          finance: {
            ...INITIAL_WORKSPACE_STATE.finance,
            ...parsed.finance,
            monthlyHistory:
              parsed.finance?.monthlyHistory ?? INITIAL_WORKSPACE_STATE.finance.monthlyHistory,
          },
        };
      }
    } catch {
      // Fallback to initial state if storage unavailable
    }
    return INITIAL_WORKSPACE_STATE;
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
    } catch {
      // Ignore
    }
    return 'light';
  });

  const [lang, setLang] = useState<AppLang>(() => {
    try {
      const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === 'en' || savedLang === 'id') return savedLang;
    } catch {
      // Ignore
    }
    return 'id';
  });

  const navT = DICTIONARY[lang].nav;

  const [securityConfig, setSecurityConfig] = useState<SecurityConfig | null>(() =>
    loadSecurityConfig()
  );
  const [isLocked, setIsLocked] = useState<boolean>(() => Boolean(loadSecurityConfig()?.enabled));

  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [financeSection, setFinanceSection] = useState<FinanceMenuSection>('ringkasan');
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [quickCapture, setQuickCapture] = useState<{
    open: boolean;
    type: QuickCaptureType;
    date: string;
  }>({
    open: false,
    type: 'tugas',
    date: TODAY_ISO,
  });

  const pwa = usePWAInstall();
  const { isOnline, isOfflineReady } = useOnlineStatus();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#151310' : '#284B2A');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? `${APP_NAME} — Modular Productivity, Schedule & Notes`
        : `${APP_NAME} — Produktivitas, Jadwal & Catatan Modular`;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [hasDriveToken, setHasDriveToken] = useState<boolean>(false);
  const [driveBackupMeta, setDriveBackupMeta] = useState<DriveBackupFileMeta | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setHasDriveToken(Boolean(token));
      },
      (user) => {
        setGoogleUser(user);
        setHasDriveToken(false);
        setDriveBackupMeta(null);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const handleGoogleSignIn = async (): Promise<string | null> => {
    const { user, accessToken } = await googleSignIn();
    setGoogleUser(user);
    setHasDriveToken(true);
    try {
      const meta = await findDriveBackupFile(accessToken);
      setDriveBackupMeta(meta);
    } catch {
      // Ignore background metadata lookup errors on sign-in
    }
    return user.email ?? user.displayName ?? null;
  };

  const handleGoogleSignOut = async () => {
    await logoutGoogle();
    setGoogleUser(null);
    setHasDriveToken(false);
    setDriveBackupMeta(null);
  };

  const handleRefreshDriveMeta = async (): Promise<DriveBackupFileMeta | null> => {
    const token = getAccessToken();
    if (!token) {
      setHasDriveToken(false);
      throw new Error('TOKEN_EXPIRED');
    }
    try {
      const meta = await findDriveBackupFile(token);
      setDriveBackupMeta(meta);
      return meta;
    } catch (err) {
      if (err instanceof Error && err.message === 'TOKEN_EXPIRED') {
        setHasDriveToken(false);
      }
      throw err;
    }
  };

  const handleUploadDriveBackup = async (existingFileId?: string) => {
    const token = getAccessToken();
    if (!token) {
      setHasDriveToken(false);
      throw new Error('TOKEN_EXPIRED');
    }
    try {
      const payload = createBackupPayload(state, theme, lang);
      const updatedMeta = await uploadDriveBackup(token, payload, existingFileId);
      setDriveBackupMeta(updatedMeta);
    } catch (err) {
      if (err instanceof Error && err.message === 'TOKEN_EXPIRED') {
        setHasDriveToken(false);
      }
      throw err;
    }
  };

  const handleFetchDriveBackupForRestore = async (
    fileId: string
  ): Promise<RangkaiBackupPayload> => {
    const token = getAccessToken();
    if (!token) {
      setHasDriveToken(false);
      throw new Error('TOKEN_EXPIRED');
    }
    try {
      return await downloadDriveBackup(token, fileId);
    } catch (err) {
      if (err instanceof Error && err.message === 'TOKEN_EXPIRED') {
        setHasDriveToken(false);
      }
      throw err;
    }
  };

  const handleExportLocalJson = () => {
    const payload = createBackupPayload(state, theme, lang);
    downloadBackupJsonFile(payload);
  };

  const handleApplyBackupPayload = (payload: RangkaiBackupPayload) => {
    setState(payload.workspace);
    if (payload.theme) setTheme(payload.theme);
    if (payload.lang) setLang(payload.lang);
  };

  const handleUpdateSecurity = (next: SecurityConfig | null) => {
    setSecurityConfig(next);
    saveSecurityConfig(next);
    if (!next?.enabled) {
      setIsLocked(false);
    }
  };

  const handleToggleTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const handleDeleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const handleToggleEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === id ? { ...ev, completed: !ev.completed } : ev)),
    }));
  };

  const handleToggleHabit = (id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const nextCompleted = !h.completedToday;
        return {
          ...h,
          completedToday: nextCompleted,
          streakDays: nextCompleted ? h.streakDays + 1 : Math.max(0, h.streakDays - 1),
          progressPercent: nextCompleted
            ? Math.min(100, h.progressPercent + 10)
            : Math.max(10, h.progressPercent - 10),
        };
      }),
    }));
  };

  const handleUpdateNote = (updated: NoteItem) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === updated.id ? updated : n)),
    }));
  };

  const handleDeleteNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleDeleteLink = (id: string) => {
    setState((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id),
    }));
  };

  const handleToggleFinanceHide = () => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        hideAmounts: !prev.finance.hideAmounts,
      },
    }));
  };

  const handleOpenFinanceSection = (section: FinanceMenuSection) => {
    setFinanceSection(section);
    setActiveTab('keuangan');
  };

  const handleToggleDebtSettled = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        debts: prev.finance.debts.map((d) => (d.id === id ? { ...d, settled: !d.settled } : d)),
      },
    }));
  };

  const handleAddGoalContribution = (id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        goals: prev.finance.goals.map((g) =>
          g.id === id ? { ...g, saved: Math.min(g.target, g.saved + amount) } : g
        ),
      },
    }));
  };

  const handleApplyPreset = (presetId: string) => {
    setState((prev) => ({
      ...prev,
      activePresetId: presetId,
      modules: applyPresetToModules(presetId),
    }));
  };

  const handleToggleModule = (id: ModuleId) => {
    setState((prev) => ({
      ...prev,
      activePresetId: 'kustom',
      modules: prev.modules.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));
  };

  const handleToggleCompact = (id: ModuleId) => {
    setState((prev) => ({
      ...prev,
      activePresetId: 'kustom',
      modules: prev.modules.map((m) => (m.id === id ? { ...m, compact: !m.compact } : m)),
    }));
  };

  const handleMoveModule = (id: ModuleId, direction: 'up' | 'down') => {
    setState((prev) => {
      const sorted = [...prev.modules].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((m) => m.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sorted.length) return prev;

      const swapped = [...sorted];
      const temp = swapped[index];
      swapped[index] = swapped[targetIndex];
      swapped[targetIndex] = temp;

      return {
        ...prev,
        activePresetId: 'kustom',
        modules: swapped.map((m, idx) => ({ ...m, order: idx })),
      };
    });
  };

  const handleCreateTask = (payload: {
    title: string;
    project: string;
    dueDate: string;
    dueTime?: string;
    priority: TaskPriority;
    isRoutine: boolean;
    routineInterval?: string;
  }) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        {
          id: `t-${Date.now()}`,
          title: payload.title,
          project: payload.project,
          dueDate: payload.dueDate,
          dueTime: payload.dueTime,
          priority: payload.priority,
          completed: false,
          isRoutine: payload.isRoutine,
          routineInterval: payload.routineInterval,
        },
        ...prev.tasks,
      ],
    }));
  };

  const handleCreateEvent = (payload: {
    title: string;
    date: string;
    startTime: string;
    endTime?: string;
    category: EventCategory;
    location?: string;
  }) => {
    setState((prev) => ({
      ...prev,
      events: [
        ...prev.events,
        {
          id: `e-${Date.now()}`,
          title: payload.title,
          date: payload.date,
          startTime: payload.startTime,
          endTime: payload.endTime,
          category: payload.category,
          location: payload.location,
          completed: false,
        },
      ],
    }));
  };

  const handleCreateNote = (payload: {
    title: string;
    content: string;
    kind: NoteKind;
    folder: string;
  }) => {
    setState((prev) => ({
      ...prev,
      notes: [
        {
          id: `n-${Date.now()}`,
          title: payload.title,
          content: payload.content,
          kind: payload.kind,
          folder: payload.folder,
          updatedAt: DICTIONARY[lang].notes.justNow,
          pinned: false,
        },
        ...prev.notes,
      ],
    }));
  };

  const handleCreateTransaction = (payload: {
    title: string;
    amount: number;
    type: 'keluar' | 'masuk';
    category: string;
    walletId: string;
    date: string;
  }) => {
    setState((prev) => {
      const delta = payload.type === 'masuk' ? payload.amount : -payload.amount;
      const wallet = prev.finance.wallets.find((w) => w.id === payload.walletId);
      return {
        ...prev,
        finance: {
          ...prev.finance,
          wallets: prev.finance.wallets.map((w) =>
            w.id === payload.walletId ? { ...w, balance: Math.max(0, w.balance + delta) } : w
          ),
          budgets:
            payload.type === 'keluar'
              ? prev.finance.budgets.map((b) =>
                  b.name.toLowerCase().includes(payload.category.toLowerCase()) ||
                  payload.category.toLowerCase().includes(b.name.toLowerCase())
                    ? { ...b, spent: b.spent + payload.amount }
                    : b
                )
              : prev.finance.budgets,
          transactions: [
            {
              id: `tx-${Date.now()}`,
              title: payload.title,
              amount: payload.amount,
              type: payload.type,
              category: payload.category,
              walletId: payload.walletId,
              date: payload.date,
              owner: wallet?.owner ?? 'Nadia',
            },
            ...prev.finance.transactions,
          ],
        },
      };
    });
  };

  const handleCreateLink = (payload: {
    title: string;
    url: string;
    folder: string;
    description: string;
  }) => {
    setState((prev) => ({
      ...prev,
      links: [
        {
          id: `l-${Date.now()}`,
          ...payload,
        },
        ...prev.links,
      ],
    }));
  };

  if (securityConfig?.enabled && isLocked) {
    return (
      <AppLockScreen
        userName={state.userName}
        lang={lang}
        securityConfig={securityConfig}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#151310] text-[#26211B] dark:text-[#F3EFE6] flex flex-col">
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#F6F3EC]/95 dark:bg-[#151310]/95 backdrop-blur-md border-b border-[#E5E0D5] dark:border-[#2B2721]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('beranda')}
            className="text-lg font-bold tracking-tight text-[#26211B] dark:text-[#F3EFE6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {APP_NAME}
          </button>

          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6D655A] dark:text-[#A8A093]"
          >
            {NAV_IDS.map((item) => {
              const active =
                activeTab === item.id || (activeTab === 'keuangan' && item.id === 'beranda');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#26211B] dark:text-[#F3EFE6] border-[#C7A23A] font-semibold'
                      : 'border-transparent hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                  }`}
                >
                  {navT[item.id]}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsCustomizerOpen(true)}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{navT.customizeBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Quiet Offline Status Strip (only visible when disconnected) */}
      {!isOnline && (
        <div
          role="status"
          className="bg-[#EFECE3] dark:bg-[#24201B] border-b border-[#E0D9CA] dark:border-[#342F28] px-4 py-2 text-center"
        >
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs text-[#5C544B] dark:text-[#D4CCC0]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              <WifiOff className="w-3.5 h-3.5 text-[#B36352] dark:text-[#E3907E]" aria-hidden="true" />
              {DICTIONARY[lang].pwa.offlineBanner}
            </span>
            <span className="text-[#736B60] dark:text-[#A8A093] hidden sm:inline">
              · {DICTIONARY[lang].pwa.offlineSub}
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12">
        {activeTab === 'beranda' && (
          <HomeModulesGrid
            userName={state.userName}
            lang={lang}
            modules={state.modules}
            tasks={state.tasks}
            events={state.events}
            notes={state.notes}
            habits={state.habits}
            links={state.links}
            finance={state.finance}
            dismissedBanner={state.dismissedBanner}
            onDismissBanner={() => setState((prev) => ({ ...prev, dismissedBanner: true }))}
            onNavigateTab={setActiveTab}
            onOpenCustomizer={() => setIsCustomizerOpen(true)}
            onToggleTask={handleToggleTask}
            onToggleEvent={handleToggleEvent}
            onToggleHabit={handleToggleHabit}
            onToggleFinanceHide={handleToggleFinanceHide}
            onOpenFinanceSection={handleOpenFinanceSection}
            onOpenQuickCapture={(type = 'tugas', date = TODAY_ISO) =>
              setQuickCapture({ open: true, type, date })
            }
            pwa={pwa}
          />
        )}

        {activeTab === 'keuangan' && (
          <FinanceWorkspaceView
            key={financeSection}
            finance={state.finance}
            lang={lang}
            initialSection={financeSection}
            onBackToHome={() => setActiveTab('beranda')}
            onToggleHide={handleToggleFinanceHide}
            onAddTransactionPrompt={() =>
              setQuickCapture({ open: true, type: 'keuangan', date: TODAY_ISO })
            }
            onToggleDebtSettled={handleToggleDebtSettled}
            onAddGoalContribution={handleAddGoalContribution}
          />
        )}

        {activeTab === 'tugas' && (
          <TasksWorkspaceView
            tasks={state.tasks}
            habits={state.habits}
            lang={lang}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onToggleHabit={handleToggleHabit}
            onOpenQuickAdd={(type) =>
              setQuickCapture({ open: true, type, date: TODAY_ISO })
            }
          />
        )}

        {activeTab === 'jadwal' && (
          <CalendarScheduleView
            events={state.events}
            tasks={state.tasks}
            lang={lang}
            onToggleEvent={handleToggleEvent}
            onAddQuickEvent={(date) =>
              setQuickCapture({ open: true, type: 'jadwal', date })
            }
          />
        )}

        {activeTab === 'catatan' && (
          <NotesKnowledgeView
            notes={state.notes}
            links={state.links}
            lang={lang}
            onSelectCreateNote={() =>
              setQuickCapture({ open: true, type: 'catatan', date: TODAY_ISO })
            }
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onDeleteLink={handleDeleteLink}
            onOpenQuickAddLink={() =>
              setQuickCapture({ open: true, type: 'tautan', date: TODAY_ISO })
            }
          />
        )}

        {activeTab === 'lainnya' && (
          <SettingsMoreView
            userName={state.userName}
            onChangeUserName={(name) => setState((prev) => ({ ...prev, userName: name }))}
            activePresetId={state.activePresetId}
            modules={state.modules}
            theme={theme}
            lang={lang}
            onToggleTheme={setTheme}
            onToggleLang={setLang}
            securityConfig={securityConfig}
            onUpdateSecurity={handleUpdateSecurity}
            onLockNow={() => setIsLocked(true)}
            onOpenCustomizer={() => setIsCustomizerOpen(true)}
            onApplyPreset={handleApplyPreset}
            onResetWorkspace={() => setState(INITIAL_WORKSPACE_STATE)}
            googleUser={googleUser}
            hasDriveToken={hasDriveToken}
            driveBackupMeta={driveBackupMeta}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onRefreshDriveMeta={handleRefreshDriveMeta}
            onUploadDriveBackup={handleUploadDriveBackup}
            onFetchDriveBackupForRestore={handleFetchDriveBackupForRestore}
            onExportLocalJson={handleExportLocalJson}
            onApplyBackupPayload={handleApplyBackupPayload}
            pwa={pwa}
            isOnline={isOnline}
            isOfflineReady={isOfflineReady}
          />
        )}
      </main>

      {/* Signature Golden Floating Quick-Capture Button */}
      <button
        type="button"
        onClick={() =>
          setQuickCapture({
            open: true,
            type:
              activeTab === 'jadwal'
                ? 'jadwal'
                : activeTab === 'catatan'
                  ? 'catatan'
                  : activeTab === 'keuangan'
                    ? 'keuangan'
                    : 'tugas',
            date: TODAY_ISO,
          })
        }
        aria-label={navT.addItemAria}
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-40 w-14 h-14 rounded-2xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] shadow-lg shadow-[#26211B]/20 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
      >
        <Plus className="w-6 h-6" aria-hidden="true" />
      </button>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#1F1C18]/95 backdrop-blur-md border-t border-[#E5E0D5] dark:border-[#2F2B25] grid grid-cols-5 items-center"
      >
        {NAV_IDS.map((item) => {
          const Icon = item.icon;
          const active =
            activeTab === item.id || (activeTab === 'keuangan' && item.id === 'beranda');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active
                  ? 'text-[#26211B] dark:text-[#F3EFE6]'
                  : 'text-[#877E72] dark:text-[#8F877B]'
              }`}
            >
              <span
                className={`px-3 py-1 rounded-xl transition-colors ${
                  active ? 'bg-[#EFECE3] dark:bg-[#2E2A24]' : ''
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="text-[10px] font-medium tracking-tight leading-none">
                {navT[item.id]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Module Studio & Architecture Proposal Modal */}
      <ModuleCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        modules={state.modules}
        activePresetId={state.activePresetId}
        theme={theme}
        lang={lang}
        onToggleTheme={setTheme}
        onToggleLang={setLang}
        onApplyPreset={handleApplyPreset}
        onToggleModule={handleToggleModule}
        onMoveModule={handleMoveModule}
        onToggleCompact={handleToggleCompact}
        onResetDefault={() =>
          setState((prev) => ({
            ...prev,
            activePresetId: 'seimbang',
            modules: applyPresetToModules('seimbang'),
          }))
        }
      />

      {/* Quick Capture Sheet */}
      <QuickCaptureModal
        isOpen={quickCapture.open}
        initialType={quickCapture.type}
        initialDate={quickCapture.date}
        wallets={state.finance.wallets}
        lang={lang}
        onClose={() => setQuickCapture((prev) => ({ ...prev, open: false }))}
        onCreateTask={handleCreateTask}
        onCreateEvent={handleCreateEvent}
        onCreateNote={handleCreateNote}
        onCreateTransaction={handleCreateTransaction}
        onCreateLink={handleCreateLink}
      />
    </div>
  );
}
