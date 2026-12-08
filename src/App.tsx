import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Home,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
  WifiOff,
} from 'lucide-react';
import {
  AssetItem,
  BudgetCategoryItem,
  DebtItem,
  EventCategory,
  FinanceGoalItem,
  FinanceMenuSection,
  HabitItem,
  LinkItem,
  ModuleId,
  NavTab,
  NoteItem,
  NoteKind,
  ScheduleEvent,
  TaskItem,
  TaskPriority,
  TransactionItem,
  WalletItem,
  WorkspaceState,
} from './types/modules';
import {
  applyPresetToModules,
  BASE_MODULES,
  EMPTY_WORKSPACE_STATE,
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
import { OnboardingModal, OnboardingStartMode } from './components/OnboardingModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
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
const ONBOARDING_DONE_KEY = 'dayflow_onboarding_done_v1';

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
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => {
    try {
      const hasWorkspace = window.localStorage.getItem(STORAGE_KEY) !== null;
      const onboardingDone = window.localStorage.getItem(ONBOARDING_DONE_KEY) !== null;
      return !hasWorkspace && !onboardingDone;
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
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

  const showToast = (text: string) => {
    setToast({ id: Date.now(), text });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  const handleUpdateTask = (updated: TaskItem) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === updated.id ? updated : t)),
    }));
    showToast(DICTIONARY[lang].toasts.updated);
  };

  const handleDeleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
    showToast(DICTIONARY[lang].toasts.deleted);
  };

  const handleClearCompletedTasks = () => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => !t.completed),
    }));
    showToast(DICTIONARY[lang].toasts.clearedCompleted);
  };

  const handleToggleEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === id ? { ...ev, completed: !ev.completed } : ev)),
    }));
  };

  const handleUpdateEvent = (updated: ScheduleEvent) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === updated.id ? updated : ev)),
    }));
    showToast(DICTIONARY[lang].toasts.updated);
  };

  const handleDeleteEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== id),
    }));
    showToast(DICTIONARY[lang].toasts.deleted);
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

  const handleSaveHabit = (payload: Omit<HabitItem, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (payload.id) {
        return {
          ...prev,
          habits: prev.habits.map((h) =>
            h.id === payload.id ? { ...h, ...payload, id: payload.id } : h
          ),
        };
      }
      return {
        ...prev,
        habits: [
          ...prev.habits,
          {
            id: `h-${Date.now()}`,
            title: payload.title,
            targetLabel: payload.targetLabel,
            streakDays: payload.streakDays,
            completedToday: payload.completedToday,
            progressPercent: payload.progressPercent,
          },
        ],
      };
    });
    showToast(DICTIONARY[lang].toasts.updated);
  };

  const handleDeleteHabit = (id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
    showToast(DICTIONARY[lang].toasts.deleted);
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
    showToast(DICTIONARY[lang].toasts.deleted);
  };

  const handleUpdateLink = (updated: LinkItem) => {
    setState((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.id === updated.id ? updated : l)),
    }));
    showToast(DICTIONARY[lang].toasts.updated);
  };

  const handleDeleteLink = (id: string) => {
    setState((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id),
    }));
    showToast(DICTIONARY[lang].toasts.deleted);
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

  const handleSetWalletBalance = (walletId: string, balance: number) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        wallets: prev.finance.wallets.map((w) =>
          w.id === walletId ? { ...w, balance: Math.max(0, balance) } : w
        ),
      },
    }));
  };

  const handleAddWallet = (payload: { name: string; owner: string; balance: number }) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        wallets: [
          ...prev.finance.wallets,
          {
            id: `w-${Date.now()}`,
            name: payload.name,
            owner: payload.owner,
            balance: Math.max(0, payload.balance),
          },
        ],
      },
    }));
  };

  const handleUpdateWallet = (wallet: WalletItem) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        wallets: prev.finance.wallets.map((w) =>
          w.id === wallet.id ? { ...wallet, balance: Math.max(0, wallet.balance) } : w
        ),
      },
    }));
  };

  const handleDeleteWallet = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        wallets: prev.finance.wallets.filter((w) => w.id !== id),
      },
    }));
  };

  const handleTransferWallet = (payload: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
  }) => {
    if (payload.fromWalletId === payload.toWalletId || payload.amount <= 0) return;
    setState((prev) => {
      const source = prev.finance.wallets.find((w) => w.id === payload.fromWalletId);
      const target = prev.finance.wallets.find((w) => w.id === payload.toWalletId);
      if (!source || !target || source.balance < payload.amount) return prev;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          wallets: prev.finance.wallets.map((w) => {
            if (w.id === payload.fromWalletId) {
              return { ...w, balance: Math.max(0, w.balance - payload.amount) };
            }
            if (w.id === payload.toWalletId) {
              return { ...w, balance: w.balance + payload.amount };
            }
            return w;
          }),
        },
      };
    });
    showToast(DICTIONARY[lang].toasts.transferDone);
  };

  const applyTxToBudgets = (
    budgets: BudgetCategoryItem[],
    tx: Pick<TransactionItem, 'type' | 'category' | 'amount'>,
    sign: 1 | -1
  ) => {
    if (tx.type !== 'keluar' || !tx.category.trim()) return budgets;
    const catLower = tx.category.toLowerCase();
    return budgets.map((b) =>
      b.name.toLowerCase().includes(catLower) || catLower.includes(b.name.toLowerCase())
        ? { ...b, spent: Math.max(0, b.spent + sign * tx.amount) }
        : b
    );
  };

  const handleUpdateTransaction = (nextTx: TransactionItem) => {
    setState((prev) => {
      const oldTx = prev.finance.transactions.find((t) => t.id === nextTx.id);
      if (!oldTx) return prev;

      const oldDelta = oldTx.type === 'masuk' ? oldTx.amount : -oldTx.amount;
      const nextDelta = nextTx.type === 'masuk' ? nextTx.amount : -nextTx.amount;

      let walletsAfter = prev.finance.wallets.map((w) =>
        w.id === oldTx.walletId ? { ...w, balance: Math.max(0, w.balance - oldDelta) } : w
      );
      walletsAfter = walletsAfter.map((w) =>
        w.id === nextTx.walletId ? { ...w, balance: Math.max(0, w.balance + nextDelta) } : w
      );

      let budgetsAfter = applyTxToBudgets(prev.finance.budgets, oldTx, -1);
      budgetsAfter = applyTxToBudgets(budgetsAfter, nextTx, 1);

      return {
        ...prev,
        finance: {
          ...prev.finance,
          wallets: walletsAfter,
          budgets: budgetsAfter,
          transactions: prev.finance.transactions.map((t) => (t.id === nextTx.id ? nextTx : t)),
        },
      };
    });
  };

  const handleDeleteTransaction = (id: string) => {
    setState((prev) => {
      const oldTx = prev.finance.transactions.find((t) => t.id === id);
      if (!oldTx) return prev;

      const oldDelta = oldTx.type === 'masuk' ? oldTx.amount : -oldTx.amount;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          wallets: prev.finance.wallets.map((w) =>
            w.id === oldTx.walletId ? { ...w, balance: Math.max(0, w.balance - oldDelta) } : w
          ),
          budgets: applyTxToBudgets(prev.finance.budgets, oldTx, -1),
          transactions: prev.finance.transactions.filter((t) => t.id !== id),
        },
      };
    });
  };

  const handleSaveBudget = (payload: Omit<BudgetCategoryItem, 'id'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        budgets: payload.id
          ? prev.finance.budgets.map((b) =>
              b.id === payload.id ? { ...b, ...payload, id: payload.id } : b
            )
          : [...prev.finance.budgets, { id: `b-${Date.now()}`, ...payload }],
      },
    }));
  };

  const handleDeleteBudget = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        budgets: prev.finance.budgets.filter((b) => b.id !== id),
      },
    }));
  };

  const handleSaveGoal = (payload: Omit<FinanceGoalItem, 'id'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        goals: payload.id
          ? prev.finance.goals.map((g) =>
              g.id === payload.id ? { ...g, ...payload, id: payload.id } : g
            )
          : [...prev.finance.goals, { id: `g-${Date.now()}`, ...payload }],
      },
    }));
  };

  const handleDeleteGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        goals: prev.finance.goals.filter((g) => g.id !== id),
      },
    }));
  };

  const handleSaveAsset = (payload: Omit<AssetItem, 'id'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        assets: payload.id
          ? prev.finance.assets.map((a) =>
              a.id === payload.id ? { ...a, ...payload, id: payload.id } : a
            )
          : [...prev.finance.assets, { id: `a-${Date.now()}`, ...payload }],
      },
    }));
  };

  const handleDeleteAsset = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        assets: prev.finance.assets.filter((a) => a.id !== id),
      },
    }));
  };

  const handleSaveDebt = (payload: Omit<DebtItem, 'id'> & { id?: string }) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        debts: payload.id
          ? prev.finance.debts.map((d) =>
              d.id === payload.id ? { ...d, ...payload, id: payload.id } : d
            )
          : [...prev.finance.debts, { id: `d-${Date.now()}`, ...payload }],
      },
    }));
  };

  const handleDeleteDebt = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        debts: prev.finance.debts.filter((d) => d.id !== id),
      },
    }));
  };

  const handleApplyPreset = (presetId: string) => {
    setState((prev) => ({
      ...prev,
      activePresetId: presetId,
      modules: applyPresetToModules(presetId),
    }));
    showToast(DICTIONARY[lang].toasts.presetApplied);
  };

  const markOnboardingDone = () => {
    try {
      window.localStorage.setItem(ONBOARDING_DONE_KEY, '1');
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleCompleteOnboarding = (payload: {
    userName: string;
    presetId: string;
    startMode: OnboardingStartMode;
  }) => {
    markOnboardingDone();
    setState((prev) => {
      const nextModules = applyPresetToModules(payload.presetId);
      if (payload.startMode === 'empty') {
        return {
          ...EMPTY_WORKSPACE_STATE,
          userName: payload.userName,
          activePresetId: payload.presetId,
          modules: nextModules,
        };
      }
      return {
        ...prev,
        userName: payload.userName,
        activePresetId: payload.presetId,
        modules: nextModules,
      };
    });
    setIsOnboardingOpen(false);
    showToast(DICTIONARY[lang].toasts.onboardingDone);
  };

  const handleSkipOnboarding = () => {
    markOnboardingDone();
    setIsOnboardingOpen(false);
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
    showToast(DICTIONARY[lang].toasts.taskCreated);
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
    showToast(DICTIONARY[lang].toasts.eventCreated);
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
    showToast(DICTIONARY[lang].toasts.noteCreated);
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
      const existingWallet = prev.finance.wallets.find((w) => w.id === payload.walletId);
      const nextWallets =
        prev.finance.wallets.length > 0
          ? prev.finance.wallets.map((w) =>
              w.id === payload.walletId ? { ...w, balance: Math.max(0, w.balance + delta) } : w
            )
          : [
              {
                id: payload.walletId || 'w1',
                name: lang === 'en' ? 'Primary Wallet' : 'Dompet Utama',
                owner: prev.userName || (lang === 'en' ? 'Personal' : 'Pribadi'),
                balance: Math.max(0, delta),
              },
            ];
      return {
        ...prev,
        finance: {
          ...prev.finance,
          wallets: nextWallets,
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
              walletId: existingWallet?.id ?? nextWallets[0]?.id ?? payload.walletId,
              date: payload.date,
              owner: existingWallet?.owner ?? prev.userName ?? 'Pribadi',
            },
            ...prev.finance.transactions,
          ],
        },
      };
    });
    showToast(DICTIONARY[lang].toasts.txCreated);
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
    showToast(DICTIONARY[lang].toasts.linkCreated);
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
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
            onToggleHabit={handleToggleHabit}
            onToggleFinanceHide={handleToggleFinanceHide}
            onOpenFinanceSection={handleOpenFinanceSection}
            onOpenQuickCapture={(type = 'tugas', date = TODAY_ISO) =>
              setQuickCapture({ open: true, type, date })
            }
            onOpenSearch={() => setIsSearchOpen(true)}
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
            onSetWalletBalance={handleSetWalletBalance}
            onAddWallet={handleAddWallet}
            onUpdateWallet={handleUpdateWallet}
            onDeleteWallet={handleDeleteWallet}
            onTransferWallet={handleTransferWallet}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onSaveBudget={handleSaveBudget}
            onDeleteBudget={handleDeleteBudget}
            onSaveGoal={handleSaveGoal}
            onDeleteGoal={handleDeleteGoal}
            onSaveAsset={handleSaveAsset}
            onDeleteAsset={handleDeleteAsset}
            onSaveDebt={handleSaveDebt}
            onDeleteDebt={handleDeleteDebt}
            onNotify={showToast}
          />
        )}

        {activeTab === 'tugas' && (
          <TasksWorkspaceView
            tasks={state.tasks}
            habits={state.habits}
            lang={lang}
            onToggleTask={handleToggleTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleHabit={handleToggleHabit}
            onSaveHabit={handleSaveHabit}
            onDeleteHabit={handleDeleteHabit}
            onClearCompleted={handleClearCompletedTasks}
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
            onToggleTask={handleToggleTask}
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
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
            onUpdateLink={handleUpdateLink}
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
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
            onOpenFinance={() => handleOpenFinanceSection('ringkasan')}
            onApplyPreset={handleApplyPreset}
            onResetWorkspace={() =>
              setState((prev) => ({
                ...EMPTY_WORKSPACE_STATE,
                activePresetId: prev.activePresetId,
                modules: prev.modules,
              }))
            }
            completedTasksToday={
              state.tasks.filter((t) => t.dueDate === TODAY_ISO && t.completed).length
            }
            totalTasksToday={state.tasks.filter((t) => t.dueDate === TODAY_ISO).length}
            topStreakDays={state.habits.reduce((max, h) => Math.max(max, h.streakDays), 0)}
            onNotify={showToast}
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

      {/* Welcome Onboarding Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        initialName={state.userName}
        initialPresetId={state.activePresetId}
        lang={lang}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />

      {/* Global Workspace Quick Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        lang={lang}
        tasks={state.tasks}
        events={state.events}
        notes={state.notes}
        links={state.links}
        transactions={state.finance.transactions}
        hideAmounts={state.finance.hideAmounts}
        onClose={() => setIsSearchOpen(false)}
        onNavigateTab={setActiveTab}
        onOpenFinanceSection={handleOpenFinanceSection}
      />

      {/* Tactile Action Confirmation Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 md:bottom-8 z-50 max-w-[90vw] px-4 py-2.5 rounded-2xl bg-[#26211B] dark:bg-[#F3EFE6] text-white dark:text-[#1A1714] border border-[#3C352C] dark:border-[#DFD8CA] shadow-lg text-xs font-medium inline-flex items-center gap-2 pointer-events-none"
        >
          <CheckCircle2 className="w-4 h-4 text-[#D9B64E] dark:text-[#284B2A] shrink-0" aria-hidden="true" />
          <span className="truncate">{toast.text}</span>
        </div>
      )}
    </div>
  );
}
