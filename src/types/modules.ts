export type NavTab = 'beranda' | 'tugas' | 'jadwal' | 'catatan' | 'keuangan' | 'lainnya';

export type ModuleId =
  | 'focus_hero'
  | 'shortcuts_grid'
  | 'agenda_today'
  | 'upcoming_deadlines'
  | 'mini_calendar'
  | 'habits_goals'
  | 'notes_journal'
  | 'important_links'
  | 'finance_overview';

export type ModuleCategory = 'produktivitas' | 'jadwal' | 'catatan' | 'keuangan';

export interface ModuleConfig {
  id: ModuleId;
  title: string;
  description: string;
  category: ModuleCategory;
  enabled: boolean;
  order: number;
  compact: boolean;
  accentHex: string;
  targetTab: NavTab;
}

export interface PersonaPreset {
  id: string;
  name: string;
  audience: string;
  summary: string;
  enabledModules: ModuleId[];
  moduleOrder: ModuleId[];
  compactDefaults: ModuleId[];
}

export type TaskPriority = 'tinggi' | 'sedang' | 'rendah';

export interface TaskItem {
  id: string;
  title: string;
  project: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string;
  priority: TaskPriority;
  completed: boolean;
  isRoutine?: boolean;
  routineInterval?: string;
}

export type EventCategory = 'kerja' | 'rutin' | 'pribadi';

export interface ScheduleEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime?: string;
  category: EventCategory;
  location?: string;
  completed?: boolean;
}

export type NoteKind = 'catatan' | 'refleksi' | 'rapat';

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  kind: NoteKind;
  folder: string;
  updatedAt: string;
  pinned?: boolean;
}

export interface HabitItem {
  id: string;
  title: string;
  targetLabel: string;
  streakDays: number;
  completedToday: boolean;
  progressPercent: number;
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  folder: string;
  description: string;
}

export type FinanceMenuSection =
  | 'ringkasan'
  | 'transaksi'
  | 'anggaran'
  | 'utang'
  | 'goal'
  | 'aset'
  | 'alokasi'
  | 'wallet'
  | 'rutin'
  | 'laporan';

export interface WalletItem {
  id: string;
  name: string;
  owner: string;
  balance: number;
}

export interface TransactionItem {
  id: string;
  title: string;
  amount: number;
  type: 'keluar' | 'masuk';
  category: string;
  walletId: string;
  date: string;
  owner: string;
  isRoutine?: boolean;
}

export interface BudgetCategoryItem {
  id: string;
  name: string;
  limit: number;
  spent: number;
}

export interface FinanceGoalItem {
  id: string;
  title: string;
  target: number;
  saved: number;
  deadline: string;
}

export interface AssetItem {
  id: string;
  name: string;
  kind: string;
  value: number;
  owner: string;
}

export interface DebtItem {
  id: string;
  title: string;
  amount: number;
  kind: 'utang' | 'piutang';
  dueDate: string;
  settled: boolean;
}

export interface MonthlyFinanceSnapshot {
  monthKey: string; // YYYY-MM
  labelId: string;
  labelEn: string;
  income: number;
  expense: number;
  netWorth: number;
}

export interface FinanceState {
  hideAmounts: boolean;
  deltaLastMonth: number;
  wallets: WalletItem[];
  transactions: TransactionItem[];
  budgets: BudgetCategoryItem[];
  goals: FinanceGoalItem[];
  assets: AssetItem[];
  debts: DebtItem[];
  monthlyHistory?: MonthlyFinanceSnapshot[];
}

export interface WorkspaceState {
  userName: string;
  workspaceLabel: string;
  activePresetId: string;
  modules: ModuleConfig[];
  tasks: TaskItem[];
  events: ScheduleEvent[];
  notes: NoteItem[];
  habits: HabitItem[];
  links: LinkItem[];
  finance: FinanceState;
  dismissedBanner: boolean;
}
