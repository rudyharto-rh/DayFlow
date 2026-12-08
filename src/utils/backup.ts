import { BASE_MODULES, INITIAL_WORKSPACE_STATE } from '../data/initialData';
import { APP_NAME, APP_SLUG } from '../config/brand';
import { AppLang } from '../i18n/translations';
import { WorkspaceState } from '../types/modules';

export const BACKUP_FILE_NAME = `${APP_SLUG}-workspace-backup.json`;

export interface RangkaiBackupPayload {
  app: string;
  version: 1;
  exportedAt: string;
  theme?: 'light' | 'dark';
  lang?: AppLang;
  workspace: WorkspaceState;
}

export function createBackupPayload(
  workspace: WorkspaceState,
  theme: 'light' | 'dark',
  lang: AppLang
): RangkaiBackupPayload {
  return {
    app: APP_NAME,
    version: 1,
    exportedAt: new Date().toISOString(),
    theme,
    lang,
    workspace,
  };
}

export function normalizeImportedWorkspace(raw: Partial<WorkspaceState>): WorkspaceState {
  const mergedModules = BASE_MODULES.map((base) => {
    const existing = Array.isArray(raw.modules)
      ? raw.modules.find((m) => m && m.id === base.id)
      : undefined;
    return existing ?? base;
  });

  const rawFinance = raw.finance ?? INITIAL_WORKSPACE_STATE.finance;

  return {
    ...INITIAL_WORKSPACE_STATE,
    ...raw,
    userName:
      typeof raw.userName === 'string' && raw.userName.trim()
        ? raw.userName
        : INITIAL_WORKSPACE_STATE.userName,
    workspaceLabel:
      typeof raw.workspaceLabel === 'string'
        ? raw.workspaceLabel
        : INITIAL_WORKSPACE_STATE.workspaceLabel,
    activePresetId:
      typeof raw.activePresetId === 'string'
        ? raw.activePresetId
        : INITIAL_WORKSPACE_STATE.activePresetId,
    modules: mergedModules,
    tasks: Array.isArray(raw.tasks) ? raw.tasks : INITIAL_WORKSPACE_STATE.tasks,
    events: Array.isArray(raw.events) ? raw.events : INITIAL_WORKSPACE_STATE.events,
    notes: Array.isArray(raw.notes) ? raw.notes : INITIAL_WORKSPACE_STATE.notes,
    habits: Array.isArray(raw.habits) ? raw.habits : INITIAL_WORKSPACE_STATE.habits,
    links: Array.isArray(raw.links) ? raw.links : INITIAL_WORKSPACE_STATE.links,
    finance: {
      ...INITIAL_WORKSPACE_STATE.finance,
      ...rawFinance,
      wallets: Array.isArray(rawFinance.wallets)
        ? rawFinance.wallets
        : INITIAL_WORKSPACE_STATE.finance.wallets,
      transactions: Array.isArray(rawFinance.transactions)
        ? rawFinance.transactions
        : INITIAL_WORKSPACE_STATE.finance.transactions,
      budgets: Array.isArray(rawFinance.budgets)
        ? rawFinance.budgets
        : INITIAL_WORKSPACE_STATE.finance.budgets,
      goals: Array.isArray(rawFinance.goals)
        ? rawFinance.goals
        : INITIAL_WORKSPACE_STATE.finance.goals,
      assets: Array.isArray(rawFinance.assets)
        ? rawFinance.assets
        : INITIAL_WORKSPACE_STATE.finance.assets,
      debts: Array.isArray(rawFinance.debts)
        ? rawFinance.debts
        : INITIAL_WORKSPACE_STATE.finance.debts,
      monthlyHistory: Array.isArray(rawFinance.monthlyHistory)
        ? rawFinance.monthlyHistory
        : INITIAL_WORKSPACE_STATE.finance.monthlyHistory,
    },
  };
}

export function parseRangkaiBackupJson(text: string): RangkaiBackupPayload {
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON structure');
  }
  const obj = parsed as Partial<RangkaiBackupPayload> & {
    tasks?: unknown;
    finance?: unknown;
  };

  // Support both wrapped RangkaiBackupPayload and raw WorkspaceState
  const rawWorkspace =
    obj.workspace && typeof obj.workspace === 'object'
      ? obj.workspace
      : obj.tasks || obj.finance
        ? (obj as unknown as Partial<WorkspaceState>)
        : null;

  if (!rawWorkspace) {
    throw new Error('Missing workspace data');
  }

  return {
    app: APP_NAME,
    version: 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    theme: obj.theme === 'dark' || obj.theme === 'light' ? obj.theme : undefined,
    lang: obj.lang === 'en' || obj.lang === 'id' ? obj.lang : undefined,
    workspace: normalizeImportedWorkspace(rawWorkspace),
  };
}

export function downloadBackupJsonFile(payload: RangkaiBackupPayload): void {
  const datePart = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${APP_SLUG}-backup-${datePart}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
