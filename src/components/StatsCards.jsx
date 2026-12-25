import React from 'react';
import { Wallet, ArrowUpRight, PieChart } from './Icons';

export default function StatsCards({
  totalInvested,
  estimatedReturn,
  totalValue,
  formatMoney,
  inflationEnabled,
  realRate,
  mode,
  goalAmount,
}) {
  const isGain = estimatedReturn >= 0;
  const returnPercent =
    totalInvested > 0 ? ((estimatedReturn / totalInvested) * 100).toFixed(1) : '0.0';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-300 dark:border-slate-700 shadow-sm min-w-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Total Invested
          </span>
          <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <p className="text-xl xl:text-2xl font-bold text-slate-900 dark:text-white tabular-nums break-all">
          {formatMoney(totalInvested)}
        </p>
      </div>

      <div
        className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border shadow-sm min-w-0 ${
          isGain
            ? 'border-emerald-300/90 dark:border-emerald-800/80'
            : 'border-rose-300 dark:border-rose-800'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Est. Returns
          </span>
          <div
            className={`p-1.5 rounded-lg shrink-0 ${
              isGain
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        <p
          className={`text-xl xl:text-2xl font-bold tabular-nums break-all ${
            isGain
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-rose-700 dark:text-rose-400'
          }`}
        >
          {formatMoney(estimatedReturn)}
        </p>
        <span
          className={`inline-block mt-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-md border tabular-nums ${
            isGain
              ? 'text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800'
              : 'text-rose-800 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800'
          }`}
        >
          {isGain ? '+' : ''}
          {returnPercent}% {inflationEnabled ? `(Real ${realRate}%)` : 'gain'}
        </span>
      </div>

      <div className="bg-[#0f172a] dark:bg-[#111c2d] rounded-2xl p-5 border border-slate-700 dark:border-teal-800/70 shadow-sm min-w-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-teal-300">
            Total Value
          </span>
          <div className="p-1.5 rounded-lg bg-teal-500/15 text-teal-300 shrink-0">
            <PieChart className="w-4 h-4" />
          </div>
        </div>
        <p className="text-xl xl:text-2xl font-bold text-white tabular-nums break-all">
          {formatMoney(totalValue)}
        </p>
        <span className="inline-block mt-1.5 text-[11px] font-semibold text-slate-300 tabular-nums">
          {mode === 'GOAL' ? `Target Goal: ${formatMoney(goalAmount)}` : 'Projected terminal corpus'}
        </span>
      </div>
    </div>
  );
}