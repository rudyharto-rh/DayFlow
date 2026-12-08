import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronRight,
  Eye,
  EyeOff,
  FileBarChart2,
  Handshake,
  LayoutGrid,
  PieChart,
  Plus,
  Receipt,
  Repeat,
  Target,
  TrendingUp,
} from 'lucide-react';
import { FinanceMenuSection, FinanceState } from '../types/modules';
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
            <p className="text-xs text-[#C6D6C4] tracking-wide">{t.balanceSheetTitle}</p>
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

        {!compact && (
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
              ▲ {formatCompactJt(finance.deltaLastMonth, finance.hideAmounts)} {t.vsLastMonth}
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
}) => {
  const t = DICTIONARY[lang].finance;
  const [section, setSection] = useState<FinanceMenuSection>(initialSection);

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

        <div className="flex items-center gap-2">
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
            onClick={onAddTransactionPrompt}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.recordTx}</span>
          </button>
        </div>
      </div>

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
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {section === 'rutin' ? t.routineTxTitle : t.recentTxTitle}
            </h3>
            <span className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
              {t.recordsCount(finance.transactions.length)}
            </span>
          </div>
          <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
            {finance.transactions
              .filter((tx) => (section === 'rutin' ? tx.isRoutine : true))
              .map((tx) => {
                const wallet = finance.wallets.find((w) => w.id === tx.walletId);
                return (
                  <div
                    key={tx.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                        {tx.title}
                      </p>
                      <p className="text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5">
                        {tx.category} · {tx.date} · {wallet?.name ?? 'Wallet'} · {tx.owner}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-semibold tabular-nums shrink-0 ${
                        tx.type === 'masuk'
                          ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                          : 'text-[#26211B] dark:text-[#F3EFE6]'
                      }`}
                    >
                      {tx.type === 'masuk' ? '+' : '-'}
                      {formatRupiah(tx.amount, finance.hideAmounts)}
                    </span>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {section === 'anggaran' && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            {t.budgetsTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {finance.budgets.map((b) => {
              const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
              return (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] space-y-2.5"
                >
                  <div className="flex items-center justify-between text-sm font-medium text-[#26211B] dark:text-[#F3EFE6]">
                    <span>{b.name}</span>
                    <span className="text-xs tabular-nums text-[#736B60] dark:text-[#A8A093]">
                      {pct}%
                    </span>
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
        </section>
      )}

      {(section === 'goal' || section === 'ringkasan') && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            {t.goalsTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {finance.goals.map((g) => {
              const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
              return (
                <div
                  key={g.id}
                  className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                        {g.title}
                      </p>
                      <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                        {t.targetPrefix} {g.deadline}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddGoalContribution(g.id, 500000)}
                      className="px-3 py-1.5 rounded-xl bg-[#4F8254] text-white text-xs font-medium cursor-pointer hover:bg-[#3F6B43]"
                    >
                      +Rp 500rb
                    </button>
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
        </section>
      )}

      {(section === 'aset' || section === 'wallet') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.walletsTitle}
            </h3>
            <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
              {finance.wallets.map((w) => (
                <div key={w.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6]">
                      {w.name}
                    </p>
                    <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                      {t.ownerPrefix}: {w.owner}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-[#26211B] dark:text-[#F3EFE6]">
                    {formatRupiah(w.balance, finance.hideAmounts)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.assetsTitle}
            </h3>
            <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
              {finance.assets.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#26211B] dark:text-[#F3EFE6]">
                      {a.name}
                    </p>
                    <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                      {a.kind} · {a.owner}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-[#26211B] dark:text-[#F3EFE6]">
                    {formatRupiah(a.value, finance.hideAmounts)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {section === 'utang' && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-3">
          <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            {t.debtsTitle}
          </h3>
          <div className="divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
            {finance.debts.map((d) => (
              <div key={d.id} className="py-3 flex items-center justify-between gap-3">
                <div>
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
                <div className="flex items-center gap-3">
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
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
