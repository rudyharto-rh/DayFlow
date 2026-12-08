import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileBarChart2,
  Handshake,
  LayoutGrid,
  Pencil,
  PieChart,
  Plus,
  Receipt,
  Repeat,
  Search,
  Target,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  AssetItem,
  BudgetCategoryItem,
  DebtItem,
  FinanceGoalItem,
  FinanceMenuSection,
  FinanceState,
  TransactionItem,
  WalletItem,
} from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { formatShortDateLabel, getShortMonthName, parseIsoParts } from '../utils/date';
import { AppLang, DICTIONARY } from '../i18n/translations';
import { FinanceAnalyticsDashboard } from './FinanceAnalyticsDashboard';

export function formatRupiah(amount: number, hidden = false): string {
  if (hidden) return 'Rp ••••••••';
  return `Rp ${Math.abs(amount).toLocaleString('id-ID')}`;
}

export function formatCompactJt(amount: number, hidden = false): string {
  if (hidden) return 'Rp •••';
  if (amount === 0) return 'Rp0';
  if (Math.abs(amount) >= 1_000_000) {
    const jt = amount / 1_000_000;
    const formatted = Number.isInteger(jt) ? jt.toString() : jt.toFixed(1).replace('.', ',');
    return `Rp${formatted}jt`;
  }
  return `Rp${amount.toLocaleString('id-ID')}`;
}

const FINANCE_MENU_ITEMS: Array<{
  id: Exclude<FinanceMenuSection, 'ringkasan'>;
  color: string;
  icon: typeof Receipt;
}> = [
  { id: 'transaksi', color: '#26211B', icon: Receipt },
  { id: 'anggaran', color: '#C7A23A', icon: LayoutGrid },
  { id: 'utang', color: '#B36352', icon: Handshake },
  { id: 'goal', color: '#4F8254', icon: Target },
  { id: 'aset', color: '#6B7CA4', icon: TrendingUp },
  { id: 'alokasi', color: '#56858C', icon: PieChart },
  { id: 'wallet', color: '#425C78', icon: ArrowLeftRight },
  { id: 'rutin', color: '#C47E3A', icon: Repeat },
  { id: 'laporan', color: '#7D8A38', icon: FileBarChart2 },
];

interface FinanceModuleProps {
  finance: FinanceState;
  lang: AppLang;
  compact?: boolean;
  onToggleHide: () => void;
  onOpenFinanceSection: (section: FinanceMenuSection) => void;
  onOpenCustomizer: () => void;
}

export const FinanceModule: React.FC<FinanceModuleProps> = ({
  finance,
  lang,
  compact = false,
  onToggleHide,
  onOpenFinanceSection,
  onOpenCustomizer,
}) => {
  const t = DICTIONARY[lang].finance;
  const todayParts = parseIsoParts(TODAY_ISO);
  const prevMonthNum = todayParts.month === 1 ? 12 : todayParts.month - 1;
  const prevMonthShort = getShortMonthName(prevMonthNum, lang);
  const todayShortLabel = formatShortDateLabel(TODAY_ISO, lang);

  const walletTotal = useMemo(
    () => finance.wallets.reduce((sum, w) => sum + w.balance, 0),
    [finance.wallets]
  );
  const assetTotal = useMemo(
    () => finance.assets.reduce((sum, a) => sum + a.value, 0),
    [finance.assets]
  );
  const totalHarta = walletTotal + assetTotal;

  const totalUtang = useMemo(
    () =>
      finance.debts
        .filter((d) => d.kind === 'utang' && !d.settled)
        .reduce((sum, d) => sum + d.amount, 0),
    [finance.debts]
  );

  const netWorth = totalHarta - totalUtang;

  const ownerTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of finance.wallets) {
      map.set(w.owner, (map.get(w.owner) ?? 0) + w.balance);
    }
    for (const a of finance.assets) {
      map.set(a.owner, (map.get(a.owner) ?? 0) + a.value);
    }
    return Array.from(map.entries());
  }, [finance.wallets, finance.assets]);

  const ownerColors = ['#B86B77', '#5E8E95', '#C7A23A', '#9B968B'];
  const visibleMenu = compact ? FINANCE_MENU_ITEMS.slice(0, 6) : FINANCE_MENU_ITEMS;

  const sparkPoints = useMemo(() => {
    const vals = [...(finance.monthlyHistory ?? []).map((m) => m.netWorth), netWorth];
    if (vals.length < 2) return '';
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = Math.max(1, max - min);
    return vals
      .map((v, i) => {
        const x = (i / (vals.length - 1)) * 78 + 3;
        const y = 24 - ((v - min) / span) * 18;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [finance.monthlyHistory, netWorth]);

  return (
    <section aria-label={t.menuTitle} className="space-y-5">
      <div className="rounded-3xl bg-[#284B2A] dark:bg-[#1E3A20] text-white p-6 md:p-7 border border-[#203D22] dark:border-[#2C532F] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#C6D6C4] tracking-wide">
              {t.balanceSheetTitle(todayShortLabel)}
            </p>
            <p className="text-xs text-[#E3ECE2] pt-2">{t.netWorth}</p>
            <h3 className="text-3xl md:text-4xl font-bold tracking-tight tabular-nums text-white">
              {formatRupiah(netWorth, finance.hideAmounts)}
            </h3>
            <p className="text-xs text-[#C6D6C4]">{t.netWorthSub}</p>
          </div>

          <button
            type="button"
            onClick={onToggleHide}
            aria-label={finance.hideAmounts ? t.show : t.hide}
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
          >
            {finance.hideAmounts ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 p-4 space-y-1">
            <p className="text-xs font-medium text-[#E5EDE4]">{t.assetsLabel}</p>
            <p className="text-[11px] text-[#C6D6C4]">{t.assetsOwned}</p>
            <p className="text-base md:text-lg font-semibold tabular-nums pt-0.5">
              {formatRupiah(totalHarta, finance.hideAmounts)}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 space-y-1">
            <p className="text-xs font-medium text-[#E5EDE4]">{t.debtLabel}</p>
            <p className="text-[11px] text-[#C6D6C4]">{t.debtOwed}</p>
            <p className="text-base md:text-lg font-semibold tabular-nums pt-0.5">
              {formatRupiah(totalUtang, finance.hideAmounts)}
            </p>
          </div>
        </div>

        {!compact && ownerTotals.length > 0 && (
          <div className="rounded-2xl bg-white/10 p-4 space-y-2">
            <p className="text-[11px] font-medium text-[#C6D6C4] tracking-wide">
              {t.assetsByOwner}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              {ownerTotals.map(([owner, amount], idx) => (
                <div key={owner} className="inline-flex items-center gap-2 tabular-nums">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: ownerColors[idx % ownerColors.length] }}
                    aria-hidden="true"
                  />
                  <span className="text-[#E5EDE4]">{owner}</span>
                  <span className="font-semibold text-white">
                    {formatCompactJt(amount, finance.hideAmounts)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-[#E5EDE4] tabular-nums">
              {finance.deltaLastMonth >= 0 ? '▲' : '▼'}{' '}
              {formatCompactJt(Math.abs(finance.deltaLastMonth), finance.hideAmounts)}{' '}
              {t.vsLastMonth(prevMonthShort)}
            </div>
            {sparkPoints && (
              <button
                type="button"
                onClick={() => onOpenFinanceSection('laporan')}
                aria-label={t.dashboard.cashflowChartTitle}
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 84 28" className="w-16 h-5" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke="#C7A23A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparkPoints}
                  />
                </svg>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenFinanceSection('laporan')}
            className="text-xs font-semibold text-white hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t.viewFullSheet}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            {t.menuTitle}
          </h3>
          <button
            type="button"
            onClick={onOpenCustomizer}
            className="text-xs font-medium text-[#736B60] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t.customize}</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-3">
          {visibleMenu.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenFinanceSection(item.id)}
                className="flex flex-col items-center gap-2 p-2 rounded-2xl hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] transition-colors cursor-pointer group"
              >
                <span
                  className="w-13 h-13 rounded-2xl text-white flex items-center justify-center transition-transform group-hover:-translate-y-0.5 border border-white/10"
                  style={{ backgroundColor: item.color }}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium text-[#3B342C] dark:text-[#DDD6CA] text-center leading-tight">
                  {t.menuLabels[item.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

interface FinanceWorkspaceViewProps {
  finance: FinanceState;
  lang: AppLang;
  initialSection?: FinanceMenuSection;
  onBackToHome: () => void;
  onToggleHide: () => void;
  onAddTransactionPrompt: () => void;
  onToggleDebtSettled: (id: string) => void;
  onAddGoalContribution: (id: string, amount: number) => void;
  onSetWalletBalance: (walletId: string, balance: number) => void;
  onAddWallet: (payload: { name: string; owner: string; balance: number }) => void;
  onUpdateWallet: (wallet: WalletItem) => void;
  onDeleteWallet: (id: string) => void;
  onTransferWallet: (payload: { fromWalletId: string; toWalletId: string; amount: number }) => void;
  onUpdateTransaction: (tx: TransactionItem) => void;
  onDeleteTransaction: (id: string) => void;
  onSaveBudget: (budget: Omit<BudgetCategoryItem, 'id'> & { id?: string }) => void;
  onDeleteBudget: (id: string) => void;
  onSaveGoal: (goal: Omit<FinanceGoalItem, 'id'> & { id?: string }) => void;
  onDeleteGoal: (id: string) => void;
  onSaveAsset: (asset: Omit<AssetItem, 'id'> & { id?: string }) => void;
  onDeleteAsset: (id: string) => void;
  onSaveDebt: (debt: Omit<DebtItem, 'id'> & { id?: string }) => void;
  onDeleteDebt: (id: string) => void;
  onNotify?: (message: string) => void;
}

export const FinanceWorkspaceView: React.FC<FinanceWorkspaceViewProps> = ({
  finance,
  lang,
  initialSection = 'ringkasan',
  onBackToHome,
  onToggleHide,
  onAddTransactionPrompt,
  onToggleDebtSettled,
  onAddGoalContribution,
  onAddWallet,
  onUpdateWallet,
  onDeleteWallet,
  onTransferWallet,
  onUpdateTransaction,
  onDeleteTransaction,
  onSaveBudget,
  onDeleteBudget,
  onSaveGoal,
  onDeleteGoal,
  onSaveAsset,
  onDeleteAsset,
  onSaveDebt,
  onDeleteDebt,
  onNotify,
}) => {
  const t = DICTIONARY[lang].finance;
  const [section, setSection] = useState<FinanceMenuSection>(initialSection);

  // Transaction Search & Filter State
  const [txQuery, setTxQuery] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<'semua' | 'masuk' | 'keluar'>('semua');
  const [txWalletFilter, setTxWalletFilter] = useState<string>('semua');

  // Wallet & Opening Balance Modal State
  const [isOpeningModalOpen, setIsOpeningModalOpen] = useState(false);
  const [walletDrafts, setWalletDrafts] = useState<
    Record<string, { name: string; owner: string; balance: string }>
  >({});
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletOwner, setNewWalletOwner] = useState('');
  const [newWalletBalance, setNewWalletBalance] = useState('');

  // Transfer Modal State
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [fromWalletId, setFromWalletId] = useState('');
  const [toWalletId, setToWalletId] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferError, setTransferError] = useState('');

  // Edit Transaction Modal State
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
  const [txTitle, setTxTitle] = useState('');
  const [txType, setTxType] = useState<'keluar' | 'masuk'>('keluar');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('');
  const [txWalletId, setTxWalletId] = useState('');
  const [txDate, setTxDate] = useState('');
  const [txIsRoutine, setTxIsRoutine] = useState(false);

  // Add/Edit Budget Modal State
  const [budgetModal, setBudgetModal] = useState<{ open: boolean; item: BudgetCategoryItem | null }>({
    open: false,
    item: null,
  });
  const [budgetName, setBudgetName] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [budgetSpent, setBudgetSpent] = useState('');

  // Add/Edit Goal Modal State
  const [goalModal, setGoalModal] = useState<{ open: boolean; item: FinanceGoalItem | null }>({
    open: false,
    item: null,
  });
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');

  // Custom Goal Deposit Modal State
  const [depositGoal, setDepositGoal] = useState<FinanceGoalItem | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  // Add/Edit Asset Modal State
  const [assetModal, setAssetModal] = useState<{ open: boolean; item: AssetItem | null }>({
    open: false,
    item: null,
  });
  const [assetName, setAssetName] = useState('');
  const [assetKind, setAssetKind] = useState('');
  const [assetValue, setAssetValue] = useState('');
  const [assetOwner, setAssetOwner] = useState('');

  // Add/Edit Debt Modal State
  const [debtModal, setDebtModal] = useState<{ open: boolean; item: DebtItem | null }>({
    open: false,
    item: null,
  });
  const [debtTitle, setDebtTitle] = useState('');
  const [debtKind, setDebtKind] = useState<'utang' | 'piutang'>('utang');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDueDate, setDebtDueDate] = useState('');

  const openBalanceModal = () => {
    const drafts: Record<string, { name: string; owner: string; balance: string }> = {};
    for (const w of finance.wallets) {
      drafts[w.id] = { name: w.name, owner: w.owner, balance: String(w.balance) };
    }
    setWalletDrafts(drafts);
    setNewWalletName('');
    setNewWalletOwner('');
    setNewWalletBalance('');
    setIsOpeningModalOpen(true);
  };

  const handleAddNewWalletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newWalletName.trim();
    if (!trimmedName) return;
    const parsedBalance = Math.max(0, Number(newWalletBalance.replace(/[^0-9]/g, '')) || 0);
    onAddWallet({
      name: trimmedName,
      owner: newWalletOwner.trim() || (lang === 'en' ? 'Personal' : 'Pribadi'),
      balance: parsedBalance,
    });
    setNewWalletName('');
    setNewWalletOwner('');
    setNewWalletBalance('');
  };

  const openTransferModal = () => {
    setFromWalletId(finance.wallets[0]?.id ?? '');
    setToWalletId(finance.wallets[1]?.id ?? finance.wallets[0]?.id ?? '');
    setTransferAmount('');
    setTransferError('');
    setIsTransferOpen(true);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTransferError('');
    if (!fromWalletId || !toWalletId || fromWalletId === toWalletId) {
      setTransferError(t.transferSameWalletErr);
      return;
    }
    const amt = Number(transferAmount.replace(/[^0-9]/g, '')) || 0;
    if (amt <= 0) {
      setTransferError(t.transferInvalidAmountErr);
      return;
    }
    const source = finance.wallets.find((w) => w.id === fromWalletId);
    if (!source || amt > source.balance) {
      setTransferError(t.transferInsufficientErr);
      return;
    }
    onTransferWallet({ fromWalletId, toWalletId, amount: amt });
    setIsTransferOpen(false);
  };

  const openEditTxModal = (tx: TransactionItem) => {
    setEditingTx(tx);
    setTxTitle(tx.title);
    setTxType(tx.type);
    setTxAmount(String(tx.amount));
    setTxCategory(tx.category);
    setTxWalletId(tx.walletId);
    setTxDate(tx.date);
    setTxIsRoutine(Boolean(tx.isRoutine));
  };

  const handleSaveTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTx || !txTitle.trim()) return;
    const amt = Math.max(0, Number(txAmount.replace(/[^0-9]/g, '')) || 0);
    const chosenWallet = finance.wallets.find((w) => w.id === txWalletId);
    onUpdateTransaction({
      ...editingTx,
      title: txTitle.trim(),
      type: txType,
      amount: amt,
      category: txCategory.trim() || editingTx.category,
      walletId: txWalletId || editingTx.walletId,
      date: txDate || TODAY_ISO,
      owner: chosenWallet?.owner ?? editingTx.owner,
      isRoutine: txIsRoutine,
    });
    setEditingTx(null);
  };

  const openBudgetModal = (item: BudgetCategoryItem | null) => {
    setBudgetModal({ open: true, item });
    setBudgetName(item?.name ?? '');
    setBudgetLimit(item ? String(item.limit) : '');
    setBudgetSpent(item ? String(item.spent) : '0');
  };

  const handleSaveBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!budgetName.trim()) return;
    onSaveBudget({
      id: budgetModal.item?.id,
      name: budgetName.trim(),
      limit: Math.max(0, Number(budgetLimit.replace(/[^0-9]/g, '')) || 0),
      spent: Math.max(0, Number(budgetSpent.replace(/[^0-9]/g, '')) || 0),
    });
    setBudgetModal({ open: false, item: null });
  };

  const openGoalModal = (item: FinanceGoalItem | null) => {
    setGoalModal({ open: true, item });
    setGoalTitle(item?.title ?? '');
    setGoalTarget(item ? String(item.target) : '');
    setGoalSaved(item ? String(item.saved) : '0');
    setGoalDeadline(item?.deadline ?? '');
  };

  const handleSaveGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    onSaveGoal({
      id: goalModal.item?.id,
      title: goalTitle.trim(),
      target: Math.max(1, Number(goalTarget.replace(/[^0-9]/g, '')) || 0),
      saved: Math.max(0, Number(goalSaved.replace(/[^0-9]/g, '')) || 0),
      deadline: goalDeadline.trim() || '-',
    });
    setGoalModal({ open: false, item: null });
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoal) return;
    const amt = Math.max(0, Number(depositAmount.replace(/[^0-9]/g, '')) || 0);
    if (amt > 0) {
      onAddGoalContribution(depositGoal.id, amt);
    }
    setDepositGoal(null);
    setDepositAmount('');
  };

  const openAssetModal = (item: AssetItem | null) => {
    setAssetModal({ open: true, item });
    setAssetName(item?.name ?? '');
    setAssetKind(item?.kind ?? '');
    setAssetValue(item ? String(item.value) : '');
    setAssetOwner(item?.owner ?? (lang === 'en' ? 'Personal' : 'Pribadi'));
  };

  const handleSaveAssetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName.trim()) return;
    onSaveAsset({
      id: assetModal.item?.id,
      name: assetName.trim(),
      kind: assetKind.trim() || (lang === 'en' ? 'Investment' : 'Investasi'),
      value: Math.max(0, Number(assetValue.replace(/[^0-9]/g, '')) || 0),
      owner: assetOwner.trim() || (lang === 'en' ? 'Personal' : 'Pribadi'),
    });
    setAssetModal({ open: false, item: null });
  };

  const openDebtModal = (item: DebtItem | null) => {
    setDebtModal({ open: true, item });
    setDebtTitle(item?.title ?? '');
    setDebtKind(item?.kind ?? 'utang');
    setDebtAmount(item ? String(item.amount) : '');
    setDebtDueDate(item?.dueDate ?? TODAY_ISO);
  };

  const handleSaveDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!debtTitle.trim()) return;
    onSaveDebt({
      id: debtModal.item?.id,
      title: debtTitle.trim(),
      kind: debtKind,
      amount: Math.max(0, Number(debtAmount.replace(/[^0-9]/g, '')) || 0),
      dueDate: debtDueDate || TODAY_ISO,
      settled: debtModal.item?.settled ?? false,
    });
    setDebtModal({ open: false, item: null });
  };

  const walletTotal = finance.wallets.reduce((sum, w) => sum + w.balance, 0);
  const assetTotal = finance.assets.reduce((sum, a) => sum + a.value, 0);
  const totalUtang = finance.debts
    .filter((d) => d.kind === 'utang' && !d.settled)
    .reduce((sum, d) => sum + d.amount, 0);

  const totalMasuk = finance.transactions
    .filter((tx) => tx.type === 'masuk')
    .reduce((s, tx) => s + tx.amount, 0);
  const totalKeluar = finance.transactions
    .filter((tx) => tx.type === 'keluar')
    .reduce((s, tx) => s + tx.amount, 0);

  const displayedTransactions = useMemo(() => {
    const q = txQuery.trim().toLowerCase();
    return finance.transactions.filter((tx) => {
      if (section === 'rutin' && !tx.isRoutine) return false;
      if (txTypeFilter !== 'semua' && tx.type !== txTypeFilter) return false;
      if (txWalletFilter !== 'semua' && tx.walletId !== txWalletFilter) return false;
      if (q) {
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          tx.owner.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [finance.transactions, section, txQuery, txTypeFilter, txWalletFilter]);

  const filteredMasuk = useMemo(
    () =>
      displayedTransactions
        .filter((tx) => tx.type === 'masuk')
        .reduce((s, tx) => s + tx.amount, 0),
    [displayedTransactions]
  );

  const filteredKeluar = useMemo(
    () =>
      displayedTransactions
        .filter((tx) => tx.type === 'keluar')
        .reduce((s, tx) => s + tx.amount, 0),
    [displayedTransactions]
  );

  const hasActiveTxFilters =
    txQuery.trim().length > 0 || txTypeFilter !== 'semua' || txWalletFilter !== 'semua';

  const handleExportTransactionsCsv = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Wallet', 'Owner', 'Routine'];
    const escapeCell = (val: string | number | boolean) =>
      `"${String(val).replace(/"/g, '""')}"`;
    const rows = displayedTransactions.map((tx) => {
      const walletName = finance.wallets.find((w) => w.id === tx.walletId)?.name ?? 'Wallet';
      return [
        tx.date,
        tx.title,
        tx.category,
        tx.type === 'masuk' ? 'Income' : 'Expense',
        tx.amount,
        walletName,
        tx.owner,
        tx.isRoutine ? 'Yes' : 'No',
      ]
        .map(escapeCell)
        .join(',');
    });
    const csvContent = `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dayflow-transactions-${TODAY_ISO}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify?.(DICTIONARY[lang].toasts.csvExported);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToHome}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.backHome}</span>
          </button>
          <div>
            <h2 className="text-lg font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.workspaceTitle}
            </h2>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
              {t.walletsLabel} {formatRupiah(walletTotal, finance.hideAmounts)} · {t.assetsShort}{' '}
              {formatRupiah(assetTotal, finance.hideAmounts)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleHide}
            className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {finance.hideAmounts ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{finance.hideAmounts ? t.show : t.hide}</span>
          </button>
          <button
            type="button"
            onClick={openTransferModal}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>{t.transferBtn}</span>
          </button>
          <button
            type="button"
            onClick={openBalanceModal}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#284B2A] hover:bg-[#1F3C21] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Wallet className="w-4 h-4" aria-hidden="true" />
            <span>{t.openingBalanceBtn}</span>
          </button>
          <button
            type="button"
            onClick={onAddTransactionPrompt}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.recordTx}</span>
          </button>
        </div>
      </div>

      {finance.wallets.length === 0 && (
        <div className="rounded-3xl bg-[#F4EEDB] dark:bg-[#2A2417] border border-dashed border-[#C7A23A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.openingBalanceTitle}
            </p>
            <p className="text-xs text-[#5C544B] dark:text-[#CCC2B2]">{t.emptyWallets}</p>
          </div>
          <button
            type="button"
            onClick={openBalanceModal}
            className="min-h-[38px] px-4 py-2 rounded-xl bg-[#284B2A] hover:bg-[#1F3C21] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wallet className="w-4 h-4" aria-hidden="true" />
            <span>{t.openingBalanceBtn}</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {(Object.keys(t.sectionTabs) as FinanceMenuSection[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
              section === id
                ? 'bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] border-[#26211B] dark:border-[#E7E1D6]'
                : 'bg-white dark:bg-[#1F1C18] text-[#5C544B] dark:text-[#C9C1B4] border-[#E6E1D6] dark:border-[#2F2B25] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D]'
            }`}
          >
            {t.sectionTabs[id]}
          </button>
        ))}
      </div>

      {(section === 'ringkasan' || section === 'laporan' || section === 'alokasi') && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-[#284B2A] dark:bg-[#1E3A20] text-white p-6 space-y-1">
            <p className="text-xs text-[#C6D6C4]">{t.netWorth}</p>
            <p className="text-2xl font-bold tabular-nums">
              {formatRupiah(walletTotal + assetTotal - totalUtang, finance.hideAmounts)}
            </p>
            <p className="text-xs text-[#C6D6C4] pt-2">{t.netWorthSummarySub}</p>
          </div>
          <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-6 space-y-1">
            <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.incomeMonth}</p>
            <p className="text-2xl font-bold text-[#2A4D2E] dark:text-[#86C48B] tabular-nums">
              +{formatRupiah(totalMasuk, finance.hideAmounts)}
            </p>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093] pt-2">{t.incomeSub}</p>
          </div>
          <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-6 space-y-1">
            <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.expenseMonth}</p>
            <p className="text-2xl font-bold text-[#B36352] dark:text-[#E3907E] tabular-nums">
              -{formatRupiah(totalKeluar, finance.hideAmounts)}
            </p>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093] pt-2">{t.expenseSub}</p>
          </div>
        </div>
      )}

      {(section === 'ringkasan' || section === 'laporan' || section === 'alokasi') && (
        <FinanceAnalyticsDashboard
          key={section === 'alokasi' ? 'alokasi' : 'overview'}
          finance={finance}
          lang={lang}
          section={section}
        />
      )}

      {(section === 'ringkasan' || section === 'transaksi' || section === 'rutin') && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {section === 'rutin' ? t.routineTxTitle : t.recentTxTitle}
              </h3>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                {t.recordsCount(displayedTransactions.length)}
                {displayedTransactions.length > 0 && (
                  <>
                    {' · '}
                    <span className="text-[#2A4D2E] dark:text-[#86C48B]">
                      {t.filteredInLabel} +{formatRupiah(filteredMasuk, finance.hideAmounts)}
                    </span>
                    {' · '}
                    <span className="text-[#B36352] dark:text-[#E3907E]">
                      {t.filteredOutLabel} -{formatRupiah(filteredKeluar, finance.hideAmounts)}
                    </span>
                  </>
                )}
              </p>
            </div>

            {finance.transactions.length > 0 && (
              <button
                type="button"
                onClick={handleExportTransactionsCsv}
                className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.exportCsvBtn}</span>
              </button>
            )}
          </div>

          {finance.transactions.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#877E72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={txQuery}
                  onChange={(e) => setTxQuery(e.target.value)}
                  placeholder={t.txSearchPh}
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] placeholder:text-[#8B8276] focus:outline-none focus:border-[#26211B] dark:focus:border-[#C7A23A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
                  {(
                    [
                      ['semua', t.txTypeAll],
                      ['masuk', t.txTypeIn],
                      ['keluar', t.txTypeOut],
                    ] as const
                  ).map(([kind, label]) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setTxTypeFilter(kind)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                        txTypeFilter === kind
                          ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                          : 'text-[#6D655A] dark:text-[#A8A093]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {finance.wallets.length > 1 && (
                  <select
                    aria-label={t.txWalletLabel}
                    value={txWalletFilter}
                    onChange={(e) => setTxWalletFilter(e.target.value)}
                    className="h-9 px-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] cursor-pointer"
                  >
                    <option value="semua">{t.allWalletsOption}</option>
                    {finance.wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                )}

                {hasActiveTxFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setTxQuery('');
                      setTxTypeFilter('semua');
                      setTxWalletFilter('semua');
                    }}
                    className="text-xs font-medium text-[#2A4D2E] dark:text-[#86C48B] hover:underline cursor-pointer whitespace-nowrap px-1"
                  >
                    {t.clearFilters}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
            {displayedTransactions.map((tx) => {
              const wallet = finance.wallets.find((w) => w.id === tx.walletId);
              return (
                <div
                  key={tx.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                      {tx.title}
                    </p>
                    <p className="text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5 truncate">
                      {tx.category} · {tx.date} · {wallet?.name ?? 'Wallet'} · {tx.owner}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        tx.type === 'masuk'
                          ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                          : 'text-[#26211B] dark:text-[#F3EFE6]'
                      }`}
                    >
                      {tx.type === 'masuk' ? '+' : '-'}
                      {formatRupiah(tx.amount, finance.hideAmounts)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEditTxModal(tx)}
                      aria-label={`${t.editBtn}: ${tx.title}`}
                      className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx.id)}
                      aria-label={`${t.deleteBtn}: ${tx.title}`}
                      className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {displayedTransactions.length === 0 && (
              <p className="py-6 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                {t.emptyTx}
              </p>
            )}
          </div>
        </section>
      )}

      {section === 'anggaran' && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.budgetsTitle}
            </h3>
            <button
              type="button"
              onClick={() => openBudgetModal(null)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.addBudgetBtn}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {finance.budgets.map((b) => {
              const pct = b.limit > 0 ? Math.min(100, Math.round((b.spent / b.limit) * 100)) : 0;
              return (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-medium text-[#26211B] dark:text-[#F3EFE6]">
                    <span className="truncate">{b.name}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xs tabular-nums text-[#736B60] dark:text-[#A8A093] mr-1">
                        {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => openBudgetModal(b)}
                        aria-label={`${t.editBtn}: ${b.name}`}
                        className="w-7 h-7 rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-white dark:hover:bg-[#1F1C18] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBudget(b.id)}
                        aria-label={`${t.deleteBtn}: ${b.name}`}
                        className="w-7 h-7 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-white dark:hover:bg-[#1F1C18] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-[#E6E1D6] dark:bg-[#36312A] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C7A23A]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                    {t.usedOf(
                      formatRupiah(b.spent, finance.hideAmounts),
                      formatRupiah(b.limit, finance.hideAmounts)
                    )}
                  </p>
                </div>
              );
            })}
          </div>
          {finance.budgets.length === 0 && (
            <p className="py-4 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
              {t.emptyBudgets}
            </p>
          )}
        </section>
      )}

      {(section === 'goal' || section === 'ringkasan') && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.goalsTitle}
            </h3>
            <button
              type="button"
              onClick={() => openGoalModal(null)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.addGoalBtn}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {finance.goals.map((g) => {
              const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
              return (
                <div
                  key={g.id}
                  className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6] truncate">
                        {g.title}
                      </p>
                      <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                        {t.targetPrefix} {g.deadline}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onAddGoalContribution(g.id, 500000)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#4F8254] text-white text-xs font-medium cursor-pointer hover:bg-[#3F6B43]"
                      >
                        +Rp 500rb
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDepositGoal(g);
                          setDepositAmount('');
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] hover:bg-[#EFECE3] dark:hover:bg-[#2D2822] cursor-pointer"
                      >
                        {t.customDepositBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => openGoalModal(g)}
                        aria-label={`${t.editBtn}: ${g.title}`}
                        className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-white dark:hover:bg-[#1F1C18] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(g.id)}
                        aria-label={`${t.deleteBtn}: ${g.title}`}
                        className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-white dark:hover:bg-[#1F1C18] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-[#E6E1D6] dark:bg-[#36312A] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4F8254]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#5C544B] dark:text-[#C9C1B4] tabular-nums">
                    {t.collected(
                      formatRupiah(g.saved, finance.hideAmounts),
                      formatRupiah(g.target, finance.hideAmounts),
                      pct
                    )}
                  </p>
                </div>
              );
            })}
          </div>
          {finance.goals.length === 0 && (
            <p className="py-4 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
              {t.emptyGoals}
            </p>
          )}
        </section>
      )}

      {(section === 'aset' || section === 'wallet') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.walletsTitle}
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={openTransferModal}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.transferBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={openBalanceModal}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.openingBalanceBtn}</span>
                </button>
              </div>
            </div>
            <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
              {finance.wallets.map((w) => (
                <div key={w.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                      {w.name}
                    </p>
                    <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                      {t.ownerPrefix}: {w.owner}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-sm font-semibold tabular-nums text-[#26211B] dark:text-[#F3EFE6] mr-1">
                      {formatRupiah(w.balance, finance.hideAmounts)}
                    </span>
                    <button
                      type="button"
                      onClick={openBalanceModal}
                      aria-label={t.editBalanceBtn}
                      className="w-8 h-8 rounded-lg hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center text-[#736B60] dark:text-[#A8A093] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWallet(w.id)}
                      aria-label={`${t.deleteWalletBtn}: ${w.name}`}
                      className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {finance.wallets.length === 0 && (
                <p className="py-6 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                  {t.emptyWallets}
                </p>
              )}
            </div>
          </section>

          <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.assetsTitle}
              </h3>
              <button
                type="button"
                onClick={() => openAssetModal(null)}
                className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.addAssetBtn}</span>
              </button>
            </div>
            <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
              {finance.assets.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                      {a.name}
                    </p>
                    <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                      {a.kind} · {a.owner}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-sm font-semibold tabular-nums text-[#26211B] dark:text-[#F3EFE6] mr-1">
                      {formatRupiah(a.value, finance.hideAmounts)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openAssetModal(a)}
                      aria-label={`${t.editBtn}: ${a.name}`}
                      className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAsset(a.id)}
                      aria-label={`${t.deleteBtn}: ${a.name}`}
                      className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {finance.assets.length === 0 && (
                <p className="py-6 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                  {t.emptyAssets}
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {section === 'utang' && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.debtsTitle}
            </h3>
            <button
              type="button"
              onClick={() => openDebtModal(null)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.addDebtBtn}</span>
            </button>
          </div>
          <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
            {finance.debts.map((d) => (
              <div key={d.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      d.settled
                        ? 'line-through text-[#8B8276] dark:text-[#787166]'
                        : 'text-[#26211B] dark:text-[#F3EFE6]'
                    }`}
                  >
                    {d.title}
                  </p>
                  <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                    {d.kind === 'utang' ? t.debtPayable : t.debtReceivable} · {t.duePrefix}{' '}
                    {d.dueDate}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold tabular-nums text-[#26211B] dark:text-[#F3EFE6]">
                    {formatRupiah(d.amount, finance.hideAmounts)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleDebtSettled(d.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                      d.settled
                        ? 'bg-[#EFECE3] dark:bg-[#2E2A24] text-[#5C544B] dark:text-[#C9C1B4]'
                        : 'bg-[#2A4D2E] text-white'
                    }`}
                  >
                    {d.settled ? t.settled : t.markSettled}
                  </button>
                  <button
                    type="button"
                    onClick={() => openDebtModal(d)}
                    aria-label={`${t.editBtn}: ${d.title}`}
                    className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#26211B] dark:hover:text-[#F3EFE6] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDebt(d.id)}
                    aria-label={`${t.deleteBtn}: ${d.title}`}
                    className="w-8 h-8 rounded-lg text-[#8B8276] hover:text-[#B36352] hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {finance.debts.length === 0 && (
              <p className="py-6 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
                {t.emptyDebts}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Opening Balance & Wallets Modal */}
      {isOpeningModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.openingBalanceTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.openingBalanceTitle}
                </h3>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5">
                  {t.openingBalanceSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpeningModalOpen(false)}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              {finance.wallets.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                    {t.walletsTitle}
                  </p>
                  <div className="space-y-2.5">
                    {finance.wallets.map((w) => {
                      const draft = walletDrafts[w.id] ?? {
                        name: w.name,
                        owner: w.owner,
                        balance: String(w.balance),
                      };
                      return (
                        <div
                          key={w.id}
                          className="p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] space-y-2.5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              aria-label={t.walletNameLabel}
                              value={draft.name}
                              onChange={(e) =>
                                setWalletDrafts((prev) => ({
                                  ...prev,
                                  [w.id]: { ...draft, name: e.target.value },
                                }))
                              }
                              className="h-9 px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6]"
                            />
                            <input
                              type="text"
                              aria-label={t.ownerLabel}
                              value={draft.owner}
                              onChange={(e) =>
                                setWalletDrafts((prev) => ({
                                  ...prev,
                                  [w.id]: { ...draft, owner: e.target.value },
                                }))
                              }
                              className="h-9 px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="number"
                              min={0}
                              aria-label={`${w.name} ${t.initialBalanceLabel}`}
                              value={draft.balance}
                              onChange={(e) =>
                                setWalletDrafts((prev) => ({
                                  ...prev,
                                  [w.id]: { ...draft, balance: e.target.value },
                                }))
                              }
                              className="flex-1 h-9 px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const nextVal = Math.max(
                                  0,
                                  Number(draft.balance.replace(/[^0-9]/g, '')) || 0
                                );
                                onUpdateWallet({
                                  id: w.id,
                                  name: draft.name.trim() || w.name,
                                  owner: draft.owner.trim() || w.owner,
                                  balance: nextVal,
                                });
                              }}
                              className="min-h-[36px] px-3 rounded-xl bg-[#284B2A] hover:bg-[#1F3C21] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              {t.saveBalanceBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteWallet(w.id)}
                              aria-label={`${t.deleteWalletBtn}: ${w.name}`}
                              className="w-9 h-9 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-[#8B8276] hover:text-[#B36352] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <form
                onSubmit={handleAddNewWalletSubmit}
                className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] space-y-3"
              >
                <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.addWalletBtn}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                      {t.walletNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={newWalletName}
                      onChange={(e) => setNewWalletName(e.target.value)}
                      placeholder={t.walletNamePh}
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                      {t.ownerLabel}
                    </label>
                    <input
                      type="text"
                      value={newWalletOwner}
                      onChange={(e) => setNewWalletOwner(e.target.value)}
                      placeholder={t.ownerPh}
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="flex-1 space-y-1">
                    <label className="block text-[11px] font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                      {t.initialBalanceLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={newWalletBalance}
                      onChange={(e) => setNewWalletBalance(e.target.value)}
                      placeholder="1000000"
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.addWalletBtn}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Between Wallets Modal */}
      {isTransferOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.transferTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.transferTitle}
                </h3>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5">{t.transferSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsTransferOpen(false)}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {finance.wallets.length < 2 ? (
              <div className="p-6 space-y-4">
                <p className="text-xs text-[#5C544B] dark:text-[#C9C1B4] leading-relaxed">
                  {t.needTwoWalletsHint}
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsTransferOpen(false)}
                    className="min-h-[38px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsTransferOpen(false);
                      openBalanceModal();
                    }}
                    className="min-h-[38px] px-4 py-2 rounded-xl bg-[#284B2A] text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.openingBalanceBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleTransferSubmit} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.fromWalletLabel}
                  </label>
                  <select
                    value={fromWalletId}
                    onChange={(e) => setFromWalletId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    {finance.wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({formatRupiah(w.balance, finance.hideAmounts)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.toWalletLabel}
                  </label>
                  <select
                    value={toWalletId}
                    onChange={(e) => setToWalletId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    {finance.wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({formatRupiah(w.balance, finance.hideAmounts)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.transferAmountLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="250000"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>

                {transferError && (
                  <p className="text-xs font-medium text-[#B36352] dark:text-[#E3907E]">
                    {transferError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsTransferOpen(false)}
                    className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-5 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer"
                  >
                    {t.transferBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Edit Transaction Modal */}
      {editingTx && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.editTxTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.editTxTitle}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTx(null)}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTxSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.txDescLabel}
                </label>
                <input
                  type="text"
                  required
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.txTypeLabel}
                  </label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as 'keluar' | 'masuk')}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    <option value="keluar">{DICTIONARY[lang].quickCapture.expense}</option>
                    <option value="masuk">{DICTIONARY[lang].quickCapture.income}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.txAmountLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.txCategoryLabel}
                  </label>
                  <input
                    type="text"
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.txWalletLabel}
                  </label>
                  <select
                    value={txWalletId}
                    onChange={(e) => setTxWalletId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    {finance.wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.txDateLabel}
                </label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs text-[#26211B] dark:text-[#F3EFE6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={txIsRoutine}
                  onChange={(e) => setTxIsRoutine(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#284B2A]"
                />
                <span>{t.txRoutineLabel}</span>
              </label>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTx(null)}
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

      {/* Add/Edit Budget Modal */}
      {budgetModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={budgetModal.item ? t.editBudgetTitle : t.addBudgetTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {budgetModal.item ? t.editBudgetTitle : t.addBudgetTitle}
              </h3>
              <button
                type="button"
                onClick={() => setBudgetModal({ open: false, item: null })}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBudgetSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.budgetNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={budgetName}
                  onChange={(e) => setBudgetName(e.target.value)}
                  placeholder={t.budgetNamePh}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.budgetLimitLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={budgetLimit}
                    onChange={(e) => setBudgetLimit(e.target.value)}
                    placeholder="2000000"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.budgetSpentLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={budgetSpent}
                    onChange={(e) => setBudgetSpent(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBudgetModal({ open: false, item: null })}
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

      {/* Add/Edit Goal Modal */}
      {goalModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={goalModal.item ? t.editGoalTitle : t.addGoalTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {goalModal.item ? t.editGoalTitle : t.addGoalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setGoalModal({ open: false, item: null })}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGoalSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.goalNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder={t.goalNamePh}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.goalTargetLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="10000000"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.goalSavedLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={goalSaved}
                    onChange={(e) => setGoalSaved(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.goalDeadlineLabel}
                </label>
                <input
                  type="text"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  placeholder="Des 2027"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGoalModal({ open: false, item: null })}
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

      {/* Custom Goal Deposit Modal */}
      {depositGoal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.depositTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.depositTitle}
              </h3>
              <button
                type="button"
                onClick={() => setDepositGoal(null)}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleDepositSubmit} className="p-6 space-y-4">
              <p className="text-xs font-medium text-[#26211B] dark:text-[#F3EFE6]">
                {depositGoal.title}
              </p>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.depositAmountLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="250000"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDepositGoal(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#4F8254] hover:bg-[#3F6B43] text-white text-xs font-semibold cursor-pointer"
                >
                  {t.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Asset Modal */}
      {assetModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={assetModal.item ? t.editAssetTitle : t.addAssetTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {assetModal.item ? t.editAssetTitle : t.addAssetTitle}
              </h3>
              <button
                type="button"
                onClick={() => setAssetModal({ open: false, item: null })}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAssetSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.assetNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  placeholder={t.assetNamePh}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.assetKindLabel}
                  </label>
                  <input
                    type="text"
                    value={assetKind}
                    onChange={(e) => setAssetKind(e.target.value)}
                    placeholder={t.assetKindPh}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.ownerLabel}
                  </label>
                  <input
                    type="text"
                    value={assetOwner}
                    onChange={(e) => setAssetOwner(e.target.value)}
                    placeholder={t.ownerPh}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.assetValueLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={assetValue}
                  onChange={(e) => setAssetValue(e.target.value)}
                  placeholder="5000000"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssetModal({ open: false, item: null })}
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

      {/* Add/Edit Debt Modal */}
      {debtModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={debtModal.item ? t.editDebtTitle : t.addDebtTitle}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFECE3] dark:border-[#2F2B25] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {debtModal.item ? t.editDebtTitle : t.addDebtTitle}
              </h3>
              <button
                type="button"
                onClick={() => setDebtModal({ open: false, item: null })}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-xl hover:bg-[#F2EFE7] dark:hover:bg-[#2A2620] flex items-center justify-center text-[#5C544B] dark:text-[#C9C1B4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDebtSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.debtTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={debtTitle}
                  onChange={(e) => setDebtTitle(e.target.value)}
                  placeholder={t.debtTitlePh}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.debtKindLabel}
                  </label>
                  <select
                    value={debtKind}
                    onChange={(e) => setDebtKind(e.target.value as 'utang' | 'piutang')}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                  >
                    <option value="utang">{t.debtPayableOption}</option>
                    <option value="piutang">{t.debtReceivableOption}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                    {t.debtAmountLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={debtAmount}
                    onChange={(e) => setDebtAmount(e.target.value)}
                    placeholder="1500000"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] tabular-nums"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                  {t.debtDueLabel}
                </label>
                <input
                  type="date"
                  value={debtDueDate}
                  onChange={(e) => setDebtDueDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDebtModal({ open: false, item: null })}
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
