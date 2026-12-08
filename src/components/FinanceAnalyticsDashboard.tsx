import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { FinanceMenuSection, FinanceState } from '../types/modules';
import { TODAY_ISO } from '../data/initialData';
import { getShortMonthName, parseIsoParts } from '../utils/date';
import { AppLang, DICTIONARY } from '../i18n/translations';
import { formatCompactJt, formatRupiah } from './FinanceModule';

interface FinanceAnalyticsDashboardProps {
  finance: FinanceState;
  lang: AppLang;
  section: FinanceMenuSection;
}

interface MonthSeriesPoint {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
  netWorth: number;
}

interface AllocationSlice {
  label: string;
  value: number;
  color: string;
}

const SLICE_PALETTE = ['#284B2A', '#C7A23A', '#56858C', '#B36352', '#6B7CA4'];

export const FinanceAnalyticsDashboard: React.FC<FinanceAnalyticsDashboardProps> = ({
  finance,
  lang,
  section,
}) => {
  const t = DICTIONARY[lang].finance;
  const d = t.dashboard;

  const [trendMode, setTrendMode] = useState<'cashflow' | 'networth'>('cashflow');
  const [mixMode, setMixMode] = useState<'expenses' | 'assets'>(
    section === 'alokasi' ? 'assets' : 'expenses'
  );
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(5);
  const [activeSliceIdx, setActiveSliceIdx] = useState<number | null>(null);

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
        .filter((debt) => debt.kind === 'utang' && !debt.settled)
        .reduce((sum, debt) => sum + debt.amount, 0),
    [finance.debts]
  );
  const currentNetWorth = totalHarta - totalUtang;

  const currentIncome = useMemo(
    () =>
      finance.transactions
        .filter((tx) => tx.type === 'masuk')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [finance.transactions]
  );
  const currentExpense = useMemo(
    () =>
      finance.transactions
        .filter((tx) => tx.type === 'keluar')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [finance.transactions]
  );

  const monthlySeries = useMemo<MonthSeriesPoint[]>(() => {
    const todayParts = parseIsoParts(TODAY_ISO);
    const currentMonthKey = `${todayParts.year}-${String(todayParts.month).padStart(2, '0')}`;
    const history = (finance.monthlyHistory ?? []).map((item) => ({
      monthKey: item.monthKey,
      label: lang === 'en' ? item.labelEn : item.labelId,
      income: item.income,
      expense: item.expense,
      netWorth: item.netWorth,
    }));

    return [
      ...history,
      {
        monthKey: currentMonthKey,
        label: getShortMonthName(todayParts.month, lang),
        income: currentIncome,
        expense: currentExpense,
        netWorth: currentNetWorth,
      },
    ];
  }, [finance.monthlyHistory, lang, currentIncome, currentExpense, currentNetWorth]);

  const safeMonthIdx = Math.min(selectedMonthIdx, monthlySeries.length - 1);
  const activeMonth = monthlySeries[safeMonthIdx];
  const prevMonth = safeMonthIdx > 0 ? monthlySeries[safeMonthIdx - 1] : null;
  const activeMonthYearLabel = `${activeMonth.label} ${activeMonth.monthKey.slice(0, 4)}`;

  const activeSurplus = activeMonth.income - activeMonth.expense;
  const momNetWorthDiff = prevMonth ? activeMonth.netWorth - prevMonth.netWorth : finance.deltaLastMonth;
  const momNetWorthPct =
    prevMonth && prevMonth.netWorth > 0
      ? ((momNetWorthDiff / prevMonth.netWorth) * 100).toFixed(1)
      : '0.0';

  // KPI calculations for current month
  const netCashflow = currentIncome - currentExpense;
  const savingsRate = currentIncome > 0 ? Math.round((netCashflow / currentIncome) * 100) : 0;
  const debtRatio = totalHarta > 0 ? (totalUtang / totalHarta) * 100 : 0;
  const lastHistoryNetWorth =
    monthlySeries.length >= 2 ? monthlySeries[monthlySeries.length - 2].netWorth : currentNetWorth - finance.deltaLastMonth;
  const currentDeltaVsLastMonth = currentNetWorth - lastHistoryNetWorth;
  const currentDeltaPct =
    lastHistoryNetWorth > 0 ? ((currentDeltaVsLastMonth / lastHistoryNetWorth) * 100).toFixed(1) : '0.0';

  // Allocation donut slices
  const slices = useMemo<AllocationSlice[]>(() => {
    if (mixMode === 'expenses') {
      const grouped = new Map<string, number>();
      for (const tx of finance.transactions) {
        if (tx.type !== 'keluar') continue;
        grouped.set(tx.category, (grouped.get(tx.category) ?? 0) + tx.amount);
      }
      const sorted = Array.from(grouped.entries()).sort((a, b) => b[1] - a[1]);
      const top = sorted.slice(0, 4);
      const restSum = sorted.slice(4).reduce((s, [, v]) => s + v, 0);
      const list = top.map(([label, value], i) => ({
        label,
        value,
        color: SLICE_PALETTE[i % SLICE_PALETTE.length],
      }));
      if (restSum > 0) {
        list.push({ label: d.otherCategory, value: restSum, color: SLICE_PALETTE[4] });
      }
      return list;
    }

    const assetSlices: Array<{ label: string; value: number }> = [
      { label: d.liquidWalletGroup, value: walletTotal },
      ...finance.assets.map((a) => ({ label: a.name, value: a.value })),
    ]
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    return assetSlices.slice(0, 5).map((item, i) => ({
      label: item.label,
      value: item.value,
      color: SLICE_PALETTE[i % SLICE_PALETTE.length],
    }));
  }, [mixMode, finance.transactions, finance.assets, walletTotal, d.otherCategory, d.liquidWalletGroup]);

  const sliceTotal = useMemo(() => slices.reduce((s, item) => s + item.value, 0), [slices]);

  // Expense top category for automated insights
  const topExpenseInfo = useMemo(() => {
    const grouped = new Map<string, number>();
    for (const tx of finance.transactions) {
      if (tx.type !== 'keluar') continue;
      grouped.set(tx.category, (grouped.get(tx.category) ?? 0) + tx.amount);
    }
    const sorted = Array.from(grouped.entries()).sort((a, b) => b[1] - a[1]);
    if (sorted.length === 0 || currentExpense === 0) return null;
    const [category, amount] = sorted[0];
    return {
      category,
      pct: Math.round((amount / currentExpense) * 100),
    };
  }, [finance.transactions, currentExpense]);

  const topGoal = finance.goals[0];
  const topGoalPct = topGoal ? Math.min(100, Math.round((topGoal.saved / topGoal.target) * 100)) : 0;

  // Cashflow chart geometry
  const maxCashflowVal = useMemo(() => {
    const maxVal = Math.max(
      1,
      ...monthlySeries.flatMap((m) => [m.income, m.expense])
    );
    return Math.ceil(maxVal / 5_000_000) * 5_000_000;
  }, [monthlySeries]);

  // Net worth chart geometry
  const netWorthBounds = useMemo(() => {
    const values = monthlySeries.map((m) => m.netWorth);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const pad = Math.max(5_000_000, Math.round((maxVal - minVal) * 0.25));
    return {
      min: Math.max(0, minVal - pad),
      max: maxVal + pad,
    };
  }, [monthlySeries]);

  const chartWidth = 580;
  const chartHeight = 190;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const netWorthCoords = useMemo(() => {
    const span = Math.max(1, netWorthBounds.max - netWorthBounds.min);
    return monthlySeries.map((m, i) => {
      const x =
        padLeft + (monthlySeries.length > 1 ? (i / (monthlySeries.length - 1)) * plotW : plotW / 2);
      const y = padTop + plotH - ((m.netWorth - netWorthBounds.min) / span) * plotH;
      return { x, y, point: m };
    });
  }, [monthlySeries, netWorthBounds, plotW, plotH]);

  const netWorthLinePath = netWorthCoords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const netWorthAreaPath =
    netWorthCoords.length > 0
      ? `${netWorthLinePath} L ${netWorthCoords[netWorthCoords.length - 1].x.toFixed(1)} ${(
          padTop + plotH
        ).toFixed(1)} L ${netWorthCoords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  // Donut SVG geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    if (sliceTotal <= 0) return [];
    let offsetAcc = 0;
    return slices.map((slice, idx) => {
      const fraction = slice.value / sliceTotal;
      const dashLen = Math.max(0, fraction * circumference - (slices.length > 1 ? 3 : 0));
      const seg = {
        ...slice,
        idx,
        pct: Math.round(fraction * 100),
        dashArray: `${dashLen} ${circumference - dashLen}`,
        dashOffset: -offsetAcc,
      };
      offsetAcc += fraction * circumference;
      return seg;
    });
  }, [slices, sliceTotal, circumference]);

  const highlightedSlice =
    activeSliceIdx !== null && donutSegments[activeSliceIdx] ? donutSegments[activeSliceIdx] : null;

  return (
    <div className="space-y-6">
      {/* 4-Column Financial Health KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.kpiSavingsRate}</p>
            <span
              className={`text-[11px] font-medium ${
                savingsRate >= 20
                  ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                  : 'text-[#9E7817] dark:text-[#E3C15A]'
              }`}
            >
              {savingsRate >= 20 ? d.kpiSavingsHealthy : d.kpiSavingsTight}
            </span>
          </div>
          <p className="text-2xl font-bold text-[#26211B] dark:text-[#F3EFE6] tabular-nums">
            {finance.hideAmounts ? '••%' : `${savingsRate}%`}
          </p>
          <div className="h-1.5 rounded-full bg-[#EFECE3] dark:bg-[#2F2B25] overflow-hidden pt-0">
            <div
              className="h-full rounded-full bg-[#2A4D2E] dark:bg-[#67B56D]"
              style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }}
            />
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 space-y-1">
          <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.kpiNetCashflow}</p>
          <p
            className={`text-2xl font-bold tabular-nums ${
              netCashflow >= 0
                ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                : 'text-[#B36352] dark:text-[#E3907E]'
            }`}
          >
            {netCashflow >= 0 ? '+' : '-'}
            {formatCompactJt(Math.abs(netCashflow), finance.hideAmounts)}
          </p>
          <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.kpiNetCashflowSub}</p>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.kpiNetWorthGrowth}</p>
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#2A4D2E] dark:text-[#86C48B] tabular-nums">
              {currentDeltaVsLastMonth >= 0 ? (
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {finance.hideAmounts ? '••%' : `${currentDeltaVsLastMonth >= 0 ? '+' : ''}${currentDeltaPct}%`}
            </span>
          </div>
          <p className="text-2xl font-bold text-[#26211B] dark:text-[#F3EFE6] tabular-nums">
            {currentDeltaVsLastMonth >= 0 ? '+' : '-'}
            {formatCompactJt(Math.abs(currentDeltaVsLastMonth), finance.hideAmounts)}
          </p>
          <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.kpiGrowthSub}</p>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.kpiDebtRatio}</p>
            <span
              className={`text-[11px] font-medium ${
                debtRatio === 0
                  ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                  : debtRatio < 30
                    ? 'text-[#56858C] dark:text-[#7BB0B8]'
                    : 'text-[#B36352] dark:text-[#E3907E]'
              }`}
            >
              {debtRatio === 0 ? d.kpiDebtFree : debtRatio < 30 ? d.kpiDebtSafe : d.kpiDebtWatch}
            </span>
          </div>
          <p className="text-2xl font-bold text-[#26211B] dark:text-[#F3EFE6] tabular-nums">
            {finance.hideAmounts ? '••%' : `${debtRatio.toFixed(1).replace('.', ',')}%`}
          </p>
          <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
            {t.debtLabel.replace('- ', '')}: {formatCompactJt(totalUtang, finance.hideAmounts)}
          </p>
        </div>
      </div>

      {/* Main Charts Row: 7-col Trend Chart + 5-col Allocation Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Panel A: 6-Month Cashflow & Net Worth Trend */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#284B2A]/15 text-[#284B2A] dark:text-[#86C48B] flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {d.cashflowChartTitle}
                </h3>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.cashflowChartSub}</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
              <button
                type="button"
                onClick={() => setTrendMode('cashflow')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  trendMode === 'cashflow'
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {d.modeCashflow}
              </button>
              <button
                type="button"
                onClick={() => setTrendMode('networth')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  trendMode === 'networth'
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {d.modeNetWorth}
              </button>
            </div>
          </div>

          {/* Interactive Readout Strip for Selected Month */}
          <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] px-4 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div>
              <p className="text-[11px] font-medium text-[#736B60] dark:text-[#A8A093]">
                {d.selectedMonthLabel(activeMonthYearLabel)}
              </p>
              {trendMode === 'networth' ? (
                <p className="text-base font-bold text-[#26211B] dark:text-[#F3EFE6] tabular-nums">
                  {formatRupiah(activeMonth.netWorth, finance.hideAmounts)}
                </p>
              ) : (
                <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6] tabular-nums">
                  {activeSurplus >= 0 ? d.surplusLabel : d.deficitLabel}:{' '}
                  <span
                    className={
                      activeSurplus >= 0
                        ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                        : 'text-[#B36352] dark:text-[#E3907E]'
                    }
                  >
                    {activeSurplus >= 0 ? '+' : '-'}
                    {formatRupiah(Math.abs(activeSurplus), finance.hideAmounts)}
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
              {trendMode === 'cashflow' ? (
                <>
                  <span className="text-[#2A4D2E] dark:text-[#86C48B] font-medium">
                    {d.legendIncome}: {formatCompactJt(activeMonth.income, finance.hideAmounts)}
                  </span>
                  <span className="text-[#B36352] dark:text-[#E3907E] font-medium">
                    {d.legendExpense}: {formatCompactJt(activeMonth.expense, finance.hideAmounts)}
                  </span>
                </>
              ) : (
                <span className="text-[#2A4D2E] dark:text-[#86C48B] font-medium">
                  {momNetWorthDiff >= 0 ? '+' : '-'}
                  {formatCompactJt(Math.abs(momNetWorthDiff), finance.hideAmounts)} ({momNetWorthDiff >= 0 ? '+' : ''}
                  {momNetWorthPct}% {d.momChangeLabel})
                </span>
              )}
            </div>
          </div>

          {/* Crisp SVG Chart */}
          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              role="img"
              aria-label={d.cashflowChartTitle}
              className="w-full h-auto select-none"
            >
              {/* Horizontal reference lines */}
              {[0, 0.5, 1].map((ratio) => {
                const y = padTop + plotH - ratio * plotH;
                const val =
                  trendMode === 'cashflow'
                    ? ratio * maxCashflowVal
                    : netWorthBounds.min + ratio * (netWorthBounds.max - netWorthBounds.min);
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      className="stroke-[#ECE7DD] dark:stroke-[#2F2B25]"
                      strokeDasharray={ratio === 0 ? undefined : '4 4'}
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#877E72] dark:fill-[#8F877B] text-[10px] tabular-nums"
                    >
                      {formatCompactJt(Math.round(val), finance.hideAmounts)}
                    </text>
                  </g>
                );
              })}

              {trendMode === 'cashflow' ? (
                <>
                  {monthlySeries.map((m, idx) => {
                    const groupW = plotW / monthlySeries.length;
                    const cx = padLeft + idx * groupW + groupW / 2;
                    const barW = Math.min(20, groupW * 0.24);
                    const gap = 4;
                    const incH = (m.income / maxCashflowVal) * plotH;
                    const expH = (m.expense / maxCashflowVal) * plotH;
                    const isSelected = idx === safeMonthIdx;

                    return (
                      <g
                        key={m.monthKey}
                        onClick={() => setSelectedMonthIdx(idx)}
                        onMouseEnter={() => setSelectedMonthIdx(idx)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={cx - groupW * 0.42}
                          y={padTop - 4}
                          width={groupW * 0.84}
                          height={plotH + 26}
                          rx={10}
                          className={
                            isSelected
                              ? 'fill-[#EFECE3]/70 dark:fill-[#2B2721]/80'
                              : 'fill-transparent hover:fill-[#FAF8F4] dark:hover:fill-[#26221D]/60'
                          }
                        />
                        <rect
                          x={cx - barW - gap / 2}
                          y={padTop + plotH - incH}
                          width={barW}
                          height={Math.max(3, incH)}
                          rx={5}
                          className={
                            isSelected
                              ? 'fill-[#284B2A] dark:fill-[#69B56F]'
                              : 'fill-[#284B2A]/80 dark:fill-[#55985A]/80'
                          }
                        />
                        <rect
                          x={cx + gap / 2}
                          y={padTop + plotH - expH}
                          width={barW}
                          height={Math.max(3, expH)}
                          rx={5}
                          className={
                            isSelected
                              ? 'fill-[#B36352] dark:fill-[#DE8976]'
                              : 'fill-[#B36352]/80 dark:fill-[#C77664]/80'
                          }
                        />
                        <text
                          x={cx}
                          y={chartHeight - 8}
                          textAnchor="middle"
                          className={`text-[11px] font-medium ${
                            isSelected
                              ? 'fill-[#26211B] dark:fill-[#F3EFE6] font-semibold'
                              : 'fill-[#736B60] dark:fill-[#9A9286]'
                          }`}
                        >
                          {m.label}
                        </text>
                      </g>
                    );
                  })}
                </>
              ) : (
                <>
                  <defs>
                    <linearGradient id="netWorthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#284B2A" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#284B2A" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {netWorthAreaPath && (
                    <path d={netWorthAreaPath} fill="url(#netWorthAreaGrad)" />
                  )}
                  {netWorthLinePath && (
                    <path
                      d={netWorthLinePath}
                      fill="none"
                      className="stroke-[#284B2A] dark:stroke-[#78C27E]"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {netWorthCoords.map(({ x, y, point }, idx) => {
                    const isSelected = idx === safeMonthIdx;
                    return (
                      <g
                        key={point.monthKey}
                        onClick={() => setSelectedMonthIdx(idx)}
                        onMouseEnter={() => setSelectedMonthIdx(idx)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x - 24}
                          y={padTop}
                          width={48}
                          height={plotH + 24}
                          fill="transparent"
                        />
                        {isSelected && (
                          <line
                            x1={x}
                            y1={padTop}
                            x2={x}
                            y2={padTop + plotH}
                            className="stroke-[#C7A23A]/60"
                            strokeDasharray="3 3"
                            strokeWidth={1.5}
                          />
                        )}
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 6 : 4}
                          className={
                            isSelected
                              ? 'fill-[#C7A23A] stroke-white dark:stroke-[#1F1C18]'
                              : 'fill-[#284B2A] dark:fill-[#78C27E] stroke-white dark:stroke-[#1F1C18]'
                          }
                          strokeWidth={2}
                        />
                        <text
                          x={x}
                          y={chartHeight - 8}
                          textAnchor="middle"
                          className={`text-[11px] font-medium ${
                            isSelected
                              ? 'fill-[#26211B] dark:fill-[#F3EFE6] font-semibold'
                              : 'fill-[#736B60] dark:fill-[#9A9286]'
                          }`}
                        >
                          {point.label}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}
            </svg>
          </div>

          {trendMode === 'cashflow' && (
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#736B60] dark:text-[#A8A093]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs bg-[#284B2A] dark:bg-[#69B56F]"
                  aria-hidden="true"
                />
                {d.legendIncome}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs bg-[#B36352] dark:bg-[#DE8976]"
                  aria-hidden="true"
                />
                {d.legendExpense}
              </span>
            </div>
          )}
        </section>

        {/* Panel B: Spending & Asset Mix Donut */}
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#56858C]/15 text-[#3F6970] dark:text-[#7BB0B8] flex items-center justify-center shrink-0">
                <PieChartIcon className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {d.allocationTitle}
                </h3>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.allocationSub}</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMixMode('expenses');
                  setActiveSliceIdx(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  mixMode === 'expenses'
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {d.modeExpenses}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMixMode('assets');
                  setActiveSliceIdx(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  mixMode === 'assets'
                    ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                    : 'text-[#6D655A] dark:text-[#A8A093] hover:text-[#26211B] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {d.modeAssets}
              </button>
            </div>
          </div>

          {donutSegments.length > 0 ? (
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 py-1">
              <div className="relative w-40 h-40 shrink-0">
                <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90">
                  <circle
                    cx={72}
                    cy={72}
                    r={radius}
                    fill="none"
                    className="stroke-[#EFECE3] dark:stroke-[#2D2923]"
                    strokeWidth={18}
                  />
                  {donutSegments.map((seg) => {
                    const isActive = activeSliceIdx === seg.idx;
                    return (
                      <circle
                        key={seg.label}
                        cx={72}
                        cy={72}
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isActive ? 21 : 18}
                        strokeDasharray={seg.dashArray}
                        strokeDashoffset={seg.dashOffset}
                        strokeLinecap="butt"
                        opacity={activeSliceIdx === null || isActive ? 1 : 0.45}
                        onMouseEnter={() => setActiveSliceIdx(seg.idx)}
                        onMouseLeave={() => setActiveSliceIdx(null)}
                        onClick={() =>
                          setActiveSliceIdx((prev) => (prev === seg.idx ? null : seg.idx))
                        }
                        className="transition-opacity cursor-pointer"
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
                  <span className="text-[11px] text-[#736B60] dark:text-[#A8A093] line-clamp-1">
                    {highlightedSlice ? highlightedSlice.label : d.totalLabel}
                  </span>
                  <span className="text-sm font-bold text-[#26211B] dark:text-[#F3EFE6] tabular-nums">
                    {highlightedSlice
                      ? `${highlightedSlice.pct}%`
                      : formatCompactJt(sliceTotal, finance.hideAmounts)}
                  </span>
                  {highlightedSlice && (
                    <span className="text-[11px] text-[#736B60] dark:text-[#A8A093] tabular-nums">
                      {formatCompactJt(highlightedSlice.value, finance.hideAmounts)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 w-full space-y-2">
                {donutSegments.map((seg) => {
                  const isActive = activeSliceIdx === seg.idx;
                  return (
                    <button
                      key={seg.label}
                      type="button"
                      onMouseEnter={() => setActiveSliceIdx(seg.idx)}
                      onMouseLeave={() => setActiveSliceIdx(null)}
                      onClick={() =>
                        setActiveSliceIdx((prev) => (prev === seg.idx ? null : seg.idx))
                      }
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#FAF8F4] dark:bg-[#26221D]'
                          : 'hover:bg-[#FAF8F4]/70 dark:hover:bg-[#26221D]/70'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: seg.color }}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] truncate">
                          {seg.label}
                        </span>
                      </span>
                      <span className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums shrink-0">
                        {seg.pct}% · {formatCompactJt(seg.value, finance.hideAmounts)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-[#736B60] dark:text-[#A8A093]">
              {d.emptyAllocation}
            </div>
          )}
        </section>
      </div>

      {/* Panel C: Automated Report Insights & Budget Pacing */}
      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
            {d.reportTitle}
          </h3>
          <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{d.reportSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Report Takeaways */}
          <ul className="lg:col-span-5 divide-y divide-[#EFECE3] dark:divide-[#2D2923]">
            {topExpenseInfo && (
              <li className="py-3 first:pt-0 text-xs leading-relaxed text-[#3B342C] dark:text-[#DDD6CA]">
                {d.insightTopExpense(topExpenseInfo.category, topExpenseInfo.pct)}
              </li>
            )}
            <li className="py-3 text-xs leading-relaxed text-[#3B342C] dark:text-[#DDD6CA]">
              {d.insightSavingsPace(
                savingsRate,
                `${netCashflow >= 0 ? '+' : '-'}${formatRupiah(Math.abs(netCashflow), finance.hideAmounts)}`
              )}
            </li>
            {topGoal && (
              <li className="py-3 last:pb-0 text-xs leading-relaxed text-[#3B342C] dark:text-[#DDD6CA]">
                {d.insightGoalProgress(topGoal.title, topGoalPct)}
              </li>
            )}
          </ul>

          {/* Budget Pacing Bars */}
          <div className="lg:col-span-7 space-y-3">
            {finance.budgets.map((b) => {
              const pct = b.limit > 0 ? Math.round((b.spent / b.limit) * 100) : 0;
              const clampedPct = Math.min(100, pct);
              const statusLabel =
                pct > 100 ? d.budgetStatusOver : pct >= 80 ? d.budgetStatusNear : d.budgetStatusSafe;
              const barColor =
                pct > 100 ? '#B36352' : pct >= 80 ? '#C7A23A' : '#4F8254';

              return (
                <div key={b.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#26211B] dark:text-[#F3EFE6]">{b.name}</span>
                    <span className="text-[#736B60] dark:text-[#A8A093] tabular-nums">
                      {formatRupiah(b.spent, finance.hideAmounts)} /{' '}
                      {formatRupiah(b.limit, finance.hideAmounts)} ·{' '}
                      <span
                        className={`font-medium ${
                          pct > 100
                            ? 'text-[#B36352] dark:text-[#E3907E]'
                            : pct >= 80
                              ? 'text-[#8D6F1B] dark:text-[#E3C15A]'
                              : 'text-[#2A4D2E] dark:text-[#86C48B]'
                        }`}
                      >
                        {statusLabel} ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFECE3] dark:bg-[#2F2B25] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${clampedPct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
